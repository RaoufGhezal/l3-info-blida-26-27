import { Client, Collection, type Guild, type Snowflake } from 'discord.js'
import readyEvent from '../../src/events/ready'
import { mockDeep } from 'jest-mock-extended'

test('logs when the bot is ready', async () => {
  const log = jest.spyOn(console, 'log')
  const client = mockDeep<Client<true>>()
  client.user.id = 'bot-id'
  client.guilds.cache.values.mockReturnValue(new Collection<Snowflake, Guild>().values())

  await readyEvent.execute(client)

  expect(log).toBeCalled()
  jest.restoreAllMocks()
})
