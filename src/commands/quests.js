const { SlashCommandBuilder } = require("discord.js");
const { listQuests } = require("../systems/progression");
const { questCard } = require("../embeds");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("quests")
    .setDescription("View your exploration, catch, and battle quests"),
  aliases: ["quest"],
  async execute({ reply, store, user }) {
    const player = await store.getPlayer(user.id);
    if (!player) return reply({ content: "Create a trainer profile first with `/start`." });
    player.questClaims ||= [];
    player.questProgress ||= {};
    return reply({ embeds: [questCard(listQuests(player))] });
  }
};
