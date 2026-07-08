// Configuration module
require("dotenv").config();

module.exports = {
    PTU_URL: process.env.PTU_URL,
    CHECK_INTERVAL: process.env.CHECK_INTERVAL || "*/5 * * * *",
    MY_NUMBER: process.env.MY_NUMBER,
    NODE_ENV: process.env.NODE_ENV || "development"
};