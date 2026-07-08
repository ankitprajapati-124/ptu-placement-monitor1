const cron = require("node-cron");
const fetchPlacements = require("./services/scraper");
const database = require("./services/database");
const notifier = require("./services/notifier");
const whatsapp = require("./services/whatsapp");
const logger = require("./logger");
const config = require("./config");
const health = require("./services/health");

let isChecking = false;

async function checkPlacements() {

    if (isChecking) {
        logger.warn("Previous check is still running. Skipping...");
        return;
    }

    isChecking = true;

    try {

        logger.info("======================================");
        logger.info("Checking PTU Placement Drives...");
        logger.info(`Time: ${new Date().toLocaleString()}`);
        logger.info("======================================");

        const placements = await fetchPlacements();

        let newCount = 0;

        for (const placement of placements) {

            // Ignore invalid records
            if (!placement.pdf) {
                continue;
            }

            const exists = await database.exists(placement.pdf);

            if (!exists) {

                try {

                    // Send WhatsApp notification
                    await notifier.notify(placement);

                    // Save to database after successful notification
                    await database.insert(placement);

                    newCount++;

                    logger.info(`New Placement: ${placement.title}`);

                } catch (err) {

                    logger.error(`Notification failed: ${err.message}`);

                }

            }

        }

        if (newCount === 0) {

            logger.info("No new placement drives.");

        } else {

            logger.info(`${newCount} new placement(s) found.`);

        }

    } catch (err) {

        logger.error(err.stack);

    } finally {

        isChecking = false;

    }

}

(async () => {

    try {

        await whatsapp.startWhatsApp();

        logger.info("🚀 PTU Placement Monitor Started");
        await checkPlacements();

        cron.schedule(config.CHECK_INTERVAL, async () => {

            await checkPlacements();

        });

        logger.info(`Scheduler Started (${config.CHECK_INTERVAL})`);
    } catch (err) {

        logger.error(`Startup Failed: ${err.message}`);

    }

})();

process.on("SIGINT", () => {

    logger.info("Stopping PTU Placement Monitor...");

    database.close();

    process.exit(0);

});