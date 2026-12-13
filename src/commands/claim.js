const { SlashCommandBuilder } = require("discord.js");
const { QUESTS, claimQuest } = require("../systems/progression");

const data = new SlashCommandBuilder()
  .setName("claim")
  .setDescription("Claim a completed quest's reward")
  .addStringOption(option => option
    .setName("quest")
    .setDescription("Choose a completed quest")
    .setRequired(true)
    .addChoices(...Object.entries(QUESTS).map(([id, quest]) => ({ name: quest.title, value: id }))));

module.exports = {
  data,
  aliases: [],
  async execute({ args, options, reply, store, user }) {
    const questId = options?.getString("quest", true) || args[0];
    const result = await claimQuest(store, { userId: user.id, questId });
    return reply({
      content: `Quest complete: **${result.quest.title}**. You received 🪙 **${result.quest.coins}** and ✨ **${result.quest.xp} XP**${result.levelsGained ? ` · Level up ×${result.levelsGained}` : ""}.`
    });
  }
};
