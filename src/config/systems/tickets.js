
const {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ChannelType,
  PermissionFlagsBits,
  ButtonBuilder,
  ButtonStyle,
  Events,
} = require("discord.js");

const config = require("../config/config");

const ticketReasons = [
  { label: "Support", value: "support", emoji: "📩" },
  { label: "Spieler-Report", value: "report", emoji: "🚨" },
  { label: "Shop / Spenden", value: "shop", emoji: "🛒" },
  { label: "Entbannungsantrag", value: "unban", emoji: "🔓" },
  { label: "Team-Bewerbung", value: "bewerbung", emoji: "📝" },
  { label: "Sonstiges", value: "sonstiges", emoji: "❓" },
];

function createFooter(embed) {
  return embed.setFooter({
    text: `${config.serverName} • Hostet by ${config.hostedBy}`,
    iconURL: config.logoUrl || undefined,
  });
}

async function sendTicketLog(guild, title, description) {
  const logChannel = guild.channels.cache.get(config.logChannelId);
  if (!logChannel) return;

  const embed = createFooter(
    new EmbedBuilder()
      .setColor("#202020")
      .setTitle(title)
      .setDescription(description)
      .setTimestamp()
  );

  await logChannel.send({ embeds: [embed] });
}

async function createTicket(interaction, reason) {
  const guild = interaction.guild;
  const member = interaction.member;

  const existing = guild.channels.cache.find(
    (channel) =>
      channel.topic === `ticket:${member.id}` &&
      channel.type === ChannelType.GuildText
  );

  if (existing) {
    return interaction.reply({
      content: `Du hast bereits ein Ticket: ${existing}`,
      ephemeral: true,
    });
  }

  const ticketName = `ticket-${member.user.username}`
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 80);

  const ticketChannel = await guild.channels.create({
    name: ticketName || `ticket-${member.id}`,
    type: ChannelType.GuildText,
    topic: `ticket:${member.id}`,
    permissionOverwrites: [
      {
        id: guild.roles.everyone.id,
        deny: [PermissionFlagsBits.ViewChannel],
      },
      {
        id: member.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.AttachFiles,
        ],
      },
      {
        id: interaction.client.user.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.ManageChannels,
        ],
      },
    ],
  });

  const reasonLabel =
    ticketReasons.find((item) => item.value === reason)?.label || reason;

  const closeButton = new ButtonBuilder()
    .setCustomId("ticket_close")
    .setLabel("Ticket schließen")
    .setEmoji("🔒")
    .setStyle(ButtonStyle.Danger);

  const row = new ActionRowBuilder().addComponents(closeButton);

  const embed = createFooter(
    new EmbedBuilder()
      .setColor("#111111")
      .setTitle(`🎫 ${reasonLabel}`)
      .setDescription(
        `Hallo ${member}!\n\n` +
        `Dein Ticket wurde erstellt.\n` +
        `**Grund:** ${reasonLabel}\n\n` +
        `Bitte beschreibe dein Anliegen. Das Team wird sich melden.`
      )
      .setTimestamp()
  );

  await ticketChannel.send({
    content: `${member}`,
    embeds: [embed],
    components: [row],
  });

  await interaction.reply({
    content: `Dein Ticket wurde erstellt: ${ticketChannel}`,
    ephemeral: true,
  });

  await sendTicketLog(
    guild,
    "🎫 Ticket erstellt",
    `**Nutzer:** ${member}\n` +
    `**Grund:** ${reasonLabel}\n` +
    `**Kanal:** ${ticketChannel}`
  );
}

module.exports = {
  async sendPanel(channel) {
    const menu = new StringSelectMenuBuilder()
      .setCustomId("ticket_create")
      .setPlaceholder("Wähle deinen Ticket-Grund")
      .addOptions(ticketReasons);

    const row = new ActionRowBuilder().addComponents(menu);

    const embed = createFooter(
      new EmbedBuilder()
        .setColor("#111111")
        .setTitle("🎫 Ostlifecity Support")
        .setDescription(
          "Benötigst du Hilfe?\n\n" +
          "Wähle unten den passenden Grund aus, um ein Ticket zu erstellen."
        )
        .setTimestamp()
    );

    await channel.send({ embeds: [embed], components: [row] });
  },

  async handleInteraction(interaction) {
    if (interaction.isStringSelectMenu() &&
        interaction.customId === "ticket_create") {
      const reason = interaction.values[0];
      return createTicket(interaction, reason);
    }

    if (interaction.isButton() &&
        interaction.customId === "ticket_close") {
      const channel = interaction.channel;

      if (!channel.topic?.startsWith("ticket:")) {
        return interaction.reply({
          content: "Das ist kein Ticket-Kanal.",
          ephemeral: true,
        });
      }

      await interaction.reply({
        content: "Ticket wird in 5 Sekunden geschlossen.",
        ephemeral: true,
      });

      await sendTicketLog(
        interaction.guild,
        "🔒 Ticket geschlossen",
        `**Kanal:** ${channel.name}\n` +
        `**Geschlossen von:** ${interaction.user}`
      );

      setTimeout(() => {
        channel.delete().catch(console.error);
      }, 5000);
    }
  },
};

