const path = require("node:path");
const dotenv = require("dotenv");
const { z } = require("zod");

dotenv.config();

const configSchema = z.object({
  DISCORD_TOKEN: z.string().min(1, "DISCORD_TOKEN is required"),
  DISCORD_CLIENT_ID: z.string().min(1, "DISCORD_CLIENT_ID is required"),
  DISCORD_GUILD_ID: z.string().optional().default(""),
  DATA_FILE: z.string().optional().default("./data/eclipse.json"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).optional().default("info")
});

function getConfig(env = process.env) {
  const parsed = configSchema.safeParse(env);
  if (!parsed.success) {
    const details = parsed.error.issues.map(issue => issue.message).join("; ");
    throw new Error(`Invalid configuration: ${details}`);
  }
  return {
    ...parsed.data,
    DATA_FILE: path.resolve(process.cwd(), parsed.data.DATA_FILE)
  };
}

module.exports = { getConfig };
