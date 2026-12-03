/**
 * @file Deletes all guild slash commands
 * Run with `yarn delete-commands`
 */

import { REST, Routes } from 'discord.js'
import dotenv from 'dotenv'
import yesno from 'yesno'

const ok = await yesno({
  question: 'Are you sure you want to delete all slash commands from this guild? (y/N)',
  defaultValue: false,
})

if (!ok) {
  console.log('Aborting...')
  process.exit(0)
}

dotenv.config()

if (!process.env.BOT_TOKEN) {
  console.error('[ERROR] No BOT_TOKEN provided in the .env file.')
  process.exit(1)
}

const rest = new REST().setToken(process.env.BOT_TOKEN)

if (!process.env.CLIENT_ID) {
  console.error('[ERROR] No CLIENT_ID provided in the .env file.')
  process.exit(1)
}

if (!process.env.GUILD_ID) {
  console.error('[ERROR] No GUILD_ID provided in the .env file.')
  process.exit(1)
}

try {
  console.log(`Started deleting guild application (/) commands.`)
  await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: [] })
  console.log(`Successfully deleted guild application (/) commands.`)
} catch (error) {
  console.error(error)
  process.exitCode = 1
}
