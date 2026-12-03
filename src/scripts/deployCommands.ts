/**
 * @file Deploys all slash commands to Discord.
 * Run with `yarn deploy-commands`
 */

import { REST, Routes } from 'discord.js'
import type Command from '../types/command.ts'
import fs from 'node:fs'
import path from 'node:path'
import dotenv from 'dotenv'
import { fileURLToPath, pathToFileURL } from 'url'
import yesno from 'yesno'

const ok = await yesno({
  question: 'Are you sure you want to deploy all slash commands? (y/N)',
  defaultValue: false,
})

if (!ok) {
  console.log('Aborting...')
  process.exit(0)
}

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

if (!process.env.BOT_TOKEN) {
  console.log('[ERROR] No BOT_TOKEN provided in the .env file.')
  process.exit(1)
}

const commands: Command[] = []
const commandsPath = path.join(__dirname, '..', 'commands')
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.ts'))

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file)
  const command: Command = (await import(pathToFileURL(filePath).href)).default
  commands.push(command)
}

const rest = new REST().setToken(process.env.BOT_TOKEN)

if (!process.env.CLIENT_ID) {
  console.log('[ERROR] No CLIENT_ID provided in the .env file.')
  process.exit(1)
}

if (!process.env.GUILD_ID) {
  console.log('[ERROR] No GUILD_ID provided in the .env file.')
  process.exit(1)
}

try {
  console.log(`Started refreshing guild application (/) commands.`)
  await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), {
    body: commands.map(c => c.data),
  })
  console.log(`Successfully reloaded guild application (/) commands.`)
} catch (error) {
  console.error(error)
  process.exitCode = 1
}
