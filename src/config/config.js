
const ids = require("./ids.json");

module.exports = {
  serverName: process.env.SERVER_NAME || "Ostlifecity",
  hostedBy: process.env.HOSTED_BY || "𝐈𝐭𝐬𝐅𝐥𝐮♕",

  guildId: ids.guildId,

  channels: ids.channels,
  categories: ids.categories,
  roles: ids.roles,

  logoUrl: process.env.LOGO_URL || "",
  bannerUrl: process.env.BANNER_URL || ""
};

