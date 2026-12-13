const { SlashCommandBuilder } = require("discord.js");
const { createTradeOffer, resolveTrade } = require("../systems/trading");
const { tradeOfferCard, tradeOfferButtons, tradeResultCard } = require("../embeds");

const data = new SlashCommandBuilder()
  .setName("trade")
  .setDescription("Offer a Pokémon to another trainer")
  .addSubcommand(subcommand => subcommand
    .setName("offer")
    .setDescription("Offer one of your Pokémon to a trainer")
    .addUserOption(option => option.setName("trainer").setDescription("Trainer receiving the offer").setRequired(true))
    .addIntegerOption(option => option.setName("pokemon_number").setDescription("Number shown in /pokemon").setRequired(true).setMinValue(1).setMaxValue(100)))
  .addSubcommand(subcommand => subcommand
    .setName("respond")
    .setDescription("Accept or decline a trade offer")
    .addStringOption(option => option.setName("offer_id").setDescription("Offer ID from the trade card").setRequired(true).setMaxLength(40))
    .addBooleanOption(option => option.setName("accept").setDescription("Accept this offer?").setRequired(true)));

module.exports = {
  data,
  aliases: [],
  async execute({ args, isSlash, mentions, options, reply, store, user }) {
    const action = options?.getSubcommand(false) || args[0];
    if (action === "offer") {
      const target = options?.getUser("trainer") || mentions?.users?.first();
      const pokemonIndex = options?.getInteger("pokemon_number") || Number(args[2]);
      if (!target) return reply({ content: "Mention a trainer: `p!trade offer @trainer <pokemon-number>`." });
      const { offer, pokemon } = await createTradeOffer(store, {
        fromId: user.id,
        toId: target.id,
        pokemonIndex
      });
      return reply({
        ephemeral: false,
        embeds: [tradeOfferCard(offer, pokemon, user.username)],
        components: tradeOfferButtons(offer.id)
      });
    }

    if (action === "respond") {
      const offerId = options?.getString("offer_id") || args[1];
      const accept = options ? options.getBoolean("accept", true) : args[2]?.toLowerCase() === "accept";
      if (!offerId || !["accept", "decline"].includes(args[2]) && !options) {
        return reply({ content: "Use `/trade respond` or `p!trade respond <offer-id> accept|decline`." });
      }
      const result = await resolveTrade(store, { offerId, userId: user.id, accept });
      return reply({ embeds: [tradeResultCard(result)] });
    }

    return reply({ content: "Use `/trade offer` or `/trade respond`; run `/help` for details." });
  }
};
