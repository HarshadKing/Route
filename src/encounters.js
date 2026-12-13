const { randomUUID } = require("node:crypto");
const { species } = require("./species");
const { awardExperience, progressQuest } = require("./systems/common");

const CAPTURE_BALLS = Object.freeze({
  pokeball: { inventory: "pokeball", label: "Poké Ball", multiplier: 1 },
  greatball: { inventory: "greatball", label: "Great Ball", multiplier: 1.3 },
  ultraball: { inventory: "ultraball", label: "Ultra Ball", multiplier: 1.65 }
});

const NATURES = ["Hardy", "Brave", "Adamant", "Bold", "Calm", "Timid", "Jolly", "Modest", "Gentle", "Quirky"];
const PERSONALITIES = ["Curious", "Bold", "Gentle", "Mischievous", "Loyal", "Playful", "Calm"];
const STATS = ["hp", "attack", "defense", "specialAttack", "specialDefense", "speed"];

function choose(items, random) {
  return items[Math.floor(random() * items.length)];
}

function chooseSpecies(random) {
  const roll = random();
  const rarity = roll < 0.001 ? "legendary" : roll < 0.25 ? "rare" : "common";
  const pool = species.filter(entry => entry.rarity === rarity);
  return choose(pool.length ? pool : species, random);
}

function createIndividualPokemon(entry, ownerId, origin, random = Math.random) {
  const ivs = Object.fromEntries(STATS.map(stat => [stat, Math.floor(random() * 32)]));
  const level = Math.floor(random() * 5) + 3;
  return {
    uid: randomUUID(),
    speciesId: entry.id,
    species: entry.name,
    form: "Normal",
    nickname: null,
    level,
    experience: 0,
    ivs,
    nature: choose(NATURES, random),
    ability: entry.ability,
    moves: entry.moves.slice(0, 4),
    heldItem: null,
    shiny: random() < 0.0005,
    lucky: random() < 0.01,
    personality: choose(PERSONALITIES, random),
    friendship: 70,
    origin,
    history: [`Encountered in ${origin}`],
    ownerId
  };
}

function createEncounterRecord({ ownerId = null, channelId = null, origin = "Moonlit Grove", random = Math.random, now = Date.now() }) {
  const entry = chooseSpecies(random);
  return {
    id: randomUUID(),
    ownerId,
    channelId,
    origin,
    speciesId: entry.id,
    rarity: entry.rarity,
    pokemon: createIndividualPokemon(entry, ownerId || "wild", origin, random),
    status: "active",
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + 10 * 60_000).toISOString(),
    caughtBy: null
  };
}

function normalizePlayer(player) {
  player.pokemon ||= [];
  player.teamIds ||= [];
  player.pokedex ||= {};
  player.inventory ||= {};
  player.discoveryHistory ||= [];
  return player;
}

async function createEncounter(store, {
  ownerId = null,
  channelId = null,
  origin = "Moonlit Grove",
  random = Math.random,
  now = Date.now()
} = {}) {
  return store.mutate(state => {
    if (ownerId && !state.players[ownerId]) {
      throw new Error("Create your trainer profile with `/start` before hunting.");
    }

    const active = Object.values(state.encounters).find(encounter =>
      encounter.status === "active" &&
      Date.parse(encounter.expiresAt) > now &&
      (ownerId ? encounter.ownerId === ownerId : !encounter.ownerId && encounter.channelId === channelId)
    );
    if (active) return { encounter: active, created: false };

    const encounter = createEncounterRecord({ ownerId, channelId, origin, random, now });
    state.encounters[encounter.id] = encounter;
    return { encounter, created: true };
  });
}

function captureChance(encounter, ball) {
  const item = CAPTURE_BALLS[ball];
  if (!item) throw new Error("Choose a Poké Ball, Great Ball, or Ultra Ball.");
  const entry = species.find(candidate => candidate.id === encounter.speciesId);
  if (!entry) throw new Error("This Pokémon species is not available in the current catalog.");
  const levelFactor = Math.max(0.55, 1 - encounter.pokemon.level * 0.012);
  return Math.min(0.9, entry.catchRate * item.multiplier * levelFactor);
}

async function catchEncounter(store, {
  userId,
  encounterId,
  ball = "pokeball",
  random = Math.random,
  now = Date.now()
}) {
  const item = CAPTURE_BALLS[ball];
  if (!item) throw new Error("Choose a Poké Ball, Great Ball, or Ultra Ball.");

  return store.mutate(state => {
    const player = state.players[userId];
    if (!player) throw new Error("Create your trainer profile with `/start` before catching Pokémon.");
    normalizePlayer(player);

    const encounter = state.encounters[encounterId];
    if (!encounter || encounter.status !== "active" || Date.parse(encounter.expiresAt) <= now) {
      throw new Error("This encounter has expired or was already claimed.");
    }
    if (encounter.ownerId && encounter.ownerId !== userId) {
      throw new Error("This private encounter belongs to another trainer.");
    }
    if ((player.inventory[item.inventory] || 0) < 1) {
      throw new Error(`You don't have any ${item.label}s.`);
    }

    player.inventory[item.inventory] -= 1;
    if (random() >= captureChance(encounter, ball)) {
      return {
        caught: false,
        pokemon: encounter.pokemon,
        ball: item.label,
        remaining: player.inventory[item.inventory]
      };
    }

    const timestamp = new Date(now).toISOString();
    const firstSpecies = !player.pokedex[encounter.speciesId]?.caught;
    encounter.status = "caught";
    encounter.caughtBy = userId;
    encounter.caughtAt = timestamp;
    encounter.pokemon.ownerId = userId;
    encounter.pokemon.history.push(`Caught by ${userId} on ${timestamp}`);
    player.pokemon.push(encounter.pokemon);
    if (player.teamIds.length < 6) player.teamIds.push(encounter.pokemon.uid);

    const entry = player.pokedex[encounter.speciesId] || { seen: 0, caught: 0 };
    entry.seen += 1;
    entry.caught += 1;
    player.pokedex[encounter.speciesId] = entry;
    player.discoveryHistory.push(encounter.pokemon.species);
    const levelsGained = awardExperience(player, 40);
    progressQuest(player, "catch");
    if (encounter.pokemon.shiny) player.achievements.push("Shiny Discovery");

    return {
      caught: true,
      pokemon: encounter.pokemon,
      ball: item.label,
      remaining: player.inventory[item.inventory],
      dexEntry: entry,
      firstSpecies,
      levelsGained
    };
  });
}

module.exports = {
  CAPTURE_BALLS,
  createIndividualPokemon,
  createEncounterRecord,
  createEncounter,
  captureChance,
  catchEncounter
};
