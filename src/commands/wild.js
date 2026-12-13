const { SlashCommandBuilder } = require("discord.js");
const { createEncounter } = require("../encounters");
const { encounterPayload } = require("./encounter-presentation");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("wild")
    .setDescription("Reveal a wild Pokémon encounter in this channel"),
  aliases: ["spawn"],
  async execute({ channelId, guildId, reply, store }) {
    const result = await createEncounter(store, {
      channelId,
      origin: guildId ? "Moonlit Grove" : "Wandering Trail"
    });
    const message = encounterPayload(result.encounter);
    if (!result.created) message.content = "A wild encounter is already active here:";
    return reply(message);
  }
};
