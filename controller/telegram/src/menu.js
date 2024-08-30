const db = require("../../../utils/db");
const tg = require("../../../utils/tg");
const lan = require("../../../utils/lan")


async function star(bot, uid, req, raw) {
    await db.newAccount(raw.from);
    return true;
}

async function menu(bot, uid, req, raw) {
    var text = lan.getText()
    var finalText = text['mainMenu'][0];
    return await tg.tryBotSendMessage(bot, uid, finalText, {
        parse_mode: 'MarkDown',
        disable_web_page_preview: "true",
        reply_markup: JSON.stringify({
            inline_keyboard: lan.mainMenuButton()
        })
    });
}

module.exports = {
    star,
    menu,
}