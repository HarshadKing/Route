const { SlashCommandBuilder } = require("discord.js");
const { CAPTURE_BALLS, catchEncounter } = require("../encounters");
const { caughtPokemonCard } = require("../embeds");

const data = new SlashCommandBuilder()
  .setName("catch")
  .setDescription("Try to catch an active encounter by its ID")
  .addStringOption(option => option
    .setName("encounter")
    .setDescription("Encounter ID shown in the wild encounter card")
    .setRequired(true)
    .setMaxLength(40))
  .addStringOption(option => option
    .setName("ball")
    .setDescription("Capture equipment to use")
    .setRequired(false)
    .addChoices(
      { name: "Poké Ball", value: "pokeball" },
      { name: "Great Ball", value: "greatball" },
      { name: "Ultra Ball", value: "ultraball" }
    ));

module.exports = {
  data,
  aliases: [],
  async execute({ args, isSlash, options, reply, store, user }) {
    const encounterId = options?.getString("encounter", true) || args[0];
    const requestedBall = options?.getString("ball") || args[1] || "pokeball";
    if (!encounterId) {
      return reply({ content: "Usage: `/catch encounter:<id> [ball]` or `p!catch <encounter-id> [ball]`." });
    }
    if (!CAPTURE_BALLS[requestedBall]) {
      return reply({ content: "Choose `pokeball`, `greatball`, or `ultraball`." });
    }

    const result = await catchEncounter(store, {
      userId: user.id,
      encounterId,
      ball: requestedBall
    });
    if (!result.caught) {
      return reply({
        content: `**${result.pokemon.species}** broke free! Your ${result.ball} was used; **${result.remaining}** remain.`
      });
    }
    return reply({
      embeds: [caughtPokemonCard(result.pokemon, result)],
      ephemeral: isSlash
    });
  }
};
