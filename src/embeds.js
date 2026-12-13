const { EmbedBuilder } = require("discord.js");

const ECLIPSE = 0x7546a8;
const GOLD = 0xe7c783;

function welcomeEmbed(user) {
  return new EmbedBuilder()
    .setColor(ECLIPSE)
    .setTitle("☾ Welcome to ECLIPSE")
    .setDescription(`The world beyond the Pokédex awaits, <@${user.id}>.\n\nYour trainer journey has begun. Discover new regions, build your collection, and uncover the mysteries hidden beneath the moon.`)
    .addFields(
      { name: "First steps", value: "`/help` or `p!help` to see what you can do." },
      { name: "Starting balance", value: "🪙 500 Eclipse Coins", inline: true },
      { name: "Starting supplies", value: "🔴 5 Poké Balls · 🧪 3 Potions", inline: true }
    )
    .setFooter({ text: "ECLIPSE • The World Beyond the Pokédex" })
    .setTimestamp();
}

function profileEmbed(player) {
  const xpForNext = Math.max(100, player.level * 100);
  return new EmbedBuilder()
    .setColor(GOLD)
    .setAuthor({ name: `${player.username} • Trainer Profile` })
    .setTitle(`☾ ${player.title}`)
    .setDescription(`**Level ${player.level}**  ·  ${player.xp}/${xpForNext} XP`)
    .addFields(
      { name: "🪙 Eclipse Coins", value: player.coins.toLocaleString(), inline: true },
      { name: "⚔ Battle Record", value: `${player.battleStats.wins} W — ${player.battleStats.losses} L`, inline: true },
      { name: "📖 Pokémon", value: `${player.pokemon.length} collected`, inline: true },
      { name: "✦ Achievements", value: String(player.achievements.length), inline: true },
      { name: "🌙 Discoveries", value: String(player.discoveryHistory.length), inline: true },
      { name: "Guild", value: player.guildId ? "Guild member" : "Wandering trainer", inline: true }
    )
    .setFooter({ text: "ECLIPSE • Your journey is just beginning" })
    .setTimestamp();
}

function helpEmbed(prefix) {
  return new EmbedBuilder()
    .setColor(ECLIPSE)
    .setTitle("☾ ECLIPSE Field Guide")
    .setDescription("Your first steps into the world beyond the Pokédex.")
    .addFields(
      { name: "Begin", value: "`/start` · `" + prefix + "start` — create your trainer profile" },
      { name: "Trainer", value: "`/profile` · `" + prefix + "profile` — view your profile" },
      { name: "Help", value: "`/help` · `" + prefix + "help` — show this guide" },
      { name: "Server prefix", value: "`/setprefix` · `" + prefix + "setprefix <prefix>` — customize this server's prefix" }
    )
    .setFooter({ text: "More adventures are coming soon." });
}

module.exports = { welcomeEmbed, profileEmbed, helpEmbed };
