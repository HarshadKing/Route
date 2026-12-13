import { describe, expect, it } from "vitest";
const engine = require("../src/battle-engine");
const { createIndividualPokemon } = require("../src/encounters");
const { byId } = require("../src/species");

function battleFixture() {
  const playerPokemon = createIndividualPokemon(byId[4], "trainer-1", "Test", () => 0.5);
  const enemyPokemon = createIndividualPokemon(byId[1], "rival", "Test", () => 0.5);
  const battle = engine.startBattle({
    id: "battle-1",
    trainerId: "trainer-1",
    playerPokemon: [playerPokemon],
    playerSpecies: speciesId => byId[speciesId],
    enemyPokemon,
    enemySpecies: byId[1]
  });
  return battle;
}

describe("versioned turn battle engine", () => {
  it("uses type matchups and calculates battle stats", () => {
    expect(engine.typeEffectiveness("Fire", ["Grass"])).toBe(2);
    expect(engine.typeEffectiveness("Electric", ["Ground"])).toBe(0);
    const battle = battleFixture();
    expect(battle.version).toBe(engine.VERSION);
    expect(battle.playerParty[0].maxHp).toBeGreaterThan(0);
  });

  it("validates the player's move and resolves a turn with ordered actions", () => {
    const battle = battleFixture();
    const enemyHp = battle.enemyParty[0].hp;
    expect(() => engine.resolveTurn(battle, "psychic", () => 0.5)).toThrow("cannot use this move");
    engine.resolveTurn(battle, battle.playerParty[0].moves[0], () => 0.5);
    expect(battle.turn).toBe(2);
    expect(battle.enemyParty[0].hp).toBeLessThan(enemyHp);
    expect(battle.log.length).toBeGreaterThan(1);
  });

  it("ends the battle when the final opposing Pokémon faints", () => {
    const battle = battleFixture();
    battle.enemyParty[0].hp = 1;
    engine.resolveTurn(battle, "quick-attack", () => 0.1);
    expect(battle.status).toBe("won");
    expect(() => engine.resolveTurn(battle, "scratch", () => 0.5)).toThrow("already ended");
  });
});
