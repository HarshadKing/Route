const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
import { afterEach, describe, expect, it } from "vitest";
const { JsonStore } = require("../src/storage/json-store");
const { createTrainer, individualPokemonSchema } = require("../src/profiles");
const { createEncounter, catchEncounter } = require("../src/encounters");

let directory;

async function setupStore(ids = ["trainer-a", "trainer-b"]) {
  directory = await fs.mkdtemp(path.join(os.tmpdir(), "eclipse-encounter-"));
  const store = new JsonStore(path.join(directory, "players.json"));
  await Promise.all(ids.map(id => store.createPlayer(createTrainer({ id, username: id }))));
  return store;
}

afterEach(async () => {
  if (directory) await fs.rm(directory, { recursive: true, force: true });
  directory = undefined;
});

describe("encounter and catch transactions", () => {
  it("creates reusable public and personal encounters with individual Pokémon records", async () => {
    const store = await setupStore(["trainer-a"]);
    const publicFirst = await createEncounter(store, {
      channelId: "channel-1",
      random: () => 0.5,
      now: 1_000_000
    });
    const publicAgain = await createEncounter(store, {
      channelId: "channel-1",
      random: () => 0.5,
      now: 1_000_001
    });
    const personal = await createEncounter(store, {
      ownerId: "trainer-a",
      random: () => 0.5,
      now: 1_000_000
    });

    expect(publicFirst.created).toBe(true);
    expect(publicAgain.created).toBe(false);
    expect(publicAgain.encounter.id).toBe(publicFirst.encounter.id);
    expect(publicFirst.encounter.pokemon.ivs).toHaveProperty("speed");
    expect(individualPokemonSchema.parse(publicFirst.encounter.pokemon)).toEqual(publicFirst.encounter.pokemon);
    expect(personal.encounter.ownerId).toBe("trainer-a");
    expect(personal.encounter.id).not.toBe(publicFirst.encounter.id);
  });

  it("adds a caught individual to the team and updates the Pokédex once", async () => {
    const store = await setupStore(["trainer-a"]);
    const { encounter } = await createEncounter(store, {
      ownerId: "trainer-a",
      random: () => 0.5,
      now: 1_000_000
    });

    const result = await catchEncounter(store, {
      userId: "trainer-a",
      encounterId: encounter.id,
      ball: "greatball",
      random: () => 0,
      now: 1_000_001
    });
    const player = await store.getPlayer("trainer-a");

    expect(result.caught).toBe(true);
    expect(result.firstSpecies).toBe(true);
    expect(result.pokemon.ownerId).toBe("trainer-a");
    expect(player.teamIds).toEqual([result.pokemon.uid]);
    expect(player.pokedex[encounter.speciesId]).toEqual({ seen: 1, caught: 1 });
    expect(player.xp).toBe(40);
    expect(player.inventory.greatball).toBe(1);
  });

  it("atomically lets only one trainer claim a shared public encounter", async () => {
    const store = await setupStore();
    const { encounter } = await createEncounter(store, {
      channelId: "channel-1",
      random: () => 0.5,
      now: 1_000_000
    });

    const results = await Promise.allSettled([
      catchEncounter(store, { userId: "trainer-a", encounterId: encounter.id, random: () => 0, now: 1_000_001 }),
      catchEncounter(store, { userId: "trainer-b", encounterId: encounter.id, random: () => 0, now: 1_000_001 })
    ]);
    const captured = results.filter(result => result.status === "fulfilled" && result.value.caught);
    const rejected = results.filter(result => result.status === "rejected");
    expect(captured).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    const data = await store.read();
    const totalPokemon = Object.values(data.players).reduce((total, player) => total + player.pokemon.length, 0);
    expect(totalPokemon).toBe(1);
    expect(Object.values(data.players).filter(player => player.pokedex[encounter.speciesId]?.caught)).toHaveLength(1);
  });

  it("keeps personal encounters private and consumes a ball on a failed catch", async () => {
    const store = await setupStore();
    const { encounter } = await createEncounter(store, {
      ownerId: "trainer-a",
      random: () => 0.5,
      now: 1_000_000
    });
    await expect(catchEncounter(store, {
      userId: "trainer-b",
      encounterId: encounter.id,
      random: () => 0,
      now: 1_000_001
    })).rejects.toThrow("belongs to another trainer");

    const failed = await catchEncounter(store, {
      userId: "trainer-a",
      encounterId: encounter.id,
      random: () => 0.99,
      now: 1_000_001
    });
    expect(failed.caught).toBe(false);
    expect((await store.getPlayer("trainer-a")).inventory.pokeball).toBe(4);
    expect((await store.read()).encounters[encounter.id].status).toBe("active");
  });

  it("rejects expired encounters and invalid balls without changing inventory", async () => {
    const store = await setupStore(["trainer-a"]);
    const { encounter } = await createEncounter(store, {
      ownerId: "trainer-a",
      random: () => 0.5,
      now: 1_000_000
    });
    await expect(catchEncounter(store, {
      userId: "trainer-a",
      encounterId: encounter.id,
      ball: "masterball",
      random: () => 0,
      now: 1_000_001
    })).rejects.toThrow("Choose a Poké Ball");
    await expect(catchEncounter(store, {
      userId: "trainer-a",
      encounterId: encounter.id,
      random: () => 0,
      now: 1_600_000
    })).rejects.toThrow("expired or was already claimed");
    expect((await store.getPlayer("trainer-a")).inventory.pokeball).toBe(5);
  });
});
