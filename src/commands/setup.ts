import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  EmbedBuilder,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from 'discord.js'
import type Command from '../types/command.ts'

const command: Command = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Set up the group selection panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption(option =>
      option
        .setName('channel')
        .setDescription('Channel where the group selection panel will be sent')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!interaction.guild) return

    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: 'You need admin permission.',
        ephemeral: true,
      })
    }

    const selectedChannel = interaction.options.getChannel('channel', true)
    const channel = await interaction.guild.channels.fetch(selectedChannel.id)

    if (!channel?.isTextBased()) {
      return interaction.reply({
        content: 'That channel is unavailable.',
        ephemeral: true,
      })
    }

    const embed = new EmbedBuilder().setColor(0x1565c0).setDescription(
      `💻 👨‍🎓 Welcome to **COMPUTER SCIENCE L3** Discord Server !

Official Discord server for L3 CS (SIQ+ISIL) students of Blida 1, for announcements, resources and chatting.

Be modest, and respectful.
—
🔴 For official Telegram groups, news and resources, check:

**ISIL:** https://t.me/promo26isil
**SIQ:** https://t.me/+bdsiLVO7F5YyZmRk

—
🎓 **Choose your group below:**`
    )

    const isilButtons = [
      new ButtonBuilder().setCustomId('group_isil_1').setLabel('ISIL 1').setStyle(ButtonStyle.Primary),

      new ButtonBuilder().setCustomId('group_isil_2').setLabel('ISIL 2').setStyle(ButtonStyle.Primary),

      new ButtonBuilder().setCustomId('group_isil_3').setLabel('ISIL 3').setStyle(ButtonStyle.Primary),

      new ButtonBuilder().setCustomId('group_isil_4').setLabel('ISIL 4').setStyle(ButtonStyle.Primary),
    ]

    const siqButtons = [
      new ButtonBuilder().setCustomId('group_siq_1').setLabel('SIQ 1').setStyle(ButtonStyle.Secondary),

      new ButtonBuilder().setCustomId('group_siq_2').setLabel('SIQ 2').setStyle(ButtonStyle.Secondary),

      new ButtonBuilder().setCustomId('group_siq_3').setLabel('SIQ 3').setStyle(ButtonStyle.Secondary),

      new ButtonBuilder().setCustomId('group_siq_4').setLabel('SIQ 4').setStyle(ButtonStyle.Secondary),
    ]

    const row1 = new ActionRowBuilder<ButtonBuilder>().addComponents(...isilButtons)

    const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(...siqButtons)

    await channel.send({
      embeds: [embed],
      components: [row1, row2],
    })

    await interaction.reply({
      content: `Group panel sent to <#${channel.id}>.`,
      ephemeral: true,
    })
  },
}

export default command
