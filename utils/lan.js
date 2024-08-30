require('dotenv').config()

const text = [{
    "mainMenu": [
        `🐂 Welcome to COWS 🐂

Share the bot and linke to see the future

Earn COWS by sharing ! 
`,
    ]
}]

const btn = [{
    "mainMenu": [
        `APP`
    ],
    "backAndClose": [
        `🏡 Menu`,
        `❎ Close`
    ]
}]

function backAndClose(lan) {
    var raw = getBtn(lan);
    return [{
            "text": raw.backAndClose[0],
            "callback_data": "/menu"
        },
        {
            "text": raw.backAndClose[1],
            "callback_data": "/close"
        }
    ]
}

function mainMenuButton( lan) {
    var raw = getBtn(lan)
    var ret = [
        [{
            "text": raw.mainMenu[0],
            web_app: {
                url: 'https://app.tonmeme.xyz/'
            }
        } ],
        backAndClose(lan)
    ]

    return ret;
}

/**
 * Get the raw data
 */
function getText(lan) {
    return text[0];
}

function getBtn(lan) {
    return btn[0];
}

module.exports = {
    getText,
    getBtn,
    mainMenuButton,
    backAndClose,
}