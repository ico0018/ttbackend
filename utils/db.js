var MongoClient = require('mongodb').MongoClient;
require('dotenv').config()
    //DB name
const mainDB = "cows"

//Sheet name
const sUser = "users";
const sUserWallet = "user_wallet";
const sUserCredit = 'user_credit'
const sUserCreditAction = 'user_credit_action'
const sUserHistoryAction = 'user_history_action'
//DB struct
const userStruct = {
    id: 0,
    is_bot: false,
    first_name: '',
    last_name: '',
    username: '',
    language_code: '',
    createTime: 0,
    invite:""//Invitor UID
}

const userWalletStruct = {
    uid: 0, //uid
    type: 0, // Type of wallet : 0 TONWalletBot | 1 Phantom | 2 Metamask
    pk: "", // Address of user
    data: {}, // Details connection data 
    createTime: 0,
}

const userCreditStruct = {
    uid : 0 , //uid
    credit : 0 , //Current credit
    withdraws : 0 //Already withdraws credit
}

const userCreditAction = {
    uid : 0 ,
    action : 0 , // actions : signin | mission_0 | mission_1 | invite 
    credit : 0, //each credit size
}

function unique(arr) {
    var obj = {};
    return arr.filter(function(item, index, arr) {
        return obj.hasOwnProperty(typeof item + item) ? false : (obj[typeof item + item] = true)
    })
}

/**
 * User sytstem 
 */

async function newAccount(data,invite) {
    if ((await getAccountById(data.id)).length > 0) {
        return false;
    }
    data['invite'] = invite || 0;
    const pool = await MongoClient.connect(process.env.SQL_HOST)
    var db = pool.db(mainDB);
    var ret = await db.collection(sUser).insertOne(data);
    await pool.close();
    return ret;
}
async function getAccountById(uid) {
    const pool = await MongoClient.connect(process.env.SQL_HOST)
    var db = pool.db(mainDB);
    var ret = await db.collection(sUser).find({
        id: uid
    }).project({}).toArray();
    await pool.close();
    return ret;
}

/**
 * Action & credit
 */
async function creditChange(uid,creditChange,withdrawsChange) {
    const pool =  await MongoClient.connect(process.env.SQL_HOST)
    var seed = pool.db(mainDB);
    const seedFind = await seed.collection(sUserCredit).find({
        uid: uid
    }).project({}).toArray();
    if(seedFind && seedFind.length>0)
    {
        await seed.collection(sUserCredit).updateMany(
            {
                _id:seedFind[0]._id
            },
            {
                "$set": {
                    credit:seedFind[0].credit+(creditChange||0),
                    withdraws:seedFind[0].withdraws+(withdrawsChange||0)
                }
            }
        );
    }else{
        await seed.collection(sUserCredit).insertOne({
            uid : uid ,
            credit : (creditChange||0),
            withdraws : (withdrawsChange||0)
        });
    }
    await pool.close();
}

async function getUserCredit(uid) {
    const pool = await MongoClient.connect(process.env.SQL_HOST)
    var db = pool.db(mainDB);
    var ret = await db.collection(sUserCredit).find({
        uid: uid
    }).project({}).toArray();
    await pool.close();
    return ret;
}



async function signInAction(uid,credit) {
    const pool =  await MongoClient.connect(process.env.SQL_HOST)
    var seed = pool.db(mainDB);
    const seedFind = await seed.collection(sUserCreditAction).find({
        uid: uid,
        action: "signin"
    }).project({}).toArray();
    if(seedFind && seedFind.length>0)
    {
        return false;
    }else{
        await seed.collection(sUserCreditAction).insertOne({
            uid : uid ,
            action : "signin" , // actions : signin | mission_0 | mission_1 | invite 
            credit : credit, //each credit size
        });

        await creditChange(uid,credit,0)
    }

}


async function getUserCreditHistory(uid) {
    const pool = await MongoClient.connect(process.env.SQL_HOST)
    var db = pool.db(mainDB);
    var ret = await db.collection(sUserCreditAction).find({
        uid: uid
    }).project({}).toArray();
    await pool.close();
    return ret;
}

async function getUserWallet(uid) {
    const pool = await MongoClient.connect(process.env.SQL_HOST)
    var db = pool.db(mainDB);
    var ret = await db.collection(sUserWallet).find({
        uid: uid
    }).project({}).toArray();
    await pool.close();
    return ret;
}

async function changeHistoryAction(uid,action,status,data) {
    const pool =  await MongoClient.connect(process.env.SQL_HOST)
    var seed = pool.db(mainDB);
    const seedFind = await seed.collection(sUserHistoryAction).find({
        uid: uid,
        action: action
    }).project({}).toArray();
    if(seedFind && seedFind.length>0)
    {
        await seed.collection(sUserHistoryAction).updateMany(
            {
                _id:seedFind[0]._id
            },
            {
                "$set": {
                    status:status
                }
            }
        );
    }else{
        await seed.collection(sUserHistoryAction).insertOne({
            uid : uid ,
            action : action , // actions : signin | mission_0 | mission_1 | invite 
            status:0,
            data:""
        });
    }
    await pool.close()
}

async function getHistoryAction(uid) {
    const pool = await MongoClient.connect(process.env.SQL_HOST)
    var db = pool.db(mainDB);
    var ret = await db.collection(sUserHistoryAction).find({
        uid: uid
    }).project({}).toArray();
    await pool.close();
    return ret;
}




module.exports = {
    newAccount,
    getAccountById,
    unique,
    creditChange,
    signInAction,
    getUserCredit,
    getUserWallet,
    getUserCreditHistory,
    
    changeHistoryAction,
    getHistoryAction
}