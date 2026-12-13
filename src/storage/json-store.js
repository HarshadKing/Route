const fs = require("node:fs/promises");
const path = require("node:path");

class JsonStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.writeQueue = Promise.resolve();
  }

  enqueue(operation) {
    const result = this.writeQueue.then(operation);
    this.writeQueue = result.catch(() => {});
    return result;
  }

  async read() {
    try {
      const contents = await fs.readFile(this.filePath, "utf8");
      const data = JSON.parse(contents);
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("Database root must be a JSON object");
      }
      data.players ||= {};
      data.guilds ||= {};
      data.encounters ||= {};
      data.trades ||= {};
      data.battles ||= {};
      data.transactions ||= [];
      return data;
    } catch (error) {
      if (error.code === "ENOENT") {
        return { players: {}, guilds: {}, encounters: {}, trades: {}, battles: {}, transactions: [] };
      }
      throw new Error(`Could not read player database: ${error.message}`, { cause: error });
    }
  }

  async write(data) {
    return this.enqueue(() => this.writeFile(data));
  }

  async writeFile(data) {
    const directory = path.dirname(this.filePath);
    await fs.mkdir(directory, { recursive: true });
    const temporaryPath = `${this.filePath}.${process.pid}.tmp`;
    try {
      await fs.writeFile(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, { encoding: "utf8", mode: 0o600 });
      await fs.rename(temporaryPath, this.filePath);
    } catch (error) {
      await fs.rm(temporaryPath, { force: true }).catch(() => {});
      throw new Error(`Could not save player database: ${error.message}`, { cause: error });
    }
  }

  async mutate(operation) {
    return this.enqueue(async () => {
      const data = await this.read();
      const result = await operation(data);
      await this.writeFile(data);
      return result;
    });
  }

  async getPlayer(userId) {
    const data = await this.read();
    return data.players[userId] || null;
  }

  async createPlayer(player) {
    return this.mutate(data => {
      if (data.players[player.id]) return { player: data.players[player.id], created: false };
      data.players[player.id] = player;
      return { player, created: true };
    });
  }

  async updateGuildPrefix(guildId, prefix) {
    return this.mutate(data => {
      data.guilds[guildId] ||= { prefix: "p!" };
      data.guilds[guildId].prefix = prefix;
    });
  }

  async getGuildPrefix(guildId) {
    if (!guildId) return "p!";
    const data = await this.read();
    return data.guilds[guildId]?.prefix || "p!";
  }

  async getSpawnChannels() {
    const data = await this.read();
    return Object.entries(data.guilds)
      .filter(([, settings]) => settings.spawnChannelId)
      .map(([guildId, settings]) => ({ guildId, channelId: settings.spawnChannelId }));
  }
}

module.exports = { JsonStore };
