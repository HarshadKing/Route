const { Client, GatewayIntentBits, Events, MessageFlags } = require("discord.js");
const { getConfig } = require("./config");
const { createLogger } = require("./logger");
const { JsonStore } = require("./storage/json-store");
const { findCommand, slashCommands } = require("./commands");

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
    if (!interaction.isChatInputCommand()) return;
    const reply = payload => interaction.reply({
      ...payload,
      flags: MessageFlags.Ephemeral
    });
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
        memberPermissions: interaction.memberPermissions,
        options: interaction.options,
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
      const reply = payload => message.reply(payload);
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
