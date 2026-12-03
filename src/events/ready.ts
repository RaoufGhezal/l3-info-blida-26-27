/*
 * Privacy automation is paused. Keep this setup for future use; uncomment it
 * and the invocation in the ready handler below to apply channel overwrites.
import { ChannelType, Events, PermissionFlagsBits } from 'discord.js'
import type { CategoryChannel, Guild, NewsChannel, TextChannel } from 'discord.js'
import { createEventListener } from '../types/eventListener.ts'

type StudyGroup = 'isil' | 'siq' | 'both'
type ModuleChannel = { names: string[]; group: StudyGroup }

// Add each channel in S5 MODULES here and assign it to ISIL, SIQ, or both.
// Alternate names cover shortened channel names used in the server.
const PRIVATE_CATEGORY = {
  name: 'S5 MODULES',
  channels: [
    { names: ['genie-logiciel'], group: 'both' },
    { names: ['sid'], group: 'isil' },
    { names: ['ihm'], group: 'both' },
    { names: ['systeme-exploitation-2', 'se2'], group: 'siq' },
    { names: ['compilation'], group: 'siq' },
    { names: ['sad'], group: 'isil' },
    { names: ['admin-si', 'adm-si'], group: 'isil' },
    { names: ['prog-avancee-web', 'pa-web'], group: 'isil' },
    { names: ['programmation-lineaire', 'pl'], group: 'siq' },
    { names: ['probabilites-statistique', 'proba'], group: 'siq' },
    { names: ['economie-num-veille', 'eco-num-veille'], group: 'both' },
  ] satisfies ModuleChannel[],
}

const GROUP_ROLE_NAMES = {
  // Keep these names in sync with the group roles granted by interactionCreate.ts.
  isil: ['ISIL 1', 'ISIL 2', 'ISIL 3', 'ISIL 4'],
  siq: ['SIQ 1', 'SIQ 2', 'SIQ 3', 'SIQ 4'],
}

// Permissions shared by the allowed group roles and the bot in private modules.
const PRIVATE_PERMISSIONS = [
  PermissionFlagsBits.ViewChannel,
  PermissionFlagsBits.SendMessages,
  PermissionFlagsBits.SendMessagesInThreads,
  PermissionFlagsBits.AttachFiles,
  PermissionFlagsBits.EmbedLinks,
  PermissionFlagsBits.ReadMessageHistory,
  PermissionFlagsBits.AddReactions,
  PermissionFlagsBits.UseExternalEmojis,
  PermissionFlagsBits.UseExternalStickers,
  PermissionFlagsBits.UseApplicationCommands,
  PermissionFlagsBits.CreatePublicThreads,
  PermissionFlagsBits.CreatePrivateThreads,
]

const normalizeName = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '')

async function makeCategoryPrivate(
  guild: Guild,
  botId: string,
  categoryName: string,
  channelsToProtect: ModuleChannel[]
) {
  const category = guild.channels.cache.find(
    (channel): channel is CategoryChannel =>
      channel.type === ChannelType.GuildCategory && normalizeName(channel.name) === normalizeName(categoryName)
  )

  if (!category) {
    console.warn(`Could not make ${categoryName} private: category not found in ${guild.name}.`)
    return
  }

  const allRoleNames = [...GROUP_ROLE_NAMES.isil, ...GROUP_ROLE_NAMES.siq]
  const groupRoles = allRoleNames.flatMap(name => {
    const role = guild.roles.cache.find(candidate => candidate.name === name)
    return role ? [role] : []
  })
  const foundRoleNames = new Set(groupRoles.map(role => role.name))
  const missingRoles = allRoleNames.filter(name => !foundRoleNames.has(name))

  if (missingRoles.length > 0) {
    console.error(`Could not grant access for missing group roles in ${guild.name}: ${missingRoles.join(', ')}.`)
  }

  const categoryOverwrites = [
    // Hide the category from everyone by default; access is granted per module below.
    { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
    { id: botId, allow: PRIVATE_PERMISSIONS },
  ]

  try {
    await category.permissionOverwrites.set(categoryOverwrites, 'Restrict course category access')
  } catch (error) {
    console.error(`Failed to make category ${category.name} private in ${guild.name}.`, error)
    return
  }

  const resolvedChannels = channelsToProtect.map(channel => ({
    ...channel,
    aliases: new Set(channel.names.map(normalizeName)),
  }))
  const foundChannels = new Set<string>()
  const channels: (TextChannel | NewsChannel)[] = []
  for (const channel of guild.channels.cache.values()) {
    if (
      (channel.type === ChannelType.GuildText || channel.type === ChannelType.GuildAnnouncement) &&
      channel.parentId === category.id &&
      resolvedChannels.some(config => config.aliases.has(normalizeName(channel.name)))
    ) {
      channels.push(channel)
    }
  }

  for (const channel of channels.values()) {
    const normalizedChannelName = normalizeName(channel.name)
    const config = resolvedChannels.find(candidate => candidate.aliases.has(normalizedChannelName))
    if (!config) continue
    foundChannels.add(config.names[0])

    const allowedGroupNames =
      config.group === 'both' ? [...GROUP_ROLE_NAMES.isil, ...GROUP_ROLE_NAMES.siq] : GROUP_ROLE_NAMES[config.group]
    // Replace channel overwrites so only the module's assigned study group(s) can view or use it.
    const channelOverwrites = [
      { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
      ...groupRoles
        .filter(role => allowedGroupNames.includes(role.name))
        .map(role => ({ id: role.id, allow: PRIVATE_PERMISSIONS })),
      { id: botId, allow: PRIVATE_PERMISSIONS },
    ]

    try {
      await channel.permissionOverwrites.set(channelOverwrites, 'Restrict module access by study group')
    } catch (error) {
      console.error(`Failed to make channel ${channel.name} private in ${guild.name}.`, error)
    }
  }

  const missingChannels = channelsToProtect
    .filter(channel => !foundChannels.has(channel.names[0]))
    .map(channel => channel.names[0])

  if (missingChannels.length > 0) {
    console.warn(`Could not find these ${categoryName} channels in ${guild.name}: ${missingChannels.join(', ')}.`)
  }
}
*/

import { Events } from 'discord.js'
import { createEventListener } from '../types/eventListener.ts'

const event = createEventListener({
  name: Events.ClientReady,
  once: true,
  execute: async client => {
    // Re-enable privacy setup here when automatic permission updates are wanted.
    /*
    const botId = client.user?.id

    if (!botId) {
      console.error('Could not make course channels private: bot user is unavailable.')
      return
    }

    for (const guild of client.guilds.cache.values()) {
      await makeCategoryPrivate(guild, botId, PRIVATE_CATEGORY.name, PRIVATE_CATEGORY.channels)
    }
    */

    console.log(`Logged in as ${client.user?.tag}`)
  },
})

export default event
