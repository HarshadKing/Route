const { SlashCommandBuilder } = require("discord.js");
const { helpEmbed, helpComponents } = require("../embeds");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("View the ECLIPSE field guide"),
  aliases: ["commands"],
  async execute({ reply, prefix, user }) {
    return reply({
      embeds: [helpEmbed(prefix)],
      components: [helpComponents(user?.id || "all")[0]]
    });
  }
};
