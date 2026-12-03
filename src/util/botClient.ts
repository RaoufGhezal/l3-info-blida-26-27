import { Client, Collection } from 'discord.js'
import type { ClientOptions } from 'discord.js'
import type Command from '../types/command.ts'

/**
 * Extension of the Discord.js Client class to include a collection of commands.
 * This can be extended further if needed!
 */
export default class BotClient extends Client {
  /** A collection of commands to be listened for by the bot */
  commands: Collection<unknown, Command>

  constructor(options: ClientOptions) {
    super(options)
    this.commands = new Collection()
  }
}
