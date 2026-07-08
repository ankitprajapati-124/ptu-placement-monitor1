const axios = require("axios");
const fs = require("fs");
const path = require("path");

async function downloadPDF(url) {

    try {

        const fileName = path.basename(url);

        const folder = path.join(__dirname, "downloads");

        if (!fs.existsSync(folder)) {
            fs.mkdirSync(folder);
        }

        const filePath = path.join(folder, fileName);

        if (fs.existsSync(filePath)) {

            return filePath;

        }

        const response = await axios({
            method: "GET",
            url,
            responseType: "stream"
        });

        const writer = fs.createWriteStream(filePath);

        response.data.pipe(writer);

        return new Promise((resolve, reject) => {

            writer.on("finish", () => {

                console.log("✅ PDF Downloaded");

                resolve(filePath);

            });

            writer.on("error", reject);

        });

    } catch (err) {

        console.log(err);

        return null;

    }

}

module.exports = {
    downloadPDF
};