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
const sUserInviteRecord = 'user_invite_record'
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

const userInvite = {
    uid:0,// the one who sign in
    inviter:0, //Who invite him
    inviteLevel:0,//Level . 0 -> 2 . Bigger means more far.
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



async function signInAction(uid,credit,invite) {
    console.log("🚀 db.signInAction(uid,credit,invite) ",uid,credit,invite)
    const pool =  await MongoClient.connect(process.env.SQL_HOST)
    var seed = pool.db(mainDB);
    const seedFind = await seed.collection(sUserCreditAction).find({
        uid: uid,
        action: "signin"
    }).project({}).toArray();
    if(seedFind && seedFind.length>0)
    {
        console.log("⚠ NOT Do signin action")
        return false;
    }else{
        console.log("⚠ Do signin action")
        await seed.collection(sUserCreditAction).insertOne({
            uid : uid ,
            action : "signin" , // actions : signin | mission_0 | mission_1 | invite 
            credit : credit, //each credit size
        });
        console.log("⚠ Check invite")
        let inviteRecord = [];
        let inviteID = invite
        for(var i = 0 ; i < 3 ; i ++)
        {
            if(i != 0)
            {
                let tmp = await seed.collection(sUser).find({
                    id:inviteID
                }).project({}).toArray();
                if(tmp.length>0 && tmp[0].invite!="" &&Number(inviteID)!=Number(uid) &&Number(tmp[0].invite)!=Number(uid)  &&Number(tmp[0].invite)!=Number(inviteID))
                {
                    inviteID = tmp[0].invite
                    inviteRecord.push(
                        {
                            uid:uid,
                            inviter:inviteID, 
                            inviteLevel:i,
                        }
                    )
                }else{
                    break;
                }
            }else{
                if(Number(inviteID)!=Number(uid))
                {
                    inviteRecord.push(
                        {
                            uid:uid,
                            inviter:inviteID, 
                            inviteLevel:0,
                        }
                    )
                }
            }
        }
        if(inviteRecord.length > 0 )
        {
            await seed.collection(sUserInviteRecord).insertMany(inviteRecord);
        }
        console.log(
            "🔥inviteRecord",inviteRecord
        )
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
            status:1,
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


async function getInviteCount(uid) {
    const pool = await MongoClient.connect(process.env.SQL_HOST)
    var db = pool.db(mainDB);
    var ret = await db.collection(sUserInviteRecord).countDocuments({
        inviter: uid
    });
    await pool.close();
    return ret;
}

async function getCreditRank() {
    const pool = await MongoClient.connect(process.env.SQL_HOST)
    var db = pool.db(mainDB);

    var agg = [
        
        {
            $sort: { credit:-1 },           
        },
        {
            $limit: 100
        },
        {
            $lookup:
              {
                from: sUser,
                localField: "uid",
                foreignField: "id",
                as:"info"
              }
         },
         {
            $replaceRoot: { newRoot: { $mergeObjects: [ { $arrayElemAt: [ "$info", 0 ] }, "$$ROOT" ] } }
         },
        {
            $project: {
                _id:"0",
                first_name: '$first_name',
                last_name:"$last_name",
                username:"$username",
                credit:"$credit"
            },
        }
    ]
    var ret = await db.collection(sUserCredit).aggregate(agg).toArray();
    await pool.close();
    return ret;
}

async function getUserCreditRank(uid) {
    const pool = await MongoClient.connect(process.env.SQL_HOST)
    var db = pool.db(mainDB);

    var agg = [
        {
            $sort:{
                'credit':-1
            }
        },
        {
            "$group": {
                "_id": null,
                "tableA": {
                        "$push": "$$ROOT"
                }
            }
        },
        {
            $unwind:{
                path:'$tableA',
                includeArrayIndex:'arrayIndex'
            }
        },{
            $project:{
                '_id':0,
                'uid':'$tableA.uid',
                'credit':'$tableA.credit',
                'arrayIndex':{
                    $add:['$arrayIndex',1]
                }
            }
        },
        {
            $match:{
                'uid':uid
            }
        },
        {
            $lookup:
              {
                from: sUser,
                localField: "uid",
                foreignField: "id",
                as:"info"
              }
         },
         {
            $replaceRoot: { newRoot: { $mergeObjects: [ { $arrayElemAt: [ "$info", 0 ] }, "$$ROOT" ] } }
         },
        {
            $project: {
                _id:"0",
                first_name: '$first_name',
                last_name:"$last_name",
                username:"$username",
                credit:"$credit",
                index:"$arrayIndex"
            },
        }
        ]
    var ret = await db.collection(sUserCredit).aggregate(agg).toArray();
    await pool.close();
    return ret;
}


async function updateUserWallet(uid,wallet) {
    const pool =  await MongoClient.connect(process.env.SQL_HOST)
    var seed = pool.db(mainDB);
    const seedFind = await seed.collection(sUserWallet).find({
        uid: uid,
    }).project({}).toArray();
    if(seedFind && seedFind.length>0)
    {
        await seed.collection(sUserWallet).updateMany(
            {
                _id:seedFind[0]._id
            },
            {
                "$set": {
                    wallet:wallet
                }
            }
        );
    }else{
        await seed.collection(sUserWallet).insertOne({
            uid : uid ,
            wallet : "wallet"
        });
    }
    await pool.close()
}

async function getUserBaseInfo(uid) {
    const pool = await MongoClient.connect(process.env.SQL_HOST)
    var db = pool.db(mainDB);

    var agg = [
        
        {
           $match:{
            id:uid
           }
        },
        {
            $project: {
                id: '$id',
                first_name: '$first_name',
                last_name:'$last_name',
                username:'$username',
                language_code: '$language_code',
                allows_write_to_pm: '$allows_write_to_pm',
                invite:'$invite',
                uid: { $toString: '$id'}
            }
        },
        {
            $lookup:
              {
                from: sUserWallet,
                localField: "uid",
                foreignField: "uid",
                as:"wallet"
              }
         },
         {
            $lookup:
              {
                from: sUserHistoryAction,
                localField: "id",
                foreignField: "uid",
                as:"action"
              }
         },
         {
            $lookup:
              {
                from: sUserCreditAction,
                localField: "id",
                foreignField: "uid",
                as:"history"
              }
         },
        {
            $project: {
                _id:0,
                wallet:{
                    _id:0
                },
                action:{
                    _id:0
                },
                history:{
                    _id:0
                },
            },
        }
    ]
    var ret = await db.collection(sUser).aggregate(agg).toArray();
    await pool.close();
    return ret;
}

async function mockTest(table,data) {
    const pool = await MongoClient.connect(process.env.SQL_HOST)
    var db = pool.db(mainDB);
    var ret = await db.collection(table).insertMany(data);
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
    getHistoryAction,
    getInviteCount,
    getCreditRank,
    getUserCreditRank,
    updateUserWallet,

    getUserBaseInfo,

    mockTest
}