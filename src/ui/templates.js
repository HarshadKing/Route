const {
  ActionRowBuilder,
  EmbedBuilder,
  StringSelectMenuBuilder
} = require("discord.js");

const COLORS = Object.freeze({
  void: 0x100d17,
  abyss: 0x21152e,
  eclipse: 0x9c5bdb,
  moonlight: 0xd6b4ff,
  gold: 0xc69a47
});

const ARTWORK = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork";
const ECLIPSE_FOOTER = "ECLIPSE  •  The World Beyond the Pokédex";

function progressBar(current, total, width = 12) {
  const ratio = total > 0 ? Math.max(0, Math.min(1, current / total)) : 0;
  const filled = Math.round(ratio * width);
  return `${"▰".repeat(filled)}${"▱".repeat(width - filled)}  ${Math.floor(ratio * 100)}%`;
}

function baseCard({ color = COLORS.eclipse, title, description, user, timestamp = true }) {
  const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(title)
    .setDescription(description)
    .setFooter({ text: ECLIPSE_FOOTER });

  if (user) {
    const author = { name: `${user.username}  •  ECLIPSE Trainer` };
    const avatar = user.displayAvatarURL?.({ size: 128 });
    if (avatar) author.iconURL = avatar;
    embed.setAuthor(author);
  }
  if (timestamp) embed.setTimestamp();
  return embed;
}

function welcomeCard(user) {
  const embed = baseCard({
    title: "☾  Your journey begins",
    description: `Welcome to ECLIPSE, <@${user.id}>.\nA new world waits beneath the moon. Start by meeting your fellow trainers and building your collection.`,
    user
  }).setColor(COLORS.gold);
  const avatar = user.displayAvatarURL?.({ size: 256 });
  if (avatar) embed.setThumbnail(avatar);
  return embed
    .setImage(`${ARTWORK}/25.png`)
    .addFields(
      { name: "✦  TRAINER KIT", value: "🪙 **500** Eclipse Coins\n🔴 **5** Poké Balls\n🧪 **3** Potions", inline: true },
      { name: "☽  FIRST STEPS", value: "Use `/help` to browse the field guide, then `/profile` to see your trainer card.", inline: true }
    )
    .setFooter({ text: "ECLIPSE  •  Your adventure starts here" });
}

function trainerCard(player, user) {
  const xpForNext = Math.max(100, player.level * 100);
  const caught = Array.isArray(player.pokemon) ? player.pokemon.length : 0;
  const battleStats = player.battleStats || { wins: 0, losses: 0 };
  const embed = baseCard({
    color: COLORS.eclipse,
    title: `☾  ${player.title}`,
    description: [
      `**LEVEL ${player.level}**  ·  ${player.xp.toLocaleString()} / ${xpForNext.toLocaleString()} XP`,
      `\`${progressBar(player.xp, xpForNext)}\``
    ].join("\n"),
    user
  });

  if (user?.displayAvatarURL) embed.setThumbnail(user.displayAvatarURL({ size: 256 }));
  const leadPokemon = player.pokemon?.[0];
  if (leadPokemon?.speciesId) embed.setImage(`${ARTWORK}/${leadPokemon.speciesId}.png`);
  return embed.addFields(
    { name: "🪙  Eclipse Coins", value: `**${player.coins.toLocaleString()}**`, inline: true },
    { name: "⚔️  Battle Record", value: `**${battleStats.wins} W**  ·  ${battleStats.losses} L`, inline: true },
    { name: "📖  Collection", value: `**${caught}** Pokémon`, inline: true },
    { name: "✦  Achievements", value: `**${player.achievements.length}** unlocked`, inline: true },
    { name: "🌙  Discoveries", value: `**${player.discoveryHistory.length}** recorded`, inline: true },
    { name: "⌂  Guild", value: player.guildId ? "Guild member" : "Wandering trainer", inline: true }
  );
}

const HELP_CATEGORIES = {
  start: {
    label: "Getting Started",
    emoji: "🌱",
    description: "Begin your adventure and learn the available commands.",
    value: [
      "`/start` · `p!start` — create your trainer profile",
      "`/help` · `p!help` — open this field guide",
      "`p!begin` — alias for `p!start`"
    ].join("\n")
  },
  trainer: {
    label: "Trainer Profile",
    emoji: "🌙",
    description: "Your trainer record and progression.",
    value: [
      "`/profile` · `p!profile` — view your trainer card",
      "`p!me` — alias for `p!profile`",
      "Your profile saves locally between bot restarts."
    ].join("\n")
  },
  settings: {
    label: "Server Settings",
    emoji: "⚙️",
    description: "Manage how ECLIPSE responds in this server.",
    value: [
      "`/setprefix` — choose a prefix (Manage Server required)",
      "`p!setprefix <prefix>` — prefix command version",
      "`p!prefix <prefix>` — alias"
    ].join("\n")
  },
  future: {
    label: "On the Horizon",
    emoji: "✨",
    description: "These features are planned, but are not available in this build yet.",
    value: [
      "Pokémon collection and Pokédex",
      "Wild encounters, catching, and exploration",
      "Quests, battles, trading, and marketplace"
    ].join("\n")
  }
};

function helpCard(prefix, category = "overview") {
  if (category !== "overview" && !HELP_CATEGORIES[category]) category = "overview";
  const embed = baseCard({
    title: category === "overview" ? "🧭  ECLIPSE · Trainer Field Guide" : `${HELP_CATEGORIES[category].emoji}  ${HELP_CATEGORIES[category].label}`,
    description: category === "overview"
      ? `A quick guide to your first steps in the world beyond the Pokédex.\nChoose a topic below to browse commands. Use \`${prefix}help\` or \`/help\` anytime.`
      : HELP_CATEGORIES[category].description,
    color: COLORS.abyss,
    timestamp: false
  });

  if (category === "overview") {
    embed.addFields(
      { name: "🌱  GETTING STARTED", value: "`/start` · `" + prefix + "start`", inline: true },
      { name: "🌙  YOUR TRAINER", value: "`/profile` · `" + prefix + "profile`", inline: true },
      { name: "⚙️  SERVER SETTINGS", value: "`/setprefix` · `" + prefix + "setprefix`", inline: true },
      { name: "✦  COMING SOON", value: "Collection, encounters, exploration, battles, trading and more.\n**Not available in this build yet.**" }
    );
  } else {
    embed.addFields({ name: "COMMANDS & DETAILS", value: HELP_CATEGORIES[category].value });
  }

  return embed.setFooter({ text: `ECLIPSE  •  Prefix here: ${prefix}` });
}

function helpMenu(userId, selected = "overview") {
  const menu = new StringSelectMenuBuilder()
    .setCustomId(`eclipse:help:${userId}`)
    .setPlaceholder("Browse the field guide")
    .setMinValues(1)
    .setMaxValues(1)
    .addOptions(
      { label: "Field Guide Overview", value: "overview", emoji: "🧭", default: selected === "overview" },
      ...Object.entries(HELP_CATEGORIES).map(([value, category]) => ({
        label: category.label,
        value,
        emoji: category.emoji,
        default: selected === value
      }))
    );

  return [new ActionRowBuilder().addComponents(menu)];
}

function helpCategoryFor(value) {
  return value === "overview" || HELP_CATEGORIES[value] ? value : null;
}

module.exports = {
  COLORS,
  ARTWORK,
  HELP_CATEGORIES,
  progressBar,
  welcomeCard,
  trainerCard,
  helpCard,
  helpMenu,
  helpCategoryFor
};
