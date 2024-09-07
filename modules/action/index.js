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
    if(action == "mainTelegramChannelJoin" && status == 1 || status == 0 )
    {
        finalData = uid;
        await db.changeHistoryAction(uid,action,status,finalData)
    }else if (action == "mainTelegramChannelJoin"){
        //TODO verfy the record update request .

    }

    if(action == "twitterFollow" && status == 1 || status == 0 )
        {
            finalData = uid;
            await db.changeHistoryAction(uid,action,status,finalData)
        }else if (action == "twitterFollow"){
            //TODO verfy the record update request .
    
        }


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

async function actionActiveList(uid) {
    let ret = [];
    rules.action.active.forEach(e => {
        let metaData = JSON.parse(JSON.stringify(e));
        let credit = 0;
        rules.credit[metaData.action].forEach(e => {
            if(Number(uid) >= e.range[0] && Number(uid)<= e.range[1])
            {
                credit = Number(e.credit)
            }
        });
        metaData.credit = credit;
        ret.push(metaData)
    });
    return ret;
}
module.exports = {
    userLogin,
    userInfo,
    updateAction,
    listAction,
    countInvite,
    creditList,
    actionActiveList
}