const { SlashCommandBuilder } = require("discord.js");
const { createTrainer } = require("../profiles");
const { welcomeEmbed } = require("../embeds");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("start")
    .setDescription("Begin your ECLIPSE trainer journey"),
  aliases: ["begin"],
  async execute({ user, reply, store }) {
    const trainer = createTrainer({ id: user.id, username: user.username });
    const result = await store.createPlayer(trainer);

    if (!result.created) {
      return reply({ content: "Your trainer profile already exists. Use `/profile` to view it." });
    }

    return reply({ embeds: [welcomeEmbed(user)] });
  }
};
