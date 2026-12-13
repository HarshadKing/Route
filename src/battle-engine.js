const VERSION = 1;
const PHYSICAL_TYPES = new Set(["Normal", "Fighting", "Flying", "Poison", "Ground", "Rock", "Bug", "Ghost", "Steel"]);

const MOVES = {
  tackle: { name: "Tackle", type: "Normal", power: 40, accuracy: 1 },
  scratch: { name: "Scratch", type: "Normal", power: 40, accuracy: 1 },
  "quick-attack": { name: "Quick Attack", type: "Normal", power: 40, accuracy: 1, priority: 1 },
  "vine-whip": { name: "Vine Whip", type: "Grass", power: 45, accuracy: 1 },
  "razor-leaf": { name: "Razor Leaf", type: "Grass", power: 55, accuracy: 0.95 },
  ember: { name: "Ember", type: "Fire", power: 40, accuracy: 1, status: { name: "burn", chance: 0.1 } },
  flamethrower: { name: "Flamethrower", type: "Fire", power: 90, accuracy: 1, status: { name: "burn", chance: 0.1 } },
  "water-gun": { name: "Water Gun", type: "Water", power: 40, accuracy: 1 },
  bubble: { name: "Bubble", type: "Water", power: 40, accuracy: 1 },
  "thunder-shock": { name: "Thunder Shock", type: "Electric", power: 40, accuracy: 1, status: { name: "paralysis", chance: 0.1 } },
  "thunder-wave": { name: "Thunder Wave", type: "Electric", power: 0, accuracy: 0.9, status: { name: "paralysis", chance: 1 } },
  lick: { name: "Lick", type: "Ghost", power: 30, accuracy: 1, status: { name: "paralysis", chance: 0.3 } },
  "shadow-ball": { name: "Shadow Ball", type: "Ghost", power: 80, accuracy: 1 },
  hypnosis: { name: "Hypnosis", type: "Psychic", power: 0, accuracy: 0.6, status: { name: "sleep", chance: 1 } },
  "body-slam": { name: "Body Slam", type: "Normal", power: 85, accuracy: 1, status: { name: "paralysis", chance: 0.3 } },
  "rock-throw": { name: "Rock Throw", type: "Rock", power: 50, accuracy: 0.9 },
  "wing-attack": { name: "Wing Attack", type: "Flying", power: 60, accuracy: 1 },
  "sky-attack": { name: "Sky Attack", type: "Flying", power: 90, accuracy: 0.9 },
  wrap: { name: "Wrap", type: "Normal", power: 15, accuracy: 0.9 },
  "dragon-breath": { name: "Dragon Breath", type: "Dragon", power: 60, accuracy: 1 },
  bite: { name: "Bite", type: "Dark", power: 60, accuracy: 1 },
  psychic: { name: "Psychic", type: "Psychic", power: 90, accuracy: 1 }
};

const TYPE_CHART = {
  Normal: { Rock: 0.5, Ghost: 0, Steel: 0.5 },
  Fire: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 2, Bug: 2, Rock: 0.5, Dragon: 0.5, Steel: 2 },
  Water: { Fire: 2, Water: 0.5, Grass: 0.5, Ground: 2, Rock: 2, Dragon: 0.5 },
  Electric: { Water: 2, Electric: 0.5, Grass: 0.5, Ground: 0, Flying: 2, Dragon: 0.5 },
  Grass: { Fire: 0.5, Water: 2, Grass: 0.5, Poison: 0.5, Ground: 2, Flying: 0.5, Bug: 0.5, Rock: 2, Dragon: 0.5, Steel: 0.5 },
  Ice: { Fire: 0.5, Water: 0.5, Grass: 2, Ground: 2, Flying: 2, Dragon: 2, Steel: 0.5 },
  Fighting: { Normal: 2, Ice: 2, Poison: 0.5, Flying: 0.5, Psychic: 0.5, Bug: 0.5, Rock: 2, Ghost: 0, Dark: 2, Steel: 2, Fairy: 0.5 },
  Poison: { Grass: 2, Poison: 0.5, Ground: 0.5, Rock: 0.5, Ghost: 0.5, Steel: 0, Fairy: 2 },
  Ground: { Fire: 2, Electric: 2, Grass: 0.5, Poison: 2, Flying: 0, Bug: 0.5, Rock: 2, Steel: 2 },
  Flying: { Electric: 0.5, Grass: 2, Fighting: 2, Bug: 2, Rock: 0.5, Steel: 0.5 },
  Psychic: { Fighting: 2, Poison: 2, Psychic: 0.5, Dark: 0, Steel: 0.5 },
  Bug: { Fire: 0.5, Grass: 2, Fighting: 0.5, Poison: 0.5, Flying: 0.5, Psychic: 2, Ghost: 0.5, Dark: 2, Steel: 0.5, Fairy: 0.5 },
  Rock: { Fire: 2, Ice: 2, Fighting: 0.5, Ground: 0.5, Flying: 2, Bug: 2, Steel: 0.5 },
  Ghost: { Normal: 0, Psychic: 2, Ghost: 2, Dark: 0.5 },
  Dragon: { Dragon: 2, Steel: 0.5, Fairy: 0 },
  Dark: { Fighting: 0.5, Psychic: 2, Ghost: 2, Dark: 0.5, Fairy: 0.5 },
  Steel: { Fire: 0.5, Water: 0.5, Electric: 0.5, Ice: 2, Rock: 2, Steel: 0.5, Fairy: 2 },
  Fairy: { Fire: 0.5, Fighting: 2, Poison: 0.5, Dragon: 2, Dark: 2, Steel: 0.5 }
};

