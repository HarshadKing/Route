const species = [
  { id: 1, name: "Bulbasaur", types: ["Grass", "Poison"], stats: { hp: 45, attack: 49, defense: 49, specialAttack: 65, specialDefense: 65, speed: 45 }, rarity: "common", catchRate: 0.58, ability: "Overgrow", moves: ["tackle", "vine-whip", "razor-leaf"], region: "Kanto" },
  { id: 4, name: "Charmander", types: ["Fire"], stats: { hp: 39, attack: 52, defense: 43, specialAttack: 60, specialDefense: 50, speed: 65 }, rarity: "common", catchRate: 0.56, ability: "Blaze", moves: ["scratch", "ember", "quick-attack"], region: "Kanto" },
  { id: 7, name: "Squirtle", types: ["Water"], stats: { hp: 44, attack: 48, defense: 65, specialAttack: 50, specialDefense: 64, speed: 43 }, rarity: "common", catchRate: 0.58, ability: "Torrent", moves: ["tackle", "water-gun", "bubble"], region: "Kanto" },
  { id: 25, name: "Pikachu", types: ["Electric"], stats: { hp: 35, attack: 55, defense: 40, specialAttack: 50, specialDefense: 50, speed: 90 }, rarity: "rare", catchRate: 0.38, ability: "Static", moves: ["quick-attack", "thunder-shock", "thunder-wave"], region: "Kanto" },
  { id: 37, name: "Vulpix", types: ["Fire"], stats: { hp: 38, attack: 41, defense: 40, specialAttack: 50, specialDefense: 65, speed: 65 }, rarity: "rare", catchRate: 0.34, ability: "Flash Fire", moves: ["quick-attack", "ember", "flamethrower"], region: "Kanto" },
  { id: 92, name: "Gastly", types: ["Ghost", "Poison"], stats: { hp: 30, attack: 35, defense: 30, specialAttack: 100, specialDefense: 35, speed: 80 }, rarity: "rare", catchRate: 0.32, ability: "Levitate", moves: ["lick", "shadow-ball", "hypnosis"], region: "Kanto" },
  { id: 133, name: "Eevee", types: ["Normal"], stats: { hp: 55, attack: 55, defense: 50, specialAttack: 45, specialDefense: 65, speed: 55 }, rarity: "rare", catchRate: 0.34, ability: "Run Away", moves: ["tackle", "quick-attack", "bite"], region: "Kanto" },
  { id: 143, name: "Snorlax", types: ["Normal"], stats: { hp: 160, attack: 110, defense: 65, specialAttack: 65, specialDefense: 110, speed: 30 }, rarity: "rare", catchRate: 0.18, ability: "Thick Fat", moves: ["tackle", "body-slam", "rock-throw"], region: "Kanto" },
  { id: 146, name: "Moltres", types: ["Fire", "Flying"], stats: { hp: 90, attack: 100, defense: 90, specialAttack: 125, specialDefense: 85, speed: 90 }, rarity: "legendary", catchRate: 0.025, ability: "Pressure", moves: ["wing-attack", "flamethrower", "sky-attack"], region: "Kanto" },
  { id: 147, name: "Dratini", types: ["Dragon"], stats: { hp: 41, attack: 64, defense: 45, specialAttack: 50, specialDefense: 50, speed: 50 }, rarity: "rare", catchRate: 0.25, ability: "Shed Skin", moves: ["wrap", "dragon-breath", "water-gun"], region: "Kanto" },
  { id: 150, name: "Mewtwo", types: ["Psychic"], stats: { hp: 106, attack: 110, defense: 90, specialAttack: 154, specialDefense: 90, speed: 130 }, rarity: "legendary", catchRate: 0.012, ability: "Pressure", moves: ["quick-attack", "psychic", "shadow-ball"], region: "Kanto" },
  { id: 246, name: "Larvitar", types: ["Rock", "Ground"], stats: { hp: 50, attack: 64, defense: 50, specialAttack: 45, specialDefense: 50, speed: 41 }, rarity: "rare", catchRate: 0.23, ability: "Guts", moves: ["rock-throw", "bite", "dragon-breath"], region: "Johto" }
];

const byId = Object.fromEntries(species.map(entry => [entry.id, entry]));
const byName = Object.fromEntries(species.map(entry => [entry.name.toLowerCase(), entry]));

module.exports = { species, byId, byName };
