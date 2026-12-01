
const { EmbedBuilder, AuditLogEvent } = require("discord.js");
const config = require("../config/config");

module.exports = {
  name: "logs",

  init(client) {
    async function sendLog(guild, title, description, color = "#5865F2") {
      try {
        const channel = await guild.channels.fetch(
          config.channels.discordLogs
        );

        if (!channel) return;

        const embed = new EmbedBuilder()
          .setColor(color)
          .setTitle(title)
          .setDescription(description)
          .setFooter({
            text: `${config.serverName} • Hostet by ${config.hostedBy}`,
            iconURL: guild.iconURL({ size: 256 }) || undefined
          })
          .setTimestamp();

        await channel.send({ embeds: [embed] });
      } catch (error) {
        console.error("Fehler beim Senden eines Logs:", error);
      }
    }

    // Mitglied betritt den Server
    client.on("guildMemberAdd", async (member) => {
      await sendLog(
        member.guild,
        "📥 Mitglied beigetreten",
        `**Mitglied:** ${member.user.tag}\n**ID:** ${member.id}`,
        "#57F287"
      );
    });

    // Mitglied verlässt den Server
    client.on("guildMemberRemove", async (member) => {
      await sendLog(
        member.guild,
        "📤 Mitglied verlassen",
        `**Mitglied:** ${member.user.tag}\n**ID:** ${member.id}`,
        "#ED4245"
      );
    });

    // Nachricht gelöscht
    client.on("messageDelete", async (message) => {
      if (!message.guild || message.author?.bot) return;

      await sendLog(
        message.guild,
        "🗑️ Nachricht gelöscht",
        `**Autor:** ${message.author?.tag || "Unbekannt"}\n` +
        `**Kanal:** ${message.channel}\n` +
        `**Inhalt:** ${message.content || "Kein Text verfügbar"}`
      );
    });

    // Nachricht bearbeitet
    client.on("messageUpdate", async (oldMessage, newMessage) => {
      if (!newMessage.guild || newMessage.author?.bot) return;
      if (oldMessage.content === newMessage.content) return;

      await sendLog(
        newMessage.guild,
        "✏️ Nachricht bearbeitet",
        `**Autor:** ${newMessage.author?.tag || "Unbekannt"}\n` +
        `**Kanal:** ${newMessage.channel}\n` +
        `**Vorher:** ${oldMessage.content || "Nicht verfügbar"}\n` +
        `**Nachher:** ${newMessage.content || "Nicht verfügbar"}`
      );
    });

    // Kanal erstellt
    client.on("channelCreate", async (channel) => {
      if (!channel.guild) return;

      await sendLog(
        channel.guild,
        "📁 Kanal erstellt",
        `**Kanal:** ${channel.name}\n**ID:** ${channel.id}`,
        "#57F287"
      );
    });

    // Kanal gelöscht
    client.on("channelDelete", async (channel) => {
      if (!channel.guild) return;

      await sendLog(
        channel.guild,
        "🗑️ Kanal gelöscht",
        `**Kanal:** ${channel.name}\n**ID:** ${channel.id}`,
        "#ED4245"
      );
    });

    // Rolle erstellt
    client.on("roleCreate", async (role) => {
      await sendLog(
        role.guild,
        "🛡️ Rolle erstellt",
        `**Rolle:** ${role.name}\n**ID:** ${role.id}`,
        "#57F287"
      );
    });

    // Rolle gelöscht
    client.on("roleDelete", async (role) => {
      await sendLog(
        role.guild,
        "🛡️ Rolle gelöscht",
        `**Rolle:** ${role.name}\n**ID:** ${role.id}`,
        "#ED4245"
      );
    });

    // Nickname geändert
    client.on("guildMemberUpdate", async (oldMember, newMember) => {
      if (oldMember.nickname === newMember.nickname) return;

      await sendLog(
        newMember.guild,
        "📝 Nickname geändert",
        `**Mitglied:** ${newMember.user.tag}\n` +
        `**Vorher:** ${oldMember.nickname || oldMember.user.username}\n` +
        `**Nachher:** ${newMember.nickname || newMember.user.username}`
      );
    });

    // Voice-Kanal betreten, verlassen oder gewechselt
    client.on("voiceStateUpdate", async (oldState, newState) => {
      const member = newState.member || oldState.member;
      if (!member) return;

      const oldChannel = oldState.channel;
      const newChannel = newState.channel;

      if (oldChannel?.id === newChannel?.id) return;

      let description;

      if (!oldChannel && newChannel) {
        description = `${member.user.tag} hat **${newChannel.name}** betreten.`;
      } else if (oldChannel && !newChannel) {
        description = `${member.user.tag} hat **${oldChannel.name}** verlassen.`;
      } else {
        description =
          `${member.user.tag} wechselte von **${oldChannel.name}** ` +
          `zu **${newChannel.name}**.`;
      }

      await sendLog(
        member.guild,
        "🔊 Voice-Log",
        description
      );
    });
  }
};

