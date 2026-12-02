
const {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionFlagsBits
} = require("discord.js");

const config = require("../config/config");

const ticketReasons = {
  support: "Support",
  report: "Spieler melden",
  shop: "Shop",
  unban: "Entbannungsantrag",
  application: "Team Bewerbung",
  other: "Sonstiges"
};

module.exports = {
  name: "tickets",

  async createPanel(client) {
    const guild = await client.guilds.fetch(config.guildId);
    const channel = await guild.channels.fetch(
      config.channels.ticketPanel
    );

    if (!channel) return;

    const messages = await channel.messages.fetch({ limit: 20 });

    const existing = messages.find(
      message =>
        message.author.id === client.user.id &&
        message.embeds[0]?.title === "🎫 Ostlifecity Tickets"
    );

    if (existing) return;

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("🎫 Ostlifecity Tickets")
      .setDescription(
        "Benötigst du Hilfe oder möchtest du etwas melden?\n\n" +
        "Wähle unten einen Grund aus, um ein privates Ticket zu erstellen."
      )
      .setFooter({
        text: `${config.serverName} • Hostet by ${config.hostedBy}`,
        iconURL: guild.iconURL({ size: 256 }) || undefined
      })
      .setTimestamp();

    if (config.bannerUrl) {
      embed.setImage(config.bannerUrl);
    }

    const menu = new StringSelectMenuBuilder()
      .setCustomId("ticket_reason")
      .setPlaceholder("Wähle einen Ticketgrund")
      .addOptions(
        Object.entries(ticketReasons).map(([value, label]) => ({
          label,
          value
        }))
      );

    const row = new ActionRowBuilder().addComponents(menu);

    await channel.send({
      embeds: [embed],
      components: [row]
    });
  },

  init(client) {
    client.on("interactionCreate", async interaction => {
      try {
        // Ticket erstellen
        if (
          interaction.isStringSelectMenu() &&
          interaction.customId === "ticket_reason"
        ) {
          const reason = interaction.values[0];
          const reasonName = ticketReasons[reason];

          const existingTicket = interaction.guild.channels.cache.find(
            channel =>
              channel.topic?.includes(
                `ticketOwner:${interaction.user.id}`
              )
          );

          if (existingTicket) {
            return interaction.reply({
              content: `Du hast bereits ein Ticket: ${existingTicket}`,
              ephemeral: true
            });
          }

          const permissionOverwrites = [
            {
              id: interaction.guild.id,
              deny: [PermissionFlagsBits.ViewChannel]
            },
            {
              id: interaction.user.id,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.AttachFiles
              ]
            },
            {
              id: client.user.id,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.ManageChannels
              ]
            }
          ];

          // Supporter-Rolle bekommt Zugriff auf Tickets
          if (config.roles.supporter) {
            permissionOverwrites.push({
              id: config.roles.supporter,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory
              ]
            });
          }

          const ticketChannel = await interaction.guild.channels.create({
            name: `ticket-${interaction.user.username}`
              .toLowerCase()
              .replace(/[^a-z0-9-]/g, "")
              .slice(0, 90),
            type: ChannelType.GuildText,
            topic: `ticketOwner:${interaction.user.id} | Grund: ${reasonName}`,
            permissionOverwrites,
            ...(config.categories.tickets
              ? { parent: config.categories.tickets }
              : {})
          });

          const embed = new EmbedBuilder()
            .setColor("#5865F2")
            .setTitle("🎫 Ticket geöffnet")
            .setDescription(
              `Hallo ${interaction.user}!\n\n` +
              `**Ticketgrund:** ${reasonName}\n\n` +
              "Unser Team wird sich so schnell wie möglich bei dir melden."
            )
            .setFooter({
              text: `${config.serverName} • Hostet by ${config.hostedBy}`,
              iconURL:
                interaction.guild.iconURL({ size: 256 }) || undefined
            })
            .setTimestamp();

          const closeButton = new ButtonBuilder()
            .setCustomId("ticket_close")
            .setLabel("Ticket schließen")
            .setEmoji("🔒")
            .setStyle(ButtonStyle.Danger);

          const row = new ActionRowBuilder().addComponents(closeButton);

          await ticketChannel.send({
            content: `${interaction.user}`,
            embeds: [embed],
            components: [row]
          });

          await interaction.reply({
            content: `Dein Ticket wurde erstellt: ${ticketChannel}`,
            ephemeral: true
          });

          const logChannel = await interaction.guild.channels.fetch(
            config.channels.ticketLogs
          );

          if (logChannel) {
            await logChannel.send({
              embeds: [
                new EmbedBuilder()
                  .setColor("#57F287")
                  .setTitle("🎫 Ticket erstellt")
                  .setDescription(
                    `**Ersteller:** ${interaction.user}\n` +
                    `**Grund:** ${reasonName}\n` +
                    `**Kanal:** ${ticketChannel}`
                  )
                  .setTimestamp()
              ]
            });
          }
        }

        // Ticket schließen
        if (
          interaction.isButton() &&
          interaction.customId === "ticket_close"
        ) {
          const channel = interaction.channel;

          if (!channel.topic?.includes("ticketOwner:")) {
            return interaction.reply({
              content: "Das ist kein Ticketkanal.",
              ephemeral: true
            });
          }

          await interaction.reply({
            content: "🔒 Ticket wird in 5 Sekunden geschlossen."
          });

          const logChannel = await interaction.guild.channels.fetch(
            config.channels.ticketLogs
          );

          if (logChannel) {
            await logChannel.send({
              embeds: [
                new EmbedBuilder()
                  .setColor("#ED4245")
                  .setTitle("🔒 Ticket geschlossen")
                  .setDescription(
                    `**Kanal:** ${channel.name}\n` +
                    `**Geschlossen von:** ${interaction.user}`
                  )
                  .setTimestamp()
              ]
            });
          }

          setTimeout(() => {
            channel.delete().catch(console.error);
          }, 5000);
        }
      } catch (error) {
        console.error("Ticket-Fehler:", error);

        if (interaction.isRepliable() && !interaction.replied) {
          await interaction.reply({
            content:
              "Es ist ein Fehler aufgetreten. Bitte versuche es erneut.",
            ephemeral: true
          }).catch(() => {});
        }
      }
    });
  }
};
