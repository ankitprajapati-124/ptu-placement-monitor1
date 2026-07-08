// Baileys integration (later)
const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion
} = require("@whiskeysockets/baileys");

const P = require("pino");

let sock = null;
let isConnected = false;

async function startWhatsApp() {

    return new Promise(async (resolve, reject) => {

        const { state, saveCreds } =
            await useMultiFileAuthState("auth_info");

        const { version } =
            await fetchLatestBaileysVersion();

        sock = makeWASocket({

            version,

            auth: state,

            logger: P({
                level: "fatal"
            }),

            browser: [
                "PTU Placement Monitor",
                "Chrome",
                "1.0"
            ]

        });

        sock.ev.on("creds.update", saveCreds);

        sock.ev.on("connection.update", async (update) => {

            const { connection, lastDisconnect, qr } = update;

            if (qr) {

                const qrcode = require("qrcode-terminal");

                console.log("\n📱 Scan QR Code\n");

                qrcode.generate(qr, {
                    small: true
                });

            }

            if (connection === "open") {

                isConnected = true;

                console.log("✅ WhatsApp Connected");

                resolve();

            }

            if (connection === "close") {

                isConnected = false;

                console.log("❌ WhatsApp Disconnected");

                const shouldReconnect =
                    lastDisconnect?.error?.output?.statusCode !==
                    DisconnectReason.loggedOut;

                if (shouldReconnect) {

                    console.log("🔄 Reconnecting...");

                    startWhatsApp();

                }

            }

        });

    });

}

async function sendMessage(number, text) {

    if (!isConnected) {

        console.log("⚠ WhatsApp not connected.");

        return;

    }

    const jid = number.replace(/\D/g, "") + "@s.whatsapp.net";

    await sock.sendMessage(jid, {
        text
    });

}

const fs = require("fs");

async function sendDocument(number, filePath, caption = "") {

    if (!isConnected) {
        console.log("⚠ WhatsApp not connected.");
        return;
    }

    const jid = number.replace(/\D/g, "") + "@s.whatsapp.net";

    await sock.sendMessage(jid, {
        document: fs.readFileSync(filePath),
        mimetype: "application/pdf",
        fileName: filePath.split("\\").pop(),
        caption
    });

}
module.exports = {
    startWhatsApp,
    sendMessage,
    sendDocument
};