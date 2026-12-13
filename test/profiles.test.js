import { describe, expect, it } from "vitest";
const { createTrainer, trainerSchema } = require("../src/profiles");
const { parsePrefixCommand } = require("../src/index");

describe("trainer profiles", () => {
  it("creates a valid initialized trainer", () => {
    const trainer = createTrainer({ id: "123", username: "MoonTrainer", now: new Date("2026-01-01T00:00:00Z") });
    expect(trainerSchema.parse(trainer)).toEqual(trainer);
    expect(trainer.coins).toBe(500);
    expect(trainer.inventory.pokeball).toBe(5);
  });

  it("rejects malformed trainer IDs", () => {
    expect(() => createTrainer({ id: "", username: "MoonTrainer" })).toThrow();
  });
});

describe("prefix command parsing", () => {
  it("parses command and arguments using a configured prefix", () => {
    expect(parsePrefixCommand("e!setprefix p!", "e!")).toEqual({ name: "setprefix", args: ["p!"] });
  });

  it("ignores messages without a prefix and empty commands", () => {
    expect(parsePrefixCommand("hello", "p!")).toBeNull();
    expect(parsePrefixCommand("p!   ", "p!")).toBeNull();
  });
});
