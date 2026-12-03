import { Events, type ButtonInteraction } from 'discord.js'
import { createEventListener } from '../types/eventListener.ts'

import chatInputCommandHandler from '../handlers/chatInputCommand.ts'
import stringSelectMenuHandler from '../handlers/stringSelectMenu.ts'
import modalSubmitHandler from '../handlers/modalSubmit.ts'

const GROUP_ROLES = ['ISIL 1', 'ISIL 2', 'ISIL 3', 'ISIL 4', 'SIQ 1', 'SIQ 2', 'SIQ 3', 'SIQ 4']

const FOREIGN_ROLE = 'Foreign'

// Assign the selected course role and remove any previously selected ISIL/SIQ role.
async function handleGroupButton(interaction: ButtonInteraction) {
  if (!interaction.guild) return

  const group = interaction.customId.replace('group_', '').replace('_', ' ').toUpperCase()

  if (!GROUP_ROLES.includes(group)) {
    return interaction.reply({
      content: 'Invalid group.',
      ephemeral: true,
    })
  }

  const member = await interaction.guild.members.fetch(interaction.user.id)

  const newRole = interaction.guild.roles.cache.find(role => role.name === group)

  if (!newRole) {
    return interaction.reply({
      content: `The **${group}** role was not found.`,
      ephemeral: true,
    })
  }

  const oldGroupRoles = member.roles.cache.filter(role => GROUP_ROLES.includes(role.name))

  if (oldGroupRoles.size > 0) {
    await member.roles.remove(oldGroupRoles)
  }

  await member.roles.add(newRole)

  const foreignRole = interaction.guild.roles.cache.find(role => role.name === FOREIGN_ROLE)

  if (foreignRole && member.roles.cache.has(foreignRole.id)) {
    await member.roles.remove(foreignRole)
  }

  await interaction.reply({
    content: `You got <@&${newRole.id}>.`,
    ephemeral: true,
  })
}

const event = createEventListener({
  name: Events.InteractionCreate,
  once: false,

  execute: async interaction => {
    if (interaction.isChatInputCommand()) {
      await chatInputCommandHandler.handle(interaction)
    } else if (interaction.isButton()) {
      if (interaction.customId.startsWith('group_')) {
        await handleGroupButton(interaction)
      }
    } else if (interaction.isStringSelectMenu()) {
      await stringSelectMenuHandler.handle(interaction)
    } else if (interaction.isModalSubmit()) {
      await modalSubmitHandler.handle(interaction)
    } else {
      console.error(`Unknown interaction (type ${interaction.type})`)
    }
  },
})

export default event
