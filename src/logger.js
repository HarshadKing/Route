const pino = require("pino");

function createLogger(level = "info") {
  return pino({
    level,
    redact: {
      paths: ["DISCORD_TOKEN", "token", "authorization", "headers.authorization"],
      censor: "[REDACTED]"
    }
  });
}

module.exports = { createLogger };
