const { z } = require("zod");

const individualPokemonSchema = z.object({
  uid: z.string().min(1),
  speciesId: z.number().int().positive(),
  species: z.string().min(1),
  form: z.string(),
  nickname: z.string().nullable(),
  level: z.number().int().positive(),
  experience: z.number().int().nonnegative(),
  ivs: z.object({
    hp: z.number().int().min(0).max(31),
    attack: z.number().int().min(0).max(31),
    defense: z.number().int().min(0).max(31),
    specialAttack: z.number().int().min(0).max(31),
    specialDefense: z.number().int().min(0).max(31),
    speed: z.number().int().min(0).max(31)
  }),
  nature: z.string(),
  ability: z.string(),
  moves: z.array(z.string()),
  heldItem: z.string().nullable(),
  shiny: z.boolean(),
  lucky: z.boolean(),
  personality: z.string(),
  friendship: z.number().int().min(0).max(255),
  origin: z.string(),
  history: z.array(z.string()),
  ownerId: z.string()
});

const trainerSchema = z.object({
  id: z.string().min(1),
  username: z.string().min(1).max(64),
  level: z.number().int().positive(),
  xp: z.number().int().nonnegative(),
  coins: z.number().int().nonnegative(),
  title: z.string(),
  achievements: z.array(z.string()),
  pokemon: z.array(individualPokemonSchema),
  teamIds: z.array(z.string()).max(6),
  pokedex: z.record(z.string(), z.object({
    seen: z.number().int().nonnegative(),
    caught: z.number().int().nonnegative()
  })),
  inventory: z.record(z.string(), z.number().int().nonnegative()),
  questProgress: z.record(z.string(), z.number().int().nonnegative()),
  questClaims: z.array(z.string()),
  explorationProgress: z.record(z.string(), z.number().int().nonnegative()),
  explorationCooldowns: z.record(z.string(), z.number().int().nonnegative()),
  guildId: z.string().nullable(),
  battleStats: z.object({ wins: z.number().int().nonnegative(), losses: z.number().int().nonnegative() }),
  discoveryHistory: z.array(z.string()),
  createdAt: z.string()
});

function createTrainer({ id, username, now = new Date() }) {
  return trainerSchema.parse({
    id,
    username,
    level: 1,
    xp: 0,
    coins: 500,
    title: "New Moon Trainer",
    achievements: [],
    pokemon: [],
    teamIds: [],
    pokedex: {},
    inventory: { pokeball: 5, greatball: 2, ultraball: 0, potion: 3 },
    questProgress: {},
    questClaims: [],
    explorationProgress: {},
    explorationCooldowns: {},
    guildId: null,
    battleStats: { wins: 0, losses: 0 },
    discoveryHistory: [],
    createdAt: now.toISOString()
  });
}

module.exports = { createTrainer, trainerSchema, individualPokemonSchema };
