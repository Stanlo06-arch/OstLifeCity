
const { EmbedBuilder } = require("discord.js");
const config = require("../config/config");

module.exports = {
  name: "welcome",

  async execute(member) {
    try {
      const channel = await member.guild.channels.fetch(
        config.channels.welcome
      );

      if (!channel) return;

      const avatar = member.user.displayAvatarURL({
        extension: "png",
        size: 512
      });

      const embed = new EmbedBuilder()
        .setColor("#5865F2")
        .setTitle(`Willkommen bei ${config.serverName}!`)
        .setDescription(
          `Hey ${member}, schön, dass du da bist!\n\n` +
          `Du bist Mitglied Nummer **${member.guild.memberCount}**.\n\n` +
          `Bitte lies dir unsere Regeln durch und hab viel Spaß auf dem Server!`
        )
        .setThumbnail(avatar)
        .setFooter({
          text: `${config.serverName} • Hostet by ${config.hostedBy}`,
          iconURL: member.guild.iconURL({ size: 256 }) || undefined
        })
        .setTimestamp();

      if (config.bannerUrl) {
        embed.setImage(config.bannerUrl);
      }

      await channel.send({ embeds: [embed] });
    } catch (error) {
      console.error("Fehler beim Begrüßen:", error);
    }
  }
};

