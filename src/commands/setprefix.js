const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

const data = new SlashCommandBuilder()
  .setName("setprefix")
  .setDescription("Set this server's prefix command trigger")
  .addStringOption(option => option
    .setName("prefix")
    .setDescription("New prefix (1-5 characters)")
    .setRequired(true)
    .setMinLength(1)
    .setMaxLength(5))
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

module.exports = {
  data,
  aliases: ["prefix"],
  async execute({ args, guildId, memberPermissions, messageMember, options, reply, store }) {
    const canManageGuild = memberPermissions?.has(PermissionFlagsBits.ManageGuild)
      || messageMember?.permissions?.has(PermissionFlagsBits.ManageGuild);
    if (!guildId || !canManageGuild) {
      return reply({ content: "You need Manage Server permission to change this server's prefix." });
    }

    const prefix = options?.getString("prefix", true) ?? args[0];
    if (!prefix || prefix.length > 5 || /\s/.test(prefix)) {
      return reply({ content: "Choose a prefix from 1 to 5 characters, with no spaces." });
    }

    await store.updateGuildPrefix(guildId, prefix);
    return reply({ content: `Server prefix set to \`${prefix}\`.` });
  }
};
