# ECLIPSE — The World Beyond the Pokédex

The repository contains the first runnable ECLIPSE Discord bot milestone:
trainer registration, persistent profiles, help, Discord slash commands,
`p!` prefix commands, and configurable server prefixes.

## Run on Windows

Requirements: Node.js 20 or newer and a Discord application with a bot.

1. Open this repository folder in a terminal.
2. Install dependencies:

   ```powershell
   npm install
   ```

3. Create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Edit `.env` and set your Discord application values:

   ```dotenv
   DISCORD_TOKEN=your_bot_token
   DISCORD_CLIENT_ID=your_application_id
   DISCORD_GUILD_ID=your_test_server_id
   ```

   Keep `.env` private; it is excluded from Git.

5. In the Discord Developer Portal, enable **Message Content Intent** for
   prefix commands. Invite the bot with the `bot` and `applications.commands`
   scopes.
6. Register commands and start the bot:

   ```powershell
   npm run commands:register
   npm start
   ```

Set `DISCORD_GUILD_ID` to your test server for quick slash-command updates.
Leave it blank to register slash commands globally.

## Available commands

- `/start` and `p!start` — create a trainer profile
- `/profile` and `p!profile` — view your trainer profile
- `/help` and `p!help` — show the field guide
- `/wild` and `p!wild` — reveal a public, first-successful-catch encounter
- `/hunt` and `p!hunt` — create a personal encounter (prefix hunts are sent by DM)
- `/catch` and `p!catch` — catch with an encounter ID, or use the buttons on an encounter card
- `/pokemon` and `p!pokemon` — view caught Pokémon
- `/pokedex` and `p!pokedex` — browse and search the included species catalog
- `/inventory` and `p!inventory` — view capture supplies
- `/explore` and `p!explore` — visit a region and earn rewards
- `/quests` and `p!quests` — track progress; use `/claim <quest>` for rewards
- `/battle` and `p!battle` — play a turn-based battle against an Eclipse rival
- `/trade offer` and `/trade respond` — offer/accept a direct Pokémon trade
- `/market browse` and `/market buy` — browse and buy fixed-price supplies
- `/setprefix` and `p!setprefix <prefix>` — change a server prefix (Manage
  Server permission required)

Prefix aliases: `p!begin`, `p!me`, `p!commands`, and `p!prefix`.

The start, profile, encounter, collection, and Pokédex commands use themed
ECLIPSE embed cards. `/help` and `p!help` include a topic selector; the guide
marks gameplay systems that are planned but not yet available.

## Check the saved code

```powershell
npm test
npm run check
```

Trainer data is stored locally in `data/eclipse.json` by default. Change
`DATA_FILE` in `.env` to select another path.

## Current scope

The current Pokédex catalog contains a starter set of 12 official species.
Guilds, raids, scheduled events, breeding, auctions, and advanced ranked battle
formats remain future milestones.
