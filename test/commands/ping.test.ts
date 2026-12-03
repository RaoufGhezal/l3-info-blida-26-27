import pingCommand from '../../src/commands/ping'
import { ChatInputCommandInteraction } from 'discord.js'
import { mock } from 'jest-mock-extended'

test('replies when called', async () => {
  const interaction = mock<ChatInputCommandInteraction>()
  await pingCommand.execute(interaction)
  expect(interaction.reply).toHaveBeenCalledTimes(1)
})
