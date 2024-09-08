const db = require("../../utils/db")
const rules = require("./actionRules.json")
const tonweb = require("tonweb")

const bot = require("../../controller/telegram/index")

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

    let baseInfo =await  db.getUserBaseInfo(uid)
    if(baseInfo.length>0)
    {
        baseInfo = baseInfo[0]
    }else{
        return false
    }
    const creditRank = (await db.getUserCreditRank(uid))
    
    let wallet = false;
    try{
        if(baseInfo.wallet && baseInfo.wallet.length>0 &&baseInfo.wallet[0].wallet)
            {
                wallet = (new tonweb.utils.Address(baseInfo.wallet[0].wallet)).toString(
                    {
                        isUserFriendly:true, isUrlSafe: true, isBounceable: false, isTestOnly: false
                    }
                )
            
            }
    }catch(e)
    {
        console.error(baseInfo.wallet[0],e)
    }


    return {
        wallet:wallet,
        credit:creditRank[0]?creditRank[0]:{},
        history:baseInfo.history,
        action:baseInfo.action,
    }
}

async function userInfo(uid) {
    let baseInfo =await  db.getUserBaseInfo(uid)
    if(baseInfo.length>0)
    {
        baseInfo = baseInfo[0]
    }else{
        return false
    }
    const creditRank = (await db.getUserCreditRank(uid))
    
    let wallet = false;
    if(baseInfo.wallet && baseInfo.wallet.length>0 &&baseInfo.wallet[0].wallet)
    {
        wallet = (new tonweb.utils.Address(baseInfo.wallet[0].wallet)).toString(
            {
                isUserFriendly:true, isUrlSafe: true, isBounceable: false, isTestOnly: false
            }
        )
    
    }

    return {
        wallet:wallet,
        credit:creditRank[0]?creditRank[0]:{},
        history:baseInfo.history,
        action:baseInfo.action,
    }
}

async function updateAction(uid,action,status,data) {
    let finalData = data;
    if(action == "mainTelegramChannelJoin" && status == 1 || status == 0 )
    {
        finalData = uid;
        await db.changeHistoryAction(uid,action,status,finalData)
    }else if (action == "mainTelegramChannelJoin" && status == 2){
        //TODO verfy the record update request .
        let checker = bot.getBot();
        const checkRet = await checker.getChatMember(-1002207458276,uid);
        // console.log("🔥checkRet",checkRet,checkRet && (checkRet?.status == "member" || checkRet?.status == "administrator") && checkRet?.user && checkRet.user?.id == Number(uid))
        if(checkRet && (checkRet?.status == "member" || checkRet?.status == "administrator") && checkRet?.user && checkRet.user?.id == Number(uid) ){
            finalData = uid;
            await db.changeHistoryAction(uid,action,2,finalData)
        }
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

async function walletConnect(uid,address) {
    console.log("🚀walletConnect",uid,address)
    return await db.updateUserWallet(uid,address)
}
module.exports = {
    userLogin,
    userInfo,
    updateAction,
    listAction,
    countInvite,
    creditList,
    actionActiveList,
    walletConnect
}