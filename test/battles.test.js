const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
import { afterEach, describe, expect, it } from "vitest";
const { JsonStore } = require("../src/storage/json-store");
const { createTrainer } = require("../src/profiles");
const { createIndividualPokemon } = require("../src/encounters");
const { byId } = require("../src/species");
const { startTrainerBattle, takeBattleTurn } = require("../src/systems/battles");

let directory;

async function setup(withPokemon = true) {
  directory = await fs.mkdtemp(path.join(os.tmpdir(), "eclipse-battle-"));
  const store = new JsonStore(path.join(directory, "players.json"));
  await store.createPlayer(createTrainer({ id: "trainer-1", username: "Astravale" }));
  if (withPokemon) {
    const pokemon = createIndividualPokemon(byId[4], "trainer-1", "Battle Test", () => 0.5);
    await store.mutate(state => {
      state.players["trainer-1"].pokemon.push(pokemon);
      state.players["trainer-1"].teamIds.push(pokemon.uid);
    });
  }
  return store;
}

afterEach(async () => {
  if (directory) await fs.rm(directory, { recursive: true, force: true });
  directory = undefined;
});

describe("trainer battles", () => {
  it("requires a team and prevents concurrent active battles", async () => {
    const emptyStore = await setup(false);
    await expect(startTrainerBattle(emptyStore, { userId: "trainer-1" })).rejects.toThrow("Catch a Pokémon");

    const store = await setup();
    const battle = await startTrainerBattle(store, { userId: "trainer-1", random: () => 0.5 });
    expect(battle.status).toBe("active");
    await expect(startTrainerBattle(store, { userId: "trainer-1" })).rejects.toThrow("already have an active battle");
  });

  it("persists turns, validates battle ownership, and pays a win exactly once", async () => {
    const store = await setup();
    const battle = await startTrainerBattle(store, { userId: "trainer-1", random: () => 0.5 });
    await store.mutate(state => {
      state.battles[battle.id].enemyParty[0].hp = 1;
      state.battles[battle.id].playerParty[0].stats.speed = 100;
    });
    await expect(takeBattleTurn(store, {
      battleId: battle.id,
      userId: "someone-else",
      move: "ember"
    })).rejects.toThrow("does not belong to you");

    const result = await takeBattleTurn(store, {
      battleId: battle.id,
      userId: "trainer-1",
      move: "ember",
      random: () => 0.1
    });
    expect(result.battle.status).toBe("won");
    expect(result.reward).toBe(120);
    expect(await store.getPlayer("trainer-1")).toMatchObject({
      coins: 620,
      battleStats: { wins: 1, losses: 0 },
      questProgress: { win: 1 }
    });
    await expect(takeBattleTurn(store, {
      battleId: battle.id,
      userId: "trainer-1",
      move: "scratch"
    })).rejects.toThrow("already ended");
  });
});
