const start = require("./start");
const profile = require("./profile");
const help = require("./help");
const setprefix = require("./setprefix");

const commands = [start, profile, help, setprefix];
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
