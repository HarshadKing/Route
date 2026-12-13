const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
import { afterEach, describe, expect, it } from "vitest";
const { JsonStore } = require("../src/storage/json-store");
const { createTrainer } = require("../src/profiles");
const { buyItem } = require("../src/systems/market");

let directory;

afterEach(async () => {
  if (directory) await fs.rm(directory, { recursive: true, force: true });
  directory = undefined;
});

describe("Eclipse Market", () => {
  it("charges a fixed price and increases inventory in one transaction", async () => {
    directory = await fs.mkdtemp(path.join(os.tmpdir(), "eclipse-market-"));
    const store = new JsonStore(path.join(directory, "players.json"));
    await store.createPlayer(createTrainer({ id: "trainer-1", username: "Astravale" }));
    const result = await buyItem(store, { userId: "trainer-1", item: "pokeball", quantity: 2 });
    expect(result).toMatchObject({ item: "pokeball", quantity: 2, total: 200, balance: 300 });
    expect(await store.getPlayer("trainer-1")).toMatchObject({
      coins: 300,
      inventory: { pokeball: 7 }
    });
    expect((await store.read()).transactions).toHaveLength(1);
  });

  it("makes retried requests idempotent and rejects invalid orders without charging", async () => {
    directory = await fs.mkdtemp(path.join(os.tmpdir(), "eclipse-market-"));
    const store = new JsonStore(path.join(directory, "players.json"));
    await store.createPlayer(createTrainer({ id: "trainer-1", username: "Astravale" }));
    await buyItem(store, { userId: "trainer-1", item: "potion", quantity: 2, requestId: "discord-request-1" });
    const replay = await buyItem(store, {
      userId: "trainer-1",
      item: "potion",
      quantity: 2,
      requestId: "discord-request-1"
    });
    expect(replay.replayed).toBe(true);
    expect(await store.getPlayer("trainer-1")).toMatchObject({ coins: 260, inventory: { potion: 5 } });
    await expect(buyItem(store, { userId: "trainer-1", item: "ultraball", quantity: 2 })).rejects.toThrow("need 1000");
    await expect(buyItem(store, { userId: "trainer-1", item: "potion", quantity: 11 })).rejects.toThrow("between 1 and 10");
    expect((await store.read()).transactions).toHaveLength(1);
  });
});
