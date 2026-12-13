import { describe, expect, it, vi } from "vitest";
const { commands, findCommand, slashCommands } = require("../src/commands");

describe("command modules", () => {
  it("loads each command from its own file and registers slash definitions", () => {
    expect(commands.map(command => command.data.name)).toEqual(["start", "profile", "help", "setprefix"]);
    expect(slashCommands).toHaveLength(4);
    expect(findCommand("begin")).toBe(findCommand("start"));
    expect(findCommand("me")).toBe(findCommand("profile"));
    expect(findCommand("commands")).toBe(findCommand("help"));
    expect(findCommand("prefix")).toBe(findCommand("setprefix"));
    expect(findCommand("unknown")).toBeNull();
  });

  it("creates a trainer through the start command and avoids overwriting existing profiles", async () => {
    const user = { id: "trainer-1", username: "Astravale" };
    const reply = vi.fn();
    const store = {
      createPlayer: vi.fn()
        .mockResolvedValueOnce({ created: true })
        .mockResolvedValueOnce({ created: false })
    };

    await findCommand("start").execute({ user, reply, store });
    await findCommand("start").execute({ user, reply, store });

    expect(store.createPlayer).toHaveBeenCalledTimes(2);
    expect(store.createPlayer.mock.calls[0][0]).toMatchObject({
      id: user.id,
      username: user.username,
      level: 1
    });
    expect(reply.mock.calls[0][0].embeds).toHaveLength(1);
    expect(reply.mock.calls[1][0].content).toContain("already exists");
  });

  it("renders a saved profile or a helpful registration hint", async () => {
    const reply = vi.fn();
    const user = { id: "trainer-1" };
    const trainer = {
      username: "Astravale",
      title: "New Moon Trainer",
      level: 1,
      xp: 0,
      coins: 500,
      battleStats: { wins: 0, losses: 0 },
      pokemon: [],
      achievements: [],
      discoveryHistory: [],
      guildId: null
    };

    await findCommand("profile").execute({
      user,
      reply,
      store: { getPlayer: vi.fn().mockResolvedValueOnce(trainer).mockResolvedValueOnce(null) }
    });

    expect(reply.mock.calls[0][0].embeds).toHaveLength(1);
    await findCommand("profile").execute({
      user,
      reply,
      store: { getPlayer: vi.fn().mockResolvedValue(null) }
    });
    expect(reply.mock.calls[1][0].content).toContain("/start");
  });

  it("sets prefixes only for authorized guild managers", async () => {
    const reply = vi.fn();
    const updateGuildPrefix = vi.fn();
    const command = findCommand("setprefix");

    await command.execute({
      args: ["e!"],
      guildId: "guild-1",
      messageMember: { permissions: { has: () => false } },
      reply,
      store: { updateGuildPrefix }
    });
    expect(updateGuildPrefix).not.toHaveBeenCalled();

    await command.execute({
      args: ["e!"],
      guildId: "guild-1",
      messageMember: { permissions: { has: () => true } },
      reply,
      store: { updateGuildPrefix }
    });
    expect(updateGuildPrefix).toHaveBeenCalledWith("guild-1", "e!");
  });
});
