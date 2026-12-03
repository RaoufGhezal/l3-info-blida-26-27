# Discord.js Typescript Template

- ⚙️ 100% Typescript (ESM)
- 🛠️ Slash Command & Event Handler
- 🧪 Unit Testing with Jest
- 🧹 ESLint + Prettier Config

## Getting Started

Start by creating a new repository on Github from this template. You can then clone the repo and install dependencies:

```bash
npm install -g yarn # install yarn (if not already installed)
yarn                # install dependencies
```

Create a bot application on the [Discord Developer Portal](https://discord.com/developers/applications) and add a bot user to it. Invite the bot to your server with both the `bot` and `applications.commands` OAuth2 scopes. Copy the bot token, application ID, and target server ID into a `.env` file in the root of the project:

```bash
touch .env
echo "BOT_TOKEN=<your-bot-token>" >> .env
echo "CLIENT_ID=<your-client-id>" >> .env
echo "GUILD_ID=<your-server-id>" >> .env
```

Enable Developer Mode in Discord to copy the server ID. `CLIENT_ID` is the Application ID shown in the Developer Portal; `BOT_TOKEN` is available on the application's **Bot** page. Keep the `.env` file private.

Start the bot:

```bash
yarn dev # development mode (reloads on file changes)
yarn start # production mode (no reloads)
```

This template uses slash commands and only requests the `Guilds` gateway intent, so no privileged gateway intents need to be enabled. If you add features that read message content, enable the **Message Content Intent** under **Bot → Privileged Gateway Intents** in the Discord Developer Portal and request `GatewayIntentBits.MessageContent` in the client options.

## Adding Slash Commands

To add a new slash command, create a new `.ts` file in the `src/commands` directory. The file should export a `Command` object. An example command from `src/commands/ping.ts` is shown below:

```ts
import { SlashCommandBuilder } from 'discord.js'
import type Command from '../types/command.ts'

const command: Command = {
  data: new SlashCommandBuilder().setName('ping').setDescription('Replies with Pong!'),
  execute: async interaction => await interaction.reply(`Pong!`),
}

export default command
```

The `Command` object has the following properties:

- `data` - The command data to be displayed on Discord, as shown:
  
![Command Data](images/slash_command_preview.png)

- `execute` - The function to run when the command is invoked. This function recieves an `Interaction` object which must be aknowledged with a reply or deferred response.

To register all created slash commands in the configured server (guild), run:

```bash
yarn deploy-commands
```

Confirm the prompt. Guild commands should become available immediately; restart Discord or reload the client if they do not appear. This script deploys to the guild in `GUILD_ID`, not globally.

To delete the commands registered in that guild, run:

```bash
yarn delete-commands
```

## Adding Event Listeners

Two events listeners are already set up in the template: `ready` and `interactionCreate`:

- `ready` - Triggered when the bot first comes online
- `interactionCreate` - Triggered when a user interacts with the bot via slash command, button, modal, etc.

On startup, `ready` makes the `S5 MODULES` category private and applies access by module: ISIL modules are limited to `ISIL 1`–`ISIL 4`, SIQ modules to `SIQ 1`–`SIQ 4`, and shared modules to both groups. The bot needs **Manage Channels** permission to update these overwrites.

You can support other events by adding additional event listeners `src/events` directory. Each listener should export an `EventListener` object. An example event from `src/events/ready.ts` is shown below:

```ts
import { Events } from 'discord.js'
import { createEventListener } from '../types/eventListener.ts'

const event = createEventListener({
  name: Events.ClientReady,
  once: true,
  execute: async client => {
    console.log(`Logged in as ${client.user?.tag}`)
  },
})

export default event
```

The `Event` object has the following properties:

- `name` - The Discord event to listen for (see [Discord.js docs](https://discord.js.org/docs/packages/discord.js/14.14.1/Events:Enum))
- `once` - Whether the event should only be run once
- `execute` - The function to run when the event is triggered

All events in the `src/events` directory will be automatically registered when the bot starts, so there is no need to manually deploy them to Discord or make any other code changes.

## Handling Interaction Events

The interaction event listener in `src/events/interactionCreate.ts` passes the interaction to an **interaction handler** depending on the interaction type (e.g. chat input command, button click, etc.). These handlers are defined in `src/handlers` and all share the `InteractionHandler` interface:

```ts
import { BaseInteraction } from 'discord.js'

export default interface InteractionHandler<T extends BaseInteraction> {
  handle(interaction: T): Promise<unknown>
}
```

`T` refers to the type of interaction being handled. The list of all interaction types can be found in the [Discord.js docs](https://discord.js.org/docs/packages/discord.js/14.14.1/Interaction:TypeAlias).

This modular setup enables the recieved interaction type to be inferred by the handler, which is important since all interaction types have different properties. Additional interaction types can be supported by adding a new handler to `src/handlers` and routing interactions to it in `src/events/interactionCreate.ts`.

## Built-In Scripts

- `yarn dev` - Start the bot in development mode
- `yarn start` - Start the bot in production mode
- `yarn test` - Runs Jest unit tests
- `yarn lint` - Runs ESLint
- `yarn typecheck` - Runs Typescript type checking
- `yarn ci` - Runs all CI checks (lint, typecheck, test)
- `yarn deploy-commands` - Deploys slash commands to the `GUILD_ID` server
- `yarn delete-commands` - Deletes slash commands from the `GUILD_ID` server
