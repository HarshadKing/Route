const { SlashCommandBuilder } = require("discord.js");
const { PRODUCTS, buyItem } = require("../systems/market");
const { marketCard, purchaseCard } = require("../embeds");

const data = new SlashCommandBuilder()
  .setName("market")
  .setDescription("Browse or buy supplies with Eclipse Coins")
  .addSubcommand(subcommand => subcommand
    .setName("browse")
    .setDescription("Browse the fixed-price supply market"))
  .addSubcommand(subcommand => subcommand
    .setName("buy")
    .setDescription("Buy an item with Eclipse Coins")
    .addStringOption(option => option
      .setName("item")
      .setDescription("Choose an item")
      .setRequired(true)
      .addChoices(...Object.entries(PRODUCTS).map(([value, product]) => ({ name: product.name, value }))))
    .addIntegerOption(option => option
      .setName("quantity")
      .setDescription("How many to buy (1-10)")
      .setRequired(false)
      .setMinValue(1)
      .setMaxValue(10)));

module.exports = {
  data,
  aliases: ["shop"],
  async execute({ args, options, reply, requestId, store, user }) {
    const subcommand = options?.getSubcommand(false) || args[0] || "browse";
    if (subcommand !== "buy") {
      if (subcommand !== "browse") return reply({ content: "Use `/market browse` or `/market buy`." });
      return reply({ embeds: [marketCard(PRODUCTS)] });
    }

    const item = options?.getString("item") || args[1];
    const quantity = options?.getInteger("quantity") || Number(args[2] || 1);
    const result = await buyItem(store, { userId: user.id, item, quantity, requestId });
    return reply({ embeds: [purchaseCard(result)] });
  }
};
