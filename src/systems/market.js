const { randomUUID } = require("node:crypto");
const { requirePlayer } = require("./common");

const PRODUCTS = Object.freeze({
  pokeball: { name: "Poké Ball", price: 100 },
  greatball: { name: "Great Ball", price: 250 },
  ultraball: { name: "Ultra Ball", price: 500 },
  potion: { name: "Potion", price: 120 }
});

async function buyItem(store, { userId, item, quantity = 1, requestId = null }) {
  const product = PRODUCTS[item];
  if (!product) throw new Error("That item is not available in the Eclipse Market.");
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    throw new Error("Choose a quantity between 1 and 10.");
  }

  return store.mutate(state => {
    if (requestId) {
      const previous = state.transactions.find(transaction => transaction.requestId === requestId);
      if (previous) {
        if (previous.userId !== userId || previous.item !== item || previous.quantity !== quantity) {
          throw new Error("This purchase request ID was already used for a different order.");
        }
        return { ...previous.result, replayed: true };
      }
    }

    const player = requirePlayer(state, userId);
    const total = product.price * quantity;
    if (player.coins < total) throw new Error(`You need ${total} Eclipse Coins for this purchase.`);
    player.coins -= total;
    player.inventory[item] = (player.inventory[item] || 0) + quantity;

    const result = {
      item,
      name: product.name,
      quantity,
      total,
      balance: player.coins
    };
    state.transactions.push({
      id: randomUUID(),
      requestId,
      userId,
      type: "market_purchase",
      item,
      quantity,
      amount: total,
      balanceAfter: player.coins,
      createdAt: new Date().toISOString(),
      result
    });
    return result;
  });
}

module.exports = { PRODUCTS, buyItem };
