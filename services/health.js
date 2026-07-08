const logger = require("../logger");

function heartbeat() {

    logger.info("❤️ PTU Placement Monitor is running.");

}

module.exports = {
    heartbeat
};