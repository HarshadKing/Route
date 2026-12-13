const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
import { afterEach, describe, expect, it } from "vitest";
const { JsonStore } = require("../src/storage/json-store");
const { createTrainer } = require("../src/profiles");
const { createIndividualPokemon } = require("../src/encounters");
const { byId } = require("../src/species");
const { createTradeOffer, resolveTrade } = require("../src/systems/trading");

let directory;

async function setup() {
  directory = await fs.mkdtemp(path.join(os.tmpdir(), "eclipse-trade-"));
  const store = new JsonStore(path.join(directory, "players.json"));
  await Promise.all([
    store.createPlayer(createTrainer({ id: "trainer-a", username: "Astra" })),
    store.createPlayer(createTrainer({ id: "trainer-b", username: "Luna" }))
  ]);
  const pokemon = createIndividualPokemon(byId[25], "trainer-a", "Test Catch", () => 0.5);
  await store.mutate(state => {
    state.players["trainer-a"].pokemon.push(pokemon);
    state.players["trainer-a"].teamIds.push(pokemon.uid);
  });
  return { store, pokemon };
}

afterEach(async () => {
  if (directory) await fs.rm(directory, { recursive: true, force: true });
  directory = undefined;
});

describe("direct Pokémon trading", () => {
  it("requires the invited trainer and transfers ownership atomically on acceptance", async () => {
    const { store, pokemon } = await setup();
    const { offer } = await createTradeOffer(store, {
      fromId: "trainer-a",
      toId: "trainer-b",
      pokemonIndex: 1
    });
    await expect(resolveTrade(store, {
      offerId: offer.id,
      userId: "intruder",
      accept: true
    })).rejects.toThrow("Only the invited trainer");

    const result = await resolveTrade(store, { offerId: offer.id, userId: "trainer-b", accept: true });
    expect(result.accepted).toBe(true);
    const data = await store.read();
    expect(data.players["trainer-a"].pokemon).toHaveLength(0);
    expect(data.players["trainer-a"].teamIds).toHaveLength(0);
    expect(data.players["trainer-b"].pokemon[0]).toMatchObject({
      uid: pokemon.uid,
      ownerId: "trainer-b"
    });
    expect(data.transactions.at(-1)).toMatchObject({ type: "pokemon_trade", pokemonUid: pokemon.uid });
  });

  it("rejects self-trades, duplicate pending offers, and repeated responses", async () => {
    const { store } = await setup();
    await expect(createTradeOffer(store, {
      fromId: "trainer-a",
      toId: "trainer-a",
      pokemonIndex: 1
    })).rejects.toThrow("another trainer");
    const { offer } = await createTradeOffer(store, {
      fromId: "trainer-a",
      toId: "trainer-b",
      pokemonIndex: 1
    });
    await expect(createTradeOffer(store, {
      fromId: "trainer-a",
      toId: "trainer-b",
      pokemonIndex: 1
    })).rejects.toThrow("pending trade");
    await resolveTrade(store, { offerId: offer.id, userId: "trainer-b", accept: false });
    await expect(resolveTrade(store, { offerId: offer.id, userId: "trainer-b", accept: true })).rejects.toThrow("expired or was already resolved");
  });
});
