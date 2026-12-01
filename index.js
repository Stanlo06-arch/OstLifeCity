
require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Partials
} = require("discord.js");

const config = require("./src/config/config");
const welcome = require("./src/systems/welcome");
const logs = require("./src/systems/logs");
const tickets = require("./src/systems/tickets");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ],
  partials: [
    Partials.Message,
    Partials.Channel
  ]
});

// Bot ist online
client.once("ready", async () => {
  console.log(`✅ ${client.user.tag} ist online!`);
  console.log(`🏙️ Server: ${config.serverName}`);

  try {
    await tickets.createPanel(client);
    console.log("🎫 Ticketpanel wurde überprüft.");
  } catch (error) {
    console.error("Fehler beim Ticketpanel:", error);
  }
});

// Neues Mitglied begrüßen
client.on("guildMemberAdd", async member => {
  await welcome.execute(member);
});

// Logs starten
logs.init(client);

// Ticketsystem starten
tickets.init(client);

// Bot anmelden
if (!process.env.DISCORD_TOKEN) {
  console.error("❌ DISCORD_TOKEN fehlt in der .env-Datei!");
  process.exit(1);
}

client.login(process.env.DISCORD_TOKEN);

