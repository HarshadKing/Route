const { randomUUID } = require("node:crypto");
const { requirePlayer } = require("./common");

async function createTradeOffer(store, { fromId, toId, pokemonIndex }) {
  if (!toId || fromId === toId) throw new Error("Choose another trainer to trade with.");

  return store.mutate(state => {
    const sender = requirePlayer(state, fromId);
    requirePlayer(state, toId);
    const index = Number(pokemonIndex) - 1;
    if (!Number.isInteger(index) || index < 0 || index >= sender.pokemon.length) {
      throw new Error("That Pokémon number is not in your collection. Check `/pokemon`.");
    }
    const pokemon = sender.pokemon[index];
    if (Object.values(state.trades).some(offer =>
      offer.status === "pending" &&
      Date.parse(offer.expiresAt) > Date.now() &&
      offer.pokemonUid === pokemon.uid
    )) {
      throw new Error("That Pokémon already has a pending trade offer.");
    }
    if (Object.values(state.battles || {}).some(battle =>
      battle.status === "active" &&
      battle.trainerId === fromId &&
      battle.playerParty.some(member => member.uid === pokemon.uid)
    )) {
      throw new Error("Finish your active battle before offering that Pokémon.");
    }

    const offer = {
      id: randomUUID(),
      fromId,
      toId,
      pokemonUid: pokemon.uid,
      status: "pending",
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 10 * 60_000).toISOString()
    };
    state.trades[offer.id] = offer;
    return { offer, pokemon };
  });
}

async function resolveTrade(store, { offerId, userId, accept, now = Date.now() }) {
  return store.mutate(state => {
    const offer = state.trades[offerId];
    if (!offer || offer.status !== "pending" || Date.parse(offer.expiresAt) <= now) {
      throw new Error("This trade offer has expired or was already resolved.");
    }
    if (offer.toId !== userId) throw new Error("Only the invited trainer can respond to this offer.");

    const sender = requirePlayer(state, offer.fromId);
    const recipient = requirePlayer(state, offer.toId);
    if (!accept) {
      offer.status = "declined";
      offer.resolvedAt = new Date(now).toISOString();
      return { accepted: false };
    }

    const pokemonIndex = sender.pokemon.findIndex(pokemon => pokemon.uid === offer.pokemonUid);
    if (pokemonIndex < 0) throw new Error("The offered Pokémon is no longer available.");
    const [pokemon] = sender.pokemon.splice(pokemonIndex, 1);
    sender.teamIds = sender.teamIds.filter(uid => uid !== pokemon.uid);
    pokemon.ownerId = recipient.id;
    pokemon.history.push(`Traded from ${sender.id} to ${recipient.id}`);
    recipient.pokemon.push(pokemon);
    if (recipient.teamIds.length < 6) recipient.teamIds.push(pokemon.uid);

    offer.status = "accepted";
    offer.resolvedAt = new Date(now).toISOString();
    state.transactions.push({
      id: randomUUID(),
      type: "pokemon_trade",
      fromId: sender.id,
      toId: recipient.id,
      pokemonUid: pokemon.uid,
      createdAt: offer.resolvedAt
    });
    return { accepted: true, pokemon };
  });
}

module.exports = { createTradeOffer, resolveTrade };
