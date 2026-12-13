const { Client, GatewayIntentBits, Events, MessageFlags } = require("discord.js");
const { getConfig } = require("./config");
const { createLogger } = require("./logger");
const { JsonStore } = require("./storage/json-store");
const { findCommand, slashCommands } = require("./commands");
const { helpEmbed, helpComponents, helpCategoryFor } = require("./embeds");
const { catchEncounter, CAPTURE_BALLS } = require("./encounters");
const {
  caughtPokemonCard,
  battleCard,
  battleMoveButtons,
  tradeResultCard
} = require("./embeds");
const { takeBattleTurn } = require("./systems/battles");
const { resolveTrade } = require("./systems/trading");

function parsePrefixCommand(content, prefix) {
  if (!content.startsWith(prefix)) return null;
  const [name, ...args] = content.slice(prefix.length).trim().split(/\s+/);
  if (!name) return null;
  return { name: name.toLowerCase(), args };
}

async function run() {
  const config = getConfig();
  const logger = createLogger(config.LOG_LEVEL);
  const store = new JsonStore(config.DATA_FILE);
  const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
  });

  client.once(Events.ClientReady, readyClient => {
    logger.info({ bot: readyClient.user.tag }, "ECLIPSE is online");
  });

  client.on(Events.InteractionCreate, async interaction => {
    if (interaction.isButton() && interaction.customId.startsWith("eclipse:battle:")) {
      try {
        const [, , battleId, move] = interaction.customId.split(":");
        const result = await takeBattleTurn(store, {
          battleId,
          userId: interaction.user.id,
          move
        });
        await interaction.update({
          embeds: [battleCard(result.battle, result.reward)],
          components: battleMoveButtons(result.battle)
        });
      } catch (error) {
        logger.error({ err: error, component: interaction.customId }, "Battle move failed");
        await interaction.reply({
          content: error.message || "That battle move could not be completed.",
          flags: MessageFlags.Ephemeral
        });
      }
      return;
    }

    if (interaction.isButton() && interaction.customId.startsWith("eclipse:trade:")) {
      try {
        const [, , offerId, action] = interaction.customId.split(":");
        if (!["accept", "decline"].includes(action)) {
          await interaction.reply({ content: "That trade action is invalid.", flags: MessageFlags.Ephemeral });
          return;
        }
        const result = await resolveTrade(store, {
          offerId,
          userId: interaction.user.id,
          accept: action === "accept"
        });
        await interaction.update({
          embeds: [tradeResultCard(result)],
          components: []
        });
      } catch (error) {
        logger.error({ err: error, component: interaction.customId }, "Trade response failed");
        await interaction.reply({
          content: error.message || "That trade could not be completed.",
          flags: MessageFlags.Ephemeral
        });
      }
      return;
    }

    if (interaction.isButton() && interaction.customId.startsWith("eclipse:catch:")) {
      try {
        const [, , encounterId, ball] = interaction.customId.split(":");
        if (!CAPTURE_BALLS[ball]) {
          await interaction.reply({ content: "That capture item is unavailable.", flags: MessageFlags.Ephemeral });
          return;
        }
        const result = await catchEncounter(store, {
          userId: interaction.user.id,
          encounterId,
          ball
        });
        if (!result.caught) {
          await interaction.reply({
            content: `**${result.pokemon.species}** broke free! Your ${result.ball} was used; **${result.remaining}** remain.`,
            flags: MessageFlags.Ephemeral
          });
          return;
        }
        await interaction.update({
          content: "",
          embeds: [caughtPokemonCard(result.pokemon, result)],
          components: []
        });
      } catch (error) {
        logger.error({ err: error, component: interaction.customId }, "Catch button interaction failed");
        await interaction.reply({
          content: error.message || "The catch could not be completed.",
          flags: MessageFlags.Ephemeral
        });
      }
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId.startsWith("eclipse:help:")) {
      try {
        const ownerId = interaction.customId.split(":")[2];
        if (ownerId !== interaction.user.id) {
          await interaction.reply({
            content: "This field guide belongs to another trainer. Run `/help` to open your own.",
            flags: MessageFlags.Ephemeral
          });
          return;
        }

        const category = helpCategoryFor(interaction.values[0]);
        if (!category) {
          await interaction.reply({ content: "That field guide topic is unavailable.", flags: MessageFlags.Ephemeral });
          return;
        }

        const prefix = await store.getGuildPrefix(interaction.guildId);
        await interaction.update({
          embeds: [helpEmbed(prefix, category)],
          components: helpComponents(ownerId, category)
        });
      } catch (error) {
        logger.error({ err: error, component: interaction.customId }, "Help menu interaction failed");
        const payload = {
          content: "The field guide could not be updated. Please run `/help` again.",
          flags: MessageFlags.Ephemeral
        };
        if (interaction.replied || interaction.deferred) await interaction.followUp(payload);
        else await interaction.reply(payload);
      }
      return;
    }

    if (!interaction.isChatInputCommand()) return;
    const reply = (payload = {}) => {
      const { ephemeral = true, ...messagePayload } = payload;
      return interaction.reply({
        ...messagePayload,
        flags: ephemeral ? MessageFlags.Ephemeral : undefined
      });
    };
    try {
      const command = findCommand(interaction.commandName);
      if (!command) return;
      const prefix = await store.getGuildPrefix(interaction.guildId);
      await command.execute({
        user: interaction.user,
        reply,
        store,
        prefix,
        guildId: interaction.guildId,
        channelId: interaction.channelId,
        memberPermissions: interaction.memberPermissions,
        options: interaction.options,
        requestId: interaction.id,
        isSlash: true
      });
    } catch (error) {
      logger.error({ err: error, command: interaction.commandName }, "Slash command failed");
      const message = { content: "The command could not be completed. Please try again." };
      if (interaction.replied || interaction.deferred) await interaction.followUp({ ...message, flags: MessageFlags.Ephemeral });
      else await reply(message);
    }
  });

  client.on(Events.MessageCreate, async message => {
    if (message.author.bot) return;
    try {
      const prefix = await store.getGuildPrefix(message.guildId);
      const parsed = parsePrefixCommand(message.content, prefix);
      if (!parsed) return;
      const reply = (payload = {}) => {
        const { ephemeral: _ephemeral, ...messagePayload } = payload;
        return message.reply(messagePayload);
      };
      const command = findCommand(parsed.name);
      if (!command) {
        await message.reply(`I don't recognize that command. Try \`${prefix}help\`.`);
        return;
      }
      await command.execute({
        user: message.author,
        reply,
        store,
        prefix,
        args: parsed.args,
        guildId: message.guildId,
        channelId: message.channelId,
        mentions: message.mentions,
        requestId: message.id,
        messageMember: message.member,
        isSlash: false
      });
    } catch (error) {
      logger.error({ err: error, userId: message.author.id }, "Prefix command failed");
      await message.reply("The command could not be completed. Please try again.");
    }
  });

  await client.login(config.DISCORD_TOKEN);
  return { client, store, slashCommands };
}

if (require.main === module) {
  run().catch(error => {
    console.error(`ECLIPSE startup failed: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { parsePrefixCommand, run };
