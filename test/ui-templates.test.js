import { describe, expect, it } from "vitest";
const {
  ARTWORK,
  helpCard,
  helpCategoryFor,
  helpMenu,
  progressBar,
  trainerCard,
  welcomeCard
} = require("../src/ui/templates");
const { findCommand } = require("../src/commands");

describe("ECLIPSE Discord cards", () => {
  it("renders a branded welcome card with artwork and clear starter supplies", () => {
    const card = welcomeCard({ id: "trainer-1", username: "Astravale" }).toJSON();
    expect(card.color).toBeDefined();
    expect(card.title).toContain("journey begins");
    expect(card.image.url).toBe(`${ARTWORK}/25.png`);
    expect(card.fields.map(field => field.name)).toContain("✦  TRAINER KIT");
    expect(card.description).toContain("<@trainer-1>");
  });

  it("renders a trainer card with progress, stats, avatar, and lead Pokémon artwork", () => {
    const player = {
      username: "Astravale",
      title: "New Moon Trainer",
      level: 4,
      xp: 300,
      coins: 1250,
      battleStats: { wins: 3, losses: 1 },
      pokemon: [{ speciesId: 25 }],
      achievements: ["First Steps"],
      discoveryHistory: ["Pikachu"],
      guildId: null
    };
    const card = trainerCard(player, {
      id: "trainer-1",
      username: player.username,
      displayAvatarURL: () => "https://cdn.example.test/avatar.png"
    }).toJSON();

    expect(card.thumbnail.url).toBe("https://cdn.example.test/avatar.png");
    expect(card.image.url).toBe(`${ARTWORK}/25.png`);
    expect(card.description).toContain("75%");
    expect(card.fields.map(field => field.name)).toContain("⚔️  Battle Record");
  });

  it("builds a selectable help guide that distinguishes available commands from planned features", () => {
    const overview = helpCard("e!").toJSON();
    const detail = helpCard("e!", "future").toJSON();
    const components = helpMenu("trainer-1").map(row => row.toJSON());

    expect(overview.description).toContain("`e!help`");
    expect(overview.fields.at(-1).value).toContain("Not available in this build yet");
    expect(detail.title).toContain("On the Horizon");
    expect(components[0].components[0].custom_id).toBe("eclipse:help:trainer-1");
    expect(components[0].components[0].options).toHaveLength(5);
    expect(helpCategoryFor("future")).toBe("future");
    expect(helpCategoryFor("not-a-topic")).toBeNull();
  });

  it("shows a real progress bar and sends the topic menu with both help command styles", async () => {
    expect(progressBar(50, 100, 4)).toBe("▰▰▱▱  50%");
    const reply = async payload => payload;
    for (const name of ["help", "commands"]) {
      const payload = await findCommand(name).execute({
        reply,
        prefix: "p!",
        user: { id: "trainer-1" }
      });
      expect(payload.embeds[0].toJSON().title).toContain("Field Guide");
      expect(payload.components).toHaveLength(1);
    }
  });
});
