const whatsapp = require("./whatsapp");

(async () => {
    await whatsapp.startWhatsApp();

    // Wait a few seconds for the connection to establish
    setTimeout(async () => {
        try {
            await whatsapp.sendMessage(
                "918881190368", // Replace with your number
                "🎉 Hello from PTU Placement Monitor!"
            );

            console.log("✅ Test message sent.");
        } catch (err) {
            console.error("❌ Failed to send message:", err);
        }
    }, 5000);
})();