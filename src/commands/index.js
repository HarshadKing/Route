const start = require("./start");
const profile = require("./profile");
const help = require("./help");
const setprefix = require("./setprefix");
const wild = require("./wild");
const hunt = require("./hunt");
const catchPokemon = require("./catch");
const pokemon = require("./pokemon");
const pokedex = require("./pokedex");
const inventory = require("./inventory");
const explore = require("./explore");
const quests = require("./quests");
const claim = require("./claim");
const battle = require("./battle");
const trade = require("./trade");
const market = require("./market");

const commands = [
  start, profile, help, setprefix, wild, hunt, catchPokemon, pokemon, pokedex, inventory,
  explore, quests, claim, battle, trade, market
];
const commandByName = new Map();

for (const command of commands) {
  const commandName = command.data.name;
  commandByName.set(commandName, command);
  for (const alias of command.aliases || []) commandByName.set(alias, command);
}

function findCommand(name) {
  return commandByName.get(name.toLowerCase()) || null;
}

module.exports = {
  commands,
  findCommand,
  slashCommands: commands.map(command => command.data)
};
