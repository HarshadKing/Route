const { randomUUID } = require("node:crypto");
const battleEngine = require("../battle-engine");
const { species, byId } = require("../species");
const { createIndividualPokemon } = require("../encounters");
const { awardExperience, progressQuest, requirePlayer } = require("./common");

function chooseOpponentSpecies(random) {
  const pool = species.filter(entry => entry.rarity !== "legendary");
  return pool[Math.floor(random() * pool.length)];
}

async function startTrainerBattle(store, { userId, random = Math.random }) {
  return store.mutate(state => {
    const player = requirePlayer(state, userId);
    state.battles ||= {};

    const active = Object.values(state.battles).find(battle =>
      battle.trainerId === userId && battle.status === "active"
    );
    if (active) throw new Error("You already have an active battle. Finish it before starting another.");

    const party = player.teamIds
      .map(uid => player.pokemon.find(pokemon => pokemon.uid === uid))
      .filter(Boolean)
      .slice(0, 1);
    if (!party.length) throw new Error("Catch a Pokémon with `/wild` before challenging a trainer.");

    const opponentSpecies = chooseOpponentSpecies(random);
    const opponentPokemon = createIndividualPokemon(
      opponentSpecies,
      "eclipse-rival",
      "Trainer Challenge",
      random
    );
    const leadLevel = party[0].level;
    opponentPokemon.level = Math.max(1, leadLevel + Math.floor(random() * 5) - 2);

    const battle = battleEngine.startBattle({
      id: randomUUID(),
      trainerId: userId,
      playerPokemon: party,
      playerSpecies: speciesId => byId[speciesId],
      enemyPokemon: opponentPokemon,
      enemySpecies: opponentSpecies,
      mode: "trainer-ai-1v1"
    });
    state.battles[battle.id] = battle;
    return battle;
  });
}

async function takeBattleTurn(store, { battleId, userId, move, random = Math.random }) {
  return store.mutate(state => {
    const battle = state.battles?.[battleId];
    if (!battle || battle.trainerId !== userId) throw new Error("This battle does not belong to you.");
    if (battle.status !== "active") throw new Error("This battle has already ended.");

    battleEngine.resolveTurn(battle, move, random);
    let reward = 0;
    let levelsGained = 0;
    if (battle.status === "won") {
      const player = requirePlayer(state, userId);
      player.battleStats.wins += 1;
      player.coins += 120;
      reward = 120;
      levelsGained = awardExperience(player, 60);
      progressQuest(player, "win");
    } else if (battle.status === "lost") {
      const player = requirePlayer(state, userId);
      player.battleStats.losses += 1;
    }

    return { battle, reward, levelsGained };
  });
}

module.exports = { startTrainerBattle, takeBattleTurn };
