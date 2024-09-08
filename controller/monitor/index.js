const TelegramBot = require('node-telegram-bot-api');
require('dotenv').config()
const token = process.env.TELEGRAM_MONITOR_BOT_TOKEN;
const tool = require("../../utils/tools")
const bot = new TelegramBot(token, { polling: true });


async function init() {
    const menber = await bot.getChatMember(-1002006218915,1875837749);
    console.log(menber)
}

function getBot() {
    return bot;
}

init()

module.exports = {
    init,
    getBot
}