const whatsapp = require("./whatsapp");
const config = require("../config");
const downloader = require("./downloader");

async function notify(placement) {

    const message = `🎯 *New PTU Placement Drive*

📌 *Title*
${placement.title}

📅 *Date*
${placement.date}
`;

    // Send text first
    await whatsapp.sendMessage(config.MY_NUMBER, message);

    // Download PDF
    const pdf = await downloader.downloadPDF(placement.pdf);

    if (pdf) {

        await whatsapp.sendDocument(
            config.MY_NUMBER,
            pdf,
            "📄 Official Placement Notice"
        );

    }

}

module.exports = {
    notify
};