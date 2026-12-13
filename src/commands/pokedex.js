const { SlashCommandBuilder } = require("discord.js");
const { pokedexCard } = require("../embeds");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("pokedex")
    .setDescription("Browse your discovered species and Pokédex progress")
    .addStringOption(option => option
      .setName("search")
      .setDescription("Filter by Pokémon name or type")
      .setRequired(false)
      .setMaxLength(32)),
  aliases: ["dex"],
  async execute({ args, options, reply, store, user }) {
    const player = await store.getPlayer(user.id);
    if (!player) return reply({ content: "Create a trainer profile first with `/start`." });
    const query = options?.getString("search") || args.join(" ");
    return reply({ embeds: [pokedexCard(player, query)] });
  }
};