function typeEffectiveness(moveType, defenderTypes) {
  return defenderTypes.reduce((effectiveness, type) => effectiveness * (TYPE_CHART[moveType]?.[type] ?? 1), 1);
}

function combatant(pokemon, species) {
  const level = pokemon.level || 1;
  const ivs = pokemon.ivs || {};
  const maxHp = Math.floor(((2 * species.stats.hp + (ivs.hp || 0)) * level) / 100) + level + 10;
  const stats = Object.fromEntries(["attack", "defense", "specialAttack", "specialDefense", "speed"].map(stat => [
    stat,
    Math.floor(((2 * species.stats[stat] + (ivs[stat] || 0)) * level) / 100) + 5
  ]));
  return {
    uid: pokemon.uid,
    speciesId: pokemon.speciesId,
    name: pokemon.nickname || pokemon.species,
    species: pokemon.species,
    types: species.types,
    level,
    maxHp,
    hp: maxHp,
    status: null,
    stats,
    moves: pokemon.moves.filter(name => MOVES[name])
  };
}

function startBattle({ id, trainerId, playerPokemon, playerSpecies, enemyPokemon, enemySpecies, mode = "1v1" }) {
  if (!playerPokemon?.length) throw new Error("You need a Pokémon on your team to battle.");
  const playerParty = playerPokemon
    .map(pokemon => combatant(pokemon, playerSpecies(pokemon.speciesId)))
    .filter(Boolean);
  const resolveEnemySpecies = typeof enemySpecies === "function" ? enemySpecies : () => enemySpecies;
  const enemyParty = (Array.isArray(enemyPokemon) ? enemyPokemon : [enemyPokemon])
    .map(pokemon => combatant(pokemon, resolveEnemySpecies(pokemon.speciesId)))
    .filter(Boolean);
  if (!playerParty.length || !enemyParty.length) throw new Error("Both trainers need valid Pokémon to battle.");
  return {
    id,
    version: VERSION,
    trainerId,
    mode,
    status: "active",
    turn: 1,
    playerParty,
    enemyParty,
    playerActive: 0,
    enemyActive: 0,
    log: [`${playerParty[0].name} entered the battle against ${enemyParty[0].name}!`],
    createdAt: new Date().toISOString()
  };
}

function currentMove(battle, moveName) {
  const active = battle.playerParty[battle.playerActive];
  if (!active || active.hp <= 0) throw new Error("Your active Pokémon has fainted.");
  if (!active.moves.includes(moveName) || !MOVES[moveName]) throw new Error("That Pokémon cannot use this move.");
  return MOVES[moveName];
}

function damageFor(attacker, defender, move, random) {
  if (move.power <= 0) return 0;
  const physical = PHYSICAL_TYPES.has(move.type);
  const attack = physical ? attacker.stats.attack : attacker.stats.specialAttack;
  const defense = physical ? defender.stats.defense : defender.stats.specialDefense;
  const base = Math.floor((((2 * attacker.level / 5 + 2) * move.power * attack / Math.max(1, defense)) / 50) + 2);
  const stab = attacker.types.includes(move.type) ? 1.5 : 1;
  const effectiveness = typeEffectiveness(move.type, defender.types);
  return effectiveness === 0 ? 0 : Math.max(1, Math.floor(base * stab * effectiveness * (0.85 + random() * 0.15)));
}

