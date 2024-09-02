const db = require("../../utils/db")

async function userLogin(udata,uid,invite) {
    await db.newAccount(udata,invite);
    await db.signInAction(uid)

    return {
        wallet:(await db.getUserWallet(uid))[0]||"",
        credit:(await db.getUserCredit(uid))[0]||{},
        history:await db.getUserCreditHistory(uid),
    }
}

async function userInfo(uid) {
    return {
        wallet:(await db.getUserWallet(uid))[0]||"",
        credit:(await db.getUserCredit(uid))[0]||{},
        history:await db.getUserCreditHistory(uid),
    }
}
module.exports = {
    userLogin,
    userInfo
}