const {
  encounterCard,
  encounterCatchButtons
} = require("../embeds");

function encounterPayload(encounter, { privateEncounter = false, ephemeral = privateEncounter } = {}) {
  return {
    ephemeral,
    embeds: [encounterCard(encounter, { privateEncounter })],
    components: encounterCatchButtons(encounter.id)
  };
}

module.exports = { encounterPayload };