function executeMove(attacker, defender, moveName, random, log) {
  const move = MOVES[moveName];
  if (attacker.status === "sleep") {
    if (random() < 0.33) {
      attacker.status = null;
      log.push(`${attacker.name} woke up!`);
    } else {
      log.push(`${attacker.name} is fast asleep.`);
      return;
    }
  }
  if (attacker.status === "paralysis" && random() < 0.25) {
    log.push(`${attacker.name} is paralyzed and cannot move!`);
    return;
  }
  if (random() > move.accuracy) {
    log.push(`${attacker.name}'s ${move.name} missed!`);
    return;
  }
  const amount = damageFor(attacker, defender, move, random);
  defender.hp = Math.max(0, defender.hp - amount);
  if (amount > 0) log.push(`${attacker.name} used ${move.name} (${amount} damage).`);
  else log.push(`${attacker.name} used ${move.name}.`);
  if (move.status && defender.hp > 0 && !defender.status && random() < move.status.chance) {
    defender.status = move.status.name;
    log.push(`${defender.name} is ${move.status.name}!`);
  }
}

function nextAvailable(party, current) {
  for (let offset = 1; offset <= party.length; offset += 1) {
    const index = (current + offset) % party.length;
    if (party[index].hp > 0) return index;
  }
  return -1;
}

function resolveTurn(battle, moveName, random = Math.random) {
  if (battle.version !== VERSION) throw new Error("This battle uses an unsupported engine version.");
  if (battle.status !== "active") throw new Error("This battle has already ended.");
  if (battle.playerParty[battle.playerActive]?.hp <= 0) {
    battle.playerActive = nextAvailable(battle.playerParty, battle.playerActive);
    if (battle.playerActive < 0) {
      battle.status = "lost";
      return battle;
    }
    battle.log.push(`${battle.playerParty[battle.playerActive].name} entered the battle!`);
  }
  if (battle.enemyParty[battle.enemyActive]?.hp <= 0) {
    battle.enemyActive = nextAvailable(battle.enemyParty, battle.enemyActive);
    if (battle.enemyActive < 0) {
      battle.status = "won";
      return battle;
    }
    battle.log.push(`${battle.enemyParty[battle.enemyActive].name} was sent out!`);
  }
  const move = currentMove(battle, moveName);
  const player = battle.playerParty[battle.playerActive];
  const enemy = battle.enemyParty[battle.enemyActive];
  const enemyMove = enemy.moves[Math.floor(random() * enemy.moves.length)] || "tackle";
  const enemyMoveData = MOVES[enemyMove] || MOVES.tackle;
  const playerFirst = (move.priority || 0) > (enemyMoveData.priority || 0)
    || ((move.priority || 0) === (enemyMoveData.priority || 0) && player.stats.speed >= enemy.stats.speed);
  const log = [];
  if (playerFirst) {
    executeMove(player, enemy, moveName, random, log);
    if (enemy.hp > 0) executeMove(enemy, player, enemyMove, random, log);
  } else {
    executeMove(enemy, player, enemyMove, random, log);
    if (player.hp > 0) executeMove(player, enemy, moveName, random, log);
  }
  for (const combatant of [player, enemy]) {
    if (combatant.status === "burn" && combatant.hp > 0) {
      combatant.hp = Math.max(0, combatant.hp - Math.max(1, Math.floor(combatant.maxHp / 16)));
      log.push(`${combatant.name} took burn damage.`);
    }
  }
  battle.turn += 1;
  if (enemy.hp <= 0) {
    const nextEnemy = nextAvailable(battle.enemyParty, battle.enemyActive);
    if (nextEnemy < 0) battle.status = "won";
    else {
      battle.enemyActive = nextEnemy;
      log.push(`${battle.enemyParty[nextEnemy].name} was sent out!`);
    }
  } else if (player.hp <= 0) {
    const nextPlayer = nextAvailable(battle.playerParty, battle.playerActive);
    if (nextPlayer < 0) battle.status = "lost";
    else {
      battle.playerActive = nextPlayer;
      log.push(`${battle.playerParty[nextPlayer].name} entered the battle!`);
    }
  }
  battle.log = [...battle.log, ...log].slice(-30);
  return battle;
}

module.exports = { VERSION, MOVES, TYPE_CHART, typeEffectiveness, combatant, startBattle, resolveTurn };
