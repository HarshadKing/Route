const { awardExperience, progressQuest, requirePlayer } = require("./common");

const REGIONS = Object.freeze({
  Kanto: {
    minimumLevel: 1,
    locations: ["Pallet Meadow", "Viridian Forest", "Moonlit Lake"]
  },
  Johto: {
    minimumLevel: 3,
    locations: ["Whispering Ruins", "Silverleaf Trail", "Stillwater Shore"]
  },
  Hoenn: {
    minimumLevel: 6,
    locations: ["Mossdeep Coast", "Ashen Ridge", "Petal Grove"]
  }
});

const QUESTS = Object.freeze({
  first_catch: { title: "First Discovery", description: "Catch a Pokémon", counter: "catch", target: 1, coins: 150, xp: 40 },
  trailblazer: { title: "Trailblazer", description: "Explore three locations", counter: "explore", target: 3, coins: 250, xp: 60 },
  first_victory: { title: "First Victory", description: "Win a trainer battle", counter: "win", target: 1, coins: 200, xp: 50 }
});

async function explore(store, { userId, region, location, now = Date.now(), random = Math.random }) {
  const destination = REGIONS[region];
  if (!destination || !destination.locations.includes(location)) {
    throw new Error("Choose a region and location from the exploration map.");
  }

  return store.mutate(state => {
    const player = requirePlayer(state, userId);
    if (player.level < destination.minimumLevel) {
      throw new Error(`${region} unlocks at trainer level ${destination.minimumLevel}.`);
    }

    const key = `${region}:${location}`;
    if ((player.explorationCooldowns[key] || 0) > now) {
      throw new Error("This trail is resting. You can explore it again in one minute.");
    }

    player.explorationCooldowns[key] = now + 60_000;
    player.explorationProgress[key] = (player.explorationProgress[key] || 0) + 1;
    player.discoveryHistory.push(`${location}, ${region}`);
    const coins = 35 + Math.floor(random() * 46);
    const foundToken = random() < 0.18;
    player.coins += coins;
    if (foundToken) player.inventory.researchToken = (player.inventory.researchToken || 0) + 1;
    const levelsGained = awardExperience(player, 30);
    progressQuest(player, "explore");

    return {
      region,
      location,
      coins,
      foundToken,
      levelsGained,
      visits: player.explorationProgress[key]
    };
  });
}

function questStatus(player, questId) {
  const quest = QUESTS[questId];
  const progress = player.questProgress[quest.counter] || 0;
  const claimed = player.questClaims.includes(questId);
  return {
    id: questId,
    ...quest,
    progress: Math.min(progress, quest.target),
    completed: progress >= quest.target,
    claimed
  };
}

function listQuests(player) {
  return Object.keys(QUESTS).map(id => questStatus(player, id));
}

async function claimQuest(store, { userId, questId }) {
  const quest = QUESTS[questId];
  if (!quest) throw new Error("Choose a quest from `/quests`.");

  return store.mutate(state => {
    const player = requirePlayer(state, userId);
    const status = questStatus(player, questId);
    if (status.claimed) throw new Error("You already claimed this quest reward.");
    if (!status.completed) throw new Error("Finish the quest before claiming its reward.");

    player.questClaims.push(questId);
    player.coins += quest.coins;
    const levelsGained = awardExperience(player, quest.xp);
    return { quest, levelsGained, coins: player.coins };
  });
}

module.exports = { REGIONS, QUESTS, explore, listQuests, claimQuest };
