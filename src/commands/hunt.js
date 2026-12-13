const { SlashCommandBuilder } = require("discord.js");
const { createEncounter } = require("../encounters");
const { encounterPayload } = require("./encounter-presentation");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("hunt")
    .setDescription("Search for a personal Pokémon encounter"),
  aliases: ["search"],
  async execute({ channelId, isSlash, reply, store, user }) {
    const result = await createEncounter(store, {
      ownerId: user.id,
      channelId: `personal:${user.id}`,
      origin: "Personal Moonlit Hunt"
    });
    const payload = encounterPayload(result.encounter, { privateEncounter: true });

    if (isSlash) return reply(payload);

    try {
      const { ephemeral: _ephemeral, ...dmPayload } = payload;
      await user.send(dmPayload);
      return reply({ content: "Your personal encounter is waiting in your DMs." });
    } catch {
      return reply({ content: "I couldn't DM you. Enable direct messages from server members, then run `p!hunt` again." });
    }
  }
};
