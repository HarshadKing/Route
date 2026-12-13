const { SlashCommandBuilder } = require("discord.js");
const { profileEmbed } = require("../embeds");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("profile")
    .setDescription("View your trainer profile"),
  aliases: ["me"],
  async execute({ user, reply, store }) {
    const trainer = await store.getPlayer(user.id);
    if (!trainer) {
      return reply({ content: "You don't have a trainer profile yet. Start with `/start` or `p!start`." });
    }

    return reply({ embeds: [profileEmbed(trainer, user)] });
  }
};
