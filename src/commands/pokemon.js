const { SlashCommandBuilder } = require("discord.js");
const { pokemonCollectionCard } = require("../embeds");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("pokemon")
    .setDescription("View the Pokémon in your collection"),
  aliases: ["team", "collection"],
  async execute({ reply, store, user }) {
    const player = await store.getPlayer(user.id);
    if (!player) return reply({ content: "Create a trainer profile first with `/start`." });
    return reply({ embeds: [pokemonCollectionCard(player)] });
  }
};
