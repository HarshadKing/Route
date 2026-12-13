const { SlashCommandBuilder } = require("discord.js");
const { REGIONS, explore } = require("../systems/progression");
const { explorationResultCard } = require("../embeds");

const locations = Object.entries(REGIONS).flatMap(([region, details]) =>
  details.locations.map(location => ({ name: `${region} · ${location}`, value: `${region}|${location}` }))
);

module.exports = {
  data: new SlashCommandBuilder()
    .setName("explore")
    .setDescription("Visit a region and discover rewards")
    .addStringOption(option => option
      .setName("region")
      .setDescription("Choose a region")
      .setRequired(true)
      .addChoices(...Object.keys(REGIONS).map(region => ({ name: region, value: region }))))
    .addStringOption(option => option
      .setName("location")
      .setDescription("Choose a destination")
      .setRequired(true)
      .addChoices(...locations)),
  aliases: ["travel"],
  async execute({ args, options, reply, store, user }) {
    let region;
    let location;
    if (options) {
      region = options.getString("region", true);
      const [locationRegion, ...locationParts] = options.getString("location", true).split("|");
      if (region !== locationRegion) {
        return reply({ content: "Choose a destination that belongs to the selected region." });
      }
      location = locationParts.join("|");
    } else {
      region = args[0];
      location = args.slice(1).join(" ");
    }

    const result = await explore(store, { userId: user.id, region, location });
    return reply({ embeds: [explorationResultCard(result, result.levelsGained)] });
  }
};
