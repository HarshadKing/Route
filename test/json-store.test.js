const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
import { afterEach, describe, expect, it } from "vitest";
const { JsonStore } = require("../src/storage/json-store");
const { createTrainer } = require("../src/profiles");

let directory;

afterEach(async () => {
  if (directory) await fs.rm(directory, { recursive: true, force: true });
  directory = undefined;
});

describe("JsonStore", () => {
  it("creates and reads a trainer profile persistently", async () => {
    directory = await fs.mkdtemp(path.join(os.tmpdir(), "eclipse-store-"));
    const store = new JsonStore(path.join(directory, "players.json"));
    const player = createTrainer({ id: "u1", username: "Astravale" });

    expect((await store.createPlayer(player)).created).toBe(true);
    expect((await store.createPlayer(player)).created).toBe(false);
    expect(await store.getPlayer("u1")).toEqual(player);
  });

  it("persists per-server prefixes and defaults to p!", async () => {
    directory = await fs.mkdtemp(path.join(os.tmpdir(), "eclipse-store-"));
    const store = new JsonStore(path.join(directory, "players.json"));
    expect(await store.getGuildPrefix("guild")).toBe("p!");
    await store.updateGuildPrefix("guild", "e!");
    expect(await store.getGuildPrefix("guild")).toBe("e!");
  });

  it("does not lose profiles created concurrently", async () => {
    directory = await fs.mkdtemp(path.join(os.tmpdir(), "eclipse-store-"));
    const store = new JsonStore(path.join(directory, "players.json"));
    const trainers = ["u1", "u2", "u3"].map(id => createTrainer({ id, username: id }));
    await Promise.all(trainers.map(trainer => store.createPlayer(trainer)));
    const data = await store.read();
    expect(Object.keys(data.players).sort()).toEqual(["u1", "u2", "u3"]);
  });
});
