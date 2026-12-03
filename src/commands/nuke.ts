import { ChannelType, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js'
import type Command from '../types/command.ts'

const command: Command = {
  data: new SlashCommandBuilder()
    .setName('nuke')
    .setDescription('Reset the entire server')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    if (!interaction.guild) return

    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: 'You need Administrator permission.',
        ephemeral: true,
      })
    }

    const guild = interaction.guild

    await interaction.reply({
      content:
        `This will delete all channels, categories and custom roles.\n\n` +
        `Type the server name exactly to continue:\n\n` +
        `\`${guild.name}\``,
      ephemeral: true,
    })

    const channel = interaction.channel

    if (!channel || !('awaitMessages' in channel)) {
      return interaction.followUp({
        content: 'This command must be used in a text channel.',
        ephemeral: true,
      })
    }

    const messages = await channel.awaitMessages({
      filter: message => message.author.id === interaction.user.id && message.content === guild.name,
      max: 1,
      time: 30_000,
    })

    if (messages.size === 0) {
      return interaction.followUp({
        content: 'Cancelled.',
        ephemeral: true,
      })
    }

    await interaction.followUp({
      content: 'Resetting server...',
      ephemeral: true,
    })

    // Delete all channels
    for (const channel of guild.channels.cache.values()) {
      try {
        await channel.delete('Server reset')
      } catch (error) {
        console.error(`Failed to delete channel ${channel.name}`, error)
      }
    }

    // Delete all custom roles
    for (const role of guild.roles.cache.values()) {
      if (role.id === guild.id || role.managed) continue

      try {
        await role.delete('Server reset')
      } catch (error) {
        console.error(`Failed to delete role ${role.name}`, error)
      }
    }

    // Create new channel
    const newChannel = await guild.channels.create({
      name: 'general',
      type: ChannelType.GuildText,
    })

    await newChannel.send('Server reset complete.')
  },
}

export default command
