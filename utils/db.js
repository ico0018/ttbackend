var MongoClient = require('mongodb').MongoClient;
require('dotenv').config()
    //DB name
const mainDB = "tonspay"

//Sheet name
const sUser = "users";
//DB struct
const userStruct = {
    id: 0,
    is_bot: false,
    first_name: '',
    last_name: '',
    username: '',
    language_code: '',
    createTime: 0,
}

const userWalletStruct = {
    uid: 0, //uid
    type: 0, // Type of wallet : 0 TONWalletBot | 1 Phantom | 2 Metamask
    pk: "", // Address of user
    data: {}, // Details connection data 
    createTime: 0,
}

const paymentResultStruct = {
    "paymentDetails": {
        "from":"",//The address of payer
        "amount":0,//How much this transaction paid on chain .
        "hash" : "",//The transaction hash of this payment . 
    }, //Token payment hash
    "routerFeeDetails":{
        "from":"",//The address of payer . 
        "amount":"",//How much being charged by payment router .
        "hash" : "" , //The sub transaction of router fee .
        "isPrepaid":true, //If this transaction being prepaird by merchant by Token . 
    },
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

async function newAccount(data) {
    if ((await getAccountById(data.id)).length > 0) {
        return false;
    }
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

module.exports = {
    newAccount,
    getAccountById,
    unique,
}