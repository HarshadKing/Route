import { describe, expect, it } from "vitest";
const {
  ARTWORK,
  helpCard,
  helpCategoryFor,
  helpMenu,
  encounterCard,
  encounterCatchButtons,
  caughtPokemonCard,
  pokemonCollectionCard,
  pokedexCard,
  inventoryCard,
  battleCard,
  battleMoveButtons,
  questCard,
  explorationResultCard,
  marketCard,
  purchaseCard,
  tradeOfferCard,
  tradeOfferButtons,
  tradeResultCard,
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
    expect(components[0].components[0].options).toHaveLength(9);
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

  it("renders a wild encounter as an image card with catch controls", () => {
    const encounter = {
      id: "encounter-id",
      speciesId: 25,
      rarity: "rare",
      origin: "Moonlit Grove",
      pokemon: {
        speciesId: 25,
        species: "Pikachu",
        level: 5,
        shiny: false
      }
    };
    const card = encounterCard(encounter).toJSON();
    const components = encounterCatchButtons(encounter.id).map(row => row.toJSON());

    expect(card.title).toContain("Rare Encounter");
    expect(card.image.url).toBe(`${ARTWORK}/25.png`);
    expect(card.description).toContain("Pikachu");
    expect(components[0].components).toHaveLength(3);
    expect(components[0].components[0].custom_id).toContain("eclipse:catch:encounter-id");
  });

  it("renders catch, collection, Pokédex, and inventory result cards", () => {
    const pokemon = {
      uid: "pokemon-1",
      speciesId: 25,
      species: "Pikachu",
      nickname: null,
      level: 5,
      ivs: { hp: 31, attack: 31, defense: 31, specialAttack: 31, specialDefense: 31, speed: 31 },
      nature: "Jolly",
      ability: "Static",
      shiny: true,
      lucky: false
    };
    const player = {
      username: "Astravale",
      pokemon: [pokemon],
      teamIds: [pokemon.uid],
      pokedex: { 25: { seen: 1, caught: 1 } },
      inventory: { pokeball: 4, greatball: 2, potion: 3 }
    };
    const caught = caughtPokemonCard(pokemon, { ball: "Poké Ball", remaining: 4, firstSpecies: true }).toJSON();
    const collection = pokemonCollectionCard(player).toJSON();
    const dex = pokedexCard(player, "electric").toJSON();
    const bag = inventoryCard(player).toJSON();

    expect(caught.title).toContain("Shiny caught");
    expect(caught.fields.some(field => field.name === "NEW POKÉDEX ENTRY")).toBe(true);
    expect(collection.fields[0].name).toContain("Pikachu");
    expect(dex.description).toContain("Search: **electric**");
    expect(bag.description).toContain("Poké Balls");
  });

  it("renders battle controls, quests, exploration rewards, market, and trade cards", () => {
    const pokemon = {
      uid: "pokemon-1",
      speciesId: 25,
      species: "Pikachu",
      name: "Pikachu",
      level: 5,
      hp: 20,
      maxHp: 30,
      types: ["Electric"],
      moves: ["quick-attack", "thunder-shock"]
    };
    const battle = {
      id: "battle-1",
      status: "active",
      turn: 1,
      playerParty: [pokemon],
      enemyParty: [{ ...pokemon, name: "Rival Pikachu", hp: 15 }],
      playerActive: 0,
      enemyActive: 0,
      log: ["The battle begins."]
    };
    const battleEmbed = battleCard(battle).toJSON();
    const moves = battleMoveButtons(battle).map(row => row.toJSON());
    const quests = questCard([{
      title: "First Discovery",
      description: "Catch a Pokémon",
      progress: 1,
      target: 1,
      coins: 150,
      xp: 40,
      completed: true,
      claimed: false
    }]).toJSON();
    const explore = explorationResultCard({
      location: "Moonlit Lake",
      region: "Kanto",
      coins: 50,
      foundToken: false,
      visits: 1
    }).toJSON();
    const market = marketCard({ pokeball: { name: "Poké Ball", price: 100 } }).toJSON();
    const purchase = purchaseCard({ quantity: 1, name: "Poké Ball", total: 100, balance: 400 }).toJSON();
    const offer = { id: "offer-1", fromId: "trainer-a", toId: "trainer-b" };
    const pokemonOffer = {
      ...pokemon,
      ivs: { hp: 31, attack: 31, defense: 31, specialAttack: 31, specialDefense: 31, speed: 31 },
      nature: "Jolly"
    };
    const trade = tradeOfferCard(offer, pokemonOffer, "Astra").toJSON();
    const tradeButtons = tradeOfferButtons("offer-1").map(row => row.toJSON());
    const completedTrade = tradeResultCard({ accepted: true, pokemon: pokemonOffer }).toJSON();

    expect(battleEmbed.title).toContain("Trainer Battle");
    expect(moves[0].components).toHaveLength(2);
    expect(quests.description).toContain("First Discovery");
    expect(explore.fields[0].value).toContain("50");
    expect(market.fields[0].value).toContain("pokeball");
    expect(purchase.description).toContain("Poké Ball");
    expect(trade.description).toContain("<@trainer-b>");
    expect(tradeButtons[0].components[0].custom_id).toContain("eclipse:trade:offer-1");
    expect(completedTrade.title).toContain("Trade completed");
  });
});
