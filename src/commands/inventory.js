const { SlashCommandBuilder } = require("discord.js");
const { inventoryCard } = require("../embeds");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("inventory")
    .setDescription("View your capture equipment and supplies"),
  aliases: ["bag", "items"],
  async execute({ reply, store, user }) {
    const player = await store.getPlayer(user.id);
    if (!player) return reply({ content: "Create a trainer profile first with `/start`." });
    return reply({ embeds: [inventoryCard(player)] });
  }
};
