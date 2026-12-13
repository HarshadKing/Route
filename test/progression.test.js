const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
import { afterEach, describe, expect, it } from "vitest";
const { JsonStore } = require("../src/storage/json-store");
const { createTrainer } = require("../src/profiles");
const { explore, listQuests, claimQuest } = require("../src/systems/progression");

let directory;

async function setup() {
  directory = await fs.mkdtemp(path.join(os.tmpdir(), "eclipse-progress-"));
  const store = new JsonStore(path.join(directory, "players.json"));
  await store.createPlayer(createTrainer({ id: "trainer-1", username: "Astravale" }));
  return store;
}

afterEach(async () => {
  if (directory) await fs.rm(directory, { recursive: true, force: true });
  directory = undefined;
});

describe("exploration and quests", () => {
  it("awards persistent exploration rewards and enforces a per-location cooldown", async () => {
    const store = await setup();
    const result = await explore(store, {
      userId: "trainer-1",
      region: "Kanto",
      location: "Pallet Meadow",
      random: () => 0.5,
      now: 1_000_000
    });
    expect(result.coins).toBe(58);
    expect(result.visits).toBe(1);
    expect(await store.getPlayer("trainer-1")).toMatchObject({
      coins: 558,
      xp: 30,
      questProgress: { explore: 1 }
    });
    await expect(explore(store, {
      userId: "trainer-1",
      region: "Kanto",
      location: "Pallet Meadow",
      now: 1_010_000
    })).rejects.toThrow("resting");
  });

  it("keeps locked regions unavailable until the trainer level requirement", async () => {
    const store = await setup();
    await expect(explore(store, {
      userId: "trainer-1",
      region: "Johto",
      location: "Whispering Ruins",
      now: 1_000_000
    })).rejects.toThrow("unlocks at trainer level 3");
  });

  it("shows quest progress and pays a completed reward once", async () => {
    const store = await setup();
    await store.mutate(state => {
      state.players["trainer-1"].questProgress.catch = 1;
    });
    expect(listQuests(await store.getPlayer("trainer-1")).find(quest => quest.id === "first_catch")).toMatchObject({
      completed: true,
      claimed: false,
      progress: 1
    });
    const result = await claimQuest(store, { userId: "trainer-1", questId: "first_catch" });
    expect(result.quest.coins).toBe(150);
    expect(await store.getPlayer("trainer-1")).toMatchObject({ coins: 650, xp: 40 });
    await expect(claimQuest(store, { userId: "trainer-1", questId: "first_catch" })).rejects.toThrow("already claimed");
  });
});
