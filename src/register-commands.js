const { REST, Routes } = require("discord.js");
const { getConfig } = require("./config");
const { slashCommands } = require("./commands");
const { createLogger } = require("./logger");

async function main() {
  const config = getConfig();
  const logger = createLogger(config.LOG_LEVEL);
  const rest = new REST({ version: "10" }).setToken(config.DISCORD_TOKEN);
  const route = config.DISCORD_GUILD_ID
    ? Routes.applicationGuildCommands(config.DISCORD_CLIENT_ID, config.DISCORD_GUILD_ID)
    : Routes.applicationCommands(config.DISCORD_CLIENT_ID);
  await rest.put(route, { body: slashCommands.map(command => command.toJSON()) });
  logger.info({ guild: config.DISCORD_GUILD_ID || "global" }, "Registered ECLIPSE slash commands");
}

main().catch(error => {
  console.error(`Command registration failed: ${error.message}`);
  process.exitCode = 1;
});
