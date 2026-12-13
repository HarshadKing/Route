function normalizePlayer(player) {
  player.pokemon ||= [];
  player.teamIds ||= [];
  player.pokedex ||= {};
  player.inventory ||= {};
  player.questProgress ||= {};
  player.questClaims ||= [];
  player.explorationProgress ||= {};
  player.explorationCooldowns ||= {};
  player.discoveryHistory ||= [];
  player.achievements ||= [];
  player.battleStats ||= { wins: 0, losses: 0 };
  return player;
}

function requirePlayer(state, userId) {
  const player = state.players[userId];
  if (!player) throw new Error("Create your trainer profile first with `/start`.");
  return normalizePlayer(player);
}

function awardExperience(player, amount) {
  player.xp += amount;
  let levelsGained = 0;
  while (player.xp >= player.level * 100) {
    player.xp -= player.level * 100;
    player.level += 1;
    player.coins += 100;
    levelsGained += 1;
  }
  return levelsGained;
}

function progressQuest(player, counter, amount = 1) {
  player.questProgress[counter] = (player.questProgress[counter] || 0) + amount;
}

module.exports = { normalizePlayer, requirePlayer, awardExperience, progressQuest };
