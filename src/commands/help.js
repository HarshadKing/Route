const { SlashCommandBuilder } = require("discord.js");
const { helpEmbed } = require("../embeds");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("View the ECLIPSE field guide"),
  aliases: ["commands"],
  async execute({ reply, prefix }) {
    return reply({ embeds: [helpEmbed(prefix)] });
  }
};
