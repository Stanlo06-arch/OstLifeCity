
const { EmbedBuilder } = require("discord.js");
const config = require("../config/config");

const rules = [
  {
    channelId: config.channels.discordRules,
    title: "📖 OstLifeCity RP | Discord-Regeln",
    description: [
      "**Willkommen auf dem offiziellen Discord von OstLifeCity RP!**",
      "Mit deiner Teilnahme akzeptierst du dieses Regelwerk.",
      "",
      "**§1 | Respekt & Verhalten**",
      "• Behandle alle Mitglieder respektvoll.",
      "• Beleidigungen, Mobbing und Diskriminierung sind verboten.",
      "",
      "**§2 | Nachrichten & Werbung**",
      "• Spam und unnötiges Markieren sind untersagt.",
      "• Werbung ist nur mit Genehmigung erlaubt.",
      "• Nutze die vorgesehenen Kanäle.",
      "",
      "**§3 | Voice-Channels**",
      "• Störe keine Gespräche.",
      "• Achte auf eine respektvolle Kommunikation.",
      "",
      "**§4 | Support & Tickets**",
      "• Nutze für Support das Ticketsystem.",
      "• Behandle das Team respektvoll.",
      "• Eröffne keine unnötigen oder mehrfachen Tickets.",
      "",
      "**§5 | Whitelist & Sicherheit**",
      "• Beantworte Whitelist-Anfragen ehrlich und eigenständig.",
      "• Das Umgehen einer Whitelist-Sperre ist verboten.",
      "• Private Daten und Zugangsdaten dürfen nicht veröffentlicht werden.",
      "",
      "**§6 | Team & Sanktionen**",
      "• Anweisungen des zuständigen Teams sind zu beachten.",
      "• Verstöße können Verwarnungen, Timeouts, Kicks oder Bans nach sich ziehen.",
      "",
      "**Mit deiner Teilnahme akzeptierst du die Discord-Regeln.**"
    ].join("\n")
  },
  {
    channelId: config.channels.icRules,
    title: "⚖️ OstLifeCity RP | IC-Regelwerk",
    description: [
      "**Dieses Regelwerk gilt für alle Spieler im Spiel.**",
      "Unser Ziel ist ein realistisches und faires Roleplay.",
      "",
      "**§1 | Allgemeines Roleplay**",
      "• Spiele deinen Charakter realistisch.",
      "• Trenne IC und OOC.",
      "• Verwende nur Informationen, die dein Charakter IC erfahren hat.",
      "",
      "**§2 | FailRP**",
      "• Unrealistisches Verhalten, das das RP stört, ist verboten.",
      "• Berücksichtige Verletzungen und Konsequenzen.",
      "",
      "**§3 | RDM & VDM**",
      "• RDM: Angreifen oder Töten ohne nachvollziehbaren RP-Grund ist verboten.",
      "• VDM: Absichtliches Überfahren ohne gültigen RP-Grund ist verboten.",
      "",
      "**§4 | Metagaming**",
      "• Informationen aus Discord oder Streams dürfen nicht unzulässig IC verwendet werden.",
      "",
      "**§5 | Powergaming**",
      "• Zwinge anderen Spielern keine Aktionen oder Ergebnisse auf.",
      "• Gib anderen eine faire Reaktionsmöglichkeit.",
      "",
      "**§6 | New Life Rule**",
      "• Kehre nach dem Tod nicht einfach in die vorherige Situation zurück.",
      "• Verwende Informationen aus der vorherigen Situation nicht unzulässig.",
      "",
      "**§7 | Combat Logging**",
      "• Verlasse den Server nicht absichtlich, um RP-Konsequenzen zu umgehen.",
      "• Bei technischen Problemen informiere das Team.",
      "",
      "**§8 | FearRP**",
      "• Zeige in lebensbedrohlichen Situationen angemessene Angst.",
      "",
      "**§9 | Safezones**",
      "• In ausgewiesenen Safezones sind Gewalt und Überfälle verboten, sofern keine Serverregel eine Ausnahme vorsieht.",
      "",
      "**§10 | Support & Sanktionen**",
      "• Kläre Support-Fälle außerhalb des IC.",
      "• Verstöße können Verwarnungen, Kicks oder Bans nach sich ziehen.",
      "",
      "**Mit dem Spielen auf OstLifeCity RP akzeptierst du dieses IC-Regelwerk.**"
    ].join("\n")
  }
];

module.exports = {
  async publish(client) {
    const guild = await client.guilds.fetch(config.guildId);

    for (const rule of rules) {
      const channel = await guild.channels.fetch(rule.channelId);

      if (!channel || !channel.isTextBased()) {
        console.log("Regelkanal nicht gefunden:", rule.channelId);
        continue;
      }

      const embed = new EmbedBuilder()
        .setColor("#5865F2")
        .setTitle(rule.title)
        .setDescription(rule.description)
        .setFooter({
          text: `${config.serverName} • Offizielles Regelwerk`
        })
        .setTimestamp();

      const messages = await channel.messages.fetch({
        limit: 50
      });

      const existing = messages.find(message =>
        message.author.id === client.user.id &&
        message.embeds[0]?.title === rule.title
      );

      if (existing) {
        await existing.edit({ embeds: [embed] });
        console.log("Regel-Embed aktualisiert:", channel.name);
      } else {
        await channel.send({ embeds: [embed] });
        console.log("Regel-Embed gesendet:", channel.name);
      }
    }
  }
};
