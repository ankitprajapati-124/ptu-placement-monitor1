// Scraper module
const axios = require("axios");
const cheerio = require("cheerio");
const config = require("../config");

async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchPlacements() {

    try {

        let response;

        for (let i = 1; i <= 3; i++) {

            try {

                response = await axios.get(config.PTU_URL, {
                    timeout: 15000,
                    headers: {
                        "User-Agent": "PTU Placement Monitor/1.0"
                    }
                });

                break;

            } catch (err) {

                console.log(`Retry ${i}/3`);

                await delay(3000);

            }

        }

        if (!response) {

            throw new Error("Unable to reach PTU website.");

        }

        const $ = cheerio.load(response.data);

        const placements = [];

        $("table tbody tr").each((index, row) => {

            const cols = $(row).find("td");

            if (cols.length >= 4) {

                const title = $(cols[1]).text().trim();

                const date = $(cols[2]).text().trim();

                const pdf = $(cols[3]).find("a").attr("href") || "";

                placements.push({
                    title,
                    date,
                    pdf
                });

            }

        });

        return placements.slice(0, 10);

    } catch (err) {

        console.error("❌ Scraper Error:", err.message);

        return [];

    }

}

module.exports = fetchPlacements;