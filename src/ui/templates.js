const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  StringSelectMenuBuilder
} = require("discord.js");
const { species } = require("../species");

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
      { name: "✦  TRAINER KIT", value: "🪙 **500** Eclipse Coins\n🔴 **5** Poké Balls · 💠 **2** Great Balls\n🧪 **3** Potions", inline: true },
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
      "`p!begin` — alias for `p!start`",
      "`/wild` · `p!wild` — reveal a public encounter",
      "`/hunt` · `p!hunt` — look for a personal encounter"
    ].join("\n")
  },
  collection: {
    label: "Pokémon Collection",
    emoji: "📖",
    description: "Catch Pokémon, browse your collection, and track discoveries.",
    value: [
      "`/pokemon` · `p!pokemon` — view your caught Pokémon",
      "`/pokedex` · `p!pokedex` — browse the available species",
      "`/inventory` · `p!inventory` — check your capture supplies",
      "`/catch` · `p!catch` — try a catch using an encounter ID",
      "You can also catch a wild Pokémon using the encounter card buttons."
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
      "Regional exploration and habitat unlocks",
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
      { name: "✦  COMING SOON", value: "Regional exploration, quests, battles, trading and more.\n**Not available in this build yet.**" }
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

function encounterCard(encounter, { privateEncounter = false } = {}) {
  const pokemon = encounter.pokemon;
  const rarity = encounter.rarity.toLowerCase();
  const color = rarity === "legendary" ? COLORS.gold : rarity === "rare" ? COLORS.eclipse : COLORS.moonlight;
  const description = [
    `A wild **${pokemon.species}** appeared!`,
    `**${pokemon.level}**  ·  ${pokemon.speciesId.toString().padStart(3, "0")}  ·  ${pokemon.species}`,
    pokemon.shiny ? "✨ **A rare shiny sighting!**" : "",
    `**Type**  ${species.find(entry => entry.id === encounter.speciesId)?.types.join(" / ") || "Unknown"}`
  ].filter(Boolean).join("\n");

  return baseCard({
    color,
    title: rarity === "legendary" ? "✦  Legendary Sighting" : rarity === "rare" ? "☾  Rare Encounter" : "🌙  Moonlit Encounter",
    description,
    timestamp: false
  })
    .setImage(`${ARTWORK}/${pokemon.speciesId}.png`)
    .addFields(
      { name: "HABITAT", value: encounter.origin || "Moonlit Grove", inline: true },
      { name: "RARITY", value: rarity.toUpperCase(), inline: true },
      { name: "CATCH WINDOW", value: "10 minutes", inline: true },
      { name: "ENCOUNTER CODE", value: `\`${encounter.id}\`  ·  Or use the buttons below.` }
    )
    .setFooter({
      text: privateEncounter
        ? "ECLIPSE  •  This personal encounter is yours to catch"
        : "ECLIPSE  •  First successful catch claims this encounter"
    });
}

function encounterCatchButtons(encounterId) {
  const buttons = [
    ["pokeball", "Poké Ball", "🔴", ButtonStyle.Primary],
    ["greatball", "Great Ball", "💠", ButtonStyle.Secondary],
    ["ultraball", "Ultra Ball", "🌙", ButtonStyle.Success]
  ].map(([ball, label, emoji, style]) =>
    new ButtonBuilder()
      .setCustomId(`eclipse:catch:${encounterId}:${ball}`)
      .setLabel(label)
      .setEmoji(emoji)
      .setStyle(style)
  );
  return [new ActionRowBuilder().addComponents(buttons)];
}

function caughtPokemonCard(pokemon, { ball, firstSpecies, remaining }) {
  const ivTotal = Object.values(pokemon.ivs).reduce((sum, value) => sum + value, 0);
  return baseCard({
    color: pokemon.shiny ? COLORS.gold : COLORS.eclipse,
    title: pokemon.shiny ? "✨  Shiny caught!" : "✦  Pokémon caught!",
    description: `**${pokemon.nickname || pokemon.species}** joined your team.\nLevel **${pokemon.level}**  ·  ${pokemon.species}  ·  ${pokemon.nature} nature`,
    timestamp: false
  })
    .setThumbnail(`${ARTWORK}/${pokemon.speciesId}.png`)
    .addFields(
      { name: "BALL USED", value: ball, inline: true },
      { name: "TOTAL IVs", value: `${ivTotal} / 186`, inline: true },
      { name: "BALLS LEFT", value: String(remaining), inline: true },
      ...(firstSpecies ? [{ name: "NEW POKÉDEX ENTRY", value: `First ${pokemon.species} discovery!` }] : [])
    )
    .setFooter({ text: "ECLIPSE  •  Your collection has grown" });
}

function pokemonCollectionCard(player) {
  const owned = player.pokemon || [];
  const visible = owned.slice(0, 10);
  const embed = baseCard({
    color: COLORS.eclipse,
    title: `📖  ${player.username}'s Pokémon`,
    description: owned.length
      ? `**${owned.length}** individual Pokémon  ·  Team **${Math.min(player.teamIds?.length || 0, 6)}/6**`
      : "Your collection is waiting to begin. Use `/wild` to find a Pokémon or `/hunt` for a personal encounter.",
    timestamp: false
  });

  if (owned[0]) embed.setThumbnail(`${ARTWORK}/${owned[0].speciesId}.png`);
  for (const pokemon of visible) {
    const ivTotal = Object.values(pokemon.ivs || {}).reduce((sum, value) => sum + value, 0);
    const onTeam = player.teamIds?.includes(pokemon.uid);
    embed.addFields({
      name: `${pokemon.shiny ? "✨ " : ""}${pokemon.nickname || pokemon.species}  ·  Lv. ${pokemon.level}${onTeam ? "  ·  TEAM" : ""}`,
      value: `${pokemon.nature}  ·  ${pokemon.ability}  ·  IV ${ivTotal}/186${pokemon.lucky ? "  ·  🍀 Lucky" : ""}`,
      inline: true
    });
  }
  if (owned.length > visible.length) {
    embed.setFooter({ text: `ECLIPSE  •  Showing ${visible.length} of ${owned.length}; more collection views coming soon` });
  }
  return embed;
}

function pokedexCard(player, query = "") {
  const normalizedQuery = query.trim().toLowerCase();
  const visible = species.filter(entry =>
    !normalizedQuery ||
    entry.name.toLowerCase().includes(normalizedQuery) ||
    entry.types.some(type => type.toLowerCase().includes(normalizedQuery))
  );
  const caughtSpecies = Object.values(player.pokedex || {}).filter(entry => entry.caught > 0).length;
  const seenSpecies = Object.values(player.pokedex || {}).filter(entry => entry.seen > 0).length;
  const entries = visible.slice(0, 20).map(entry => {
    const progress = player.pokedex?.[entry.id] || { seen: 0, caught: 0 };
    const marker = progress.caught ? "✅" : progress.seen ? "👁️" : "▫️";
    return `${marker} **#${String(entry.id).padStart(3, "0")} ${entry.name}**  ·  ${entry.types.join(" / ")}  ·  Seen ${progress.seen}, caught ${progress.caught}`;
  });
  const embed = baseCard({
    color: COLORS.abyss,
    title: "📚  ECLIPEDIA · Living Pokédex",
    description: [
      `**${caughtSpecies}/${species.length}** species caught  ·  **${seenSpecies}/${species.length}** discovered`,
      `\`${progressBar(caughtSpecies, species.length)}\``,
      normalizedQuery ? `Search: **${query.slice(0, 40)}**` : "Search by Pokémon name or type with `/pokedex search:<term>`."
    ].join("\n"),
    timestamp: false
  });
  if (entries.length) embed.addFields({ name: "KNOWN SPECIES", value: entries.join("\n") });
  else embed.addFields({ name: "NO MATCHES", value: "No catalog Pokémon match that search." });
  return embed.setFooter({ text: `ECLIPSE  •  Catalog currently includes ${species.length} official species` });
}

function inventoryCard(player) {
  const inventory = player.inventory || {};
  const rows = [
    ["🔴 Poké Balls", inventory.pokeball || 0],
    ["💠 Great Balls", inventory.greatball || 0],
    ["🌙 Ultra Balls", inventory.ultraball || 0],
    ["🧪 Potions", inventory.potion || 0]
  ];
  const materials = Object.entries(inventory)
    .filter(([item]) => !["pokeball", "greatball", "ultraball", "potion"].includes(item))
    .map(([item, quantity]) => `• ${item.replace(/([A-Z])/g, " $1")}  **×${quantity}**`);
  return baseCard({
    color: COLORS.gold,
    title: "🎒  Trainer Inventory",
    description: rows.map(([label, amount]) => `${label}  **×${amount}**`).join("\n"),
    timestamp: false
  })
    .addFields({
      name: "FIELD NOTES",
      value: materials.length ? materials.join("\n") : "Capture equipment is used from encounter cards. More items will arrive with future adventures."
    })
    .setFooter({ text: "ECLIPSE  •  Supplies persist with your trainer profile" });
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
  helpCategoryFor,
  encounterCard,
  encounterCatchButtons,
  caughtPokemonCard,
  pokemonCollectionCard,
  pokedexCard,
  inventoryCard
};
