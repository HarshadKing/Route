const { SlashCommandBuilder } = require("discord.js");
const { startTrainerBattle } = require("../systems/battles");
const { battleCard, battleMoveButtons } = require("../embeds");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("battle")
    .setDescription("Challenge an Eclipse rival using your current team"),
  aliases: ["duel"],
  async execute({ reply, store, user }) {
    const battle = await startTrainerBattle(store, { userId: user.id });
    return reply({
      embeds: [battleCard(battle)],
      components: battleMoveButtons(battle)
    });
  }
};
