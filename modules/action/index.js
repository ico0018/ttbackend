const db = require("../../utils/db")
const rules = require("./actionRules.json")
async function userLogin(udata,uid,invite) {
    await db.newAccount(udata,invite);
    let credit = 0 ;
    rules.credit.signIn.forEach(e => {
        // console.log("🍺 Signin :: ",e ,Number(uid) ,Number(uid) >= e.range[0] && Number(uid)<= e.range[1] )
        if(Number(uid) >= e.range[0] && Number(uid)<= e.range[1])
        {
            credit = Number(e.credit)
            // console.log("🚀 New signin credit : ",credit)
        }
    });
    await db.signInAction(uid,credit,invite)

    return {
        wallet:(await db.getUserWallet(uid))[0]||"",
        credit:(await db.getUserCreditRank(uid))[0]||{},
        history:await db.getUserCreditHistory(uid),
        action:await db.getHistoryAction(uid),
        // invite:await db.getInviteCount(uid),
    }
}

async function userInfo(uid) {
    return {
        wallet:(await db.getUserWallet(uid))[0]||"",
        credit:(await db.getUserCreditRank(uid))[0]||{},
        history:await db.getUserCreditHistory(uid),
        action:await db.getHistoryAction(uid),
        // invite:await db.getInviteCount(uid),
    }
}

async function updateAction(uid,action,status,data) {
    let finalData = data;
    if(action == "mainTelegramChannelJoin")
    {
        finalData = uid;
    }
    await db.changeHistoryAction(uid,action,status,finalData)
    return{
        action:await db.getHistoryAction(uid)
    }
}
async function listAction(uid) {
    return{
        action:await db.getHistoryAction(uid)
    }
}

async function countInvite(uid) {
    return{
        invite:await db.getInviteCount(uid),
    }
}

async function creditList() {
    return await db.getCreditRank()
}
module.exports = {
    userLogin,
    userInfo,
    updateAction,
    listAction,
    countInvite,
    creditList
}