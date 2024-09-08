/**
 * This controller is to build a api request system for wallet
 */
const root = process.cwd();
require('dotenv').config();
var querystring = require('querystring');
var express = require('express');
const fs = require("fs");
var app = express();
var bodyParser = require('body-parser');
const modules = require("../../modules/index")
const redis = require("../../utils/redis")
const qr = require('qrcode');
const b58 = require("b58")
const action = require("../../modules/action/index")
const auth = require("./middleware/auth");

app.use(bodyParser.urlencoded({ extended: false }))
app.use(bodyParser.json())

const cors = require('cors');
app.use(cors())

app.listen(9001, async function() {
    console.log('web-server start')
})

async function sendErr(res, err) {
    if (!err) {
        err = "unknow error"
    }
    return await res.status(500).send({
        "code": 500,
        "error": err
    })
}

/**
 * Get
 */

//Ping
app.get('/ping', auth.auth, async function(req, res) {
    res.status(200).send({
        "code": 200,
        "data": res.locals.auth
    })
})

app.post('/auth', async function(req, res) {
    const verfi = tgVerfiy(process.env.TELEGRAM_BOT_TOKEN, req.body.initData)
    // console.log(verfi)
    if (verfi) {
        const rawData = querystring.decode(req.body.initData);
        const userData = JSON.parse(rawData.user)
        const token = await auth.newkey(userData.id)
        // console.log(userData.id)
        res.status(200).send({
            "code": 200,
            "token": token,
            "data": userData
        })
    } else {
        await sendErr(res)
    }
})

app.get('/user/login',auth.auth, async function(req, res) {
        res.status(200).send({
            "code": 200,
            "data": await action.userInfo(Number(res.locals.auth))
        })
})

app.post('/user/login', async function(req, res) {
    // console.log(
    //     req.body.initData,
    //     req.body.invite
    // )
    const verfi = tgVerfiy(process.env.TELEGRAM_BOT_TOKEN,decodeURIComponent(req.body.initData))
    if (verfi) {
        const rawData = decodeURIComponent(req.body.initData);
        
        const initData=querystring.decode(rawData);
        
        
        const userData = JSON.parse( initData?.user)
        const token = await auth.newkey(userData.id)
        // console.log("⚠ The invite Data",req.body.invite,parseInt(req.body.invite,16))
        res.status(200).send({
            "code": 200,
            "token": token,
            "uid":userData.id,
            "data": await action.userLogin(userData,userData.id,parseInt(req.body.invite,16))
        })
    } else {
        await sendErr(res)
    }
})


app.post('/action/update',auth.auth, async function(req, res) {

    console.log("🔥Update the action",Number(res.locals.auth),req.body.action,req.body.status,req.body.data)

    res.status(200).send({
        "code": 200,
        "data": await action.updateAction(Number(res.locals.auth),req.body.action,req.body.status,req.body.data)
    })

    setTimeout(
        async function(){
            console.log("🔥recheck the update request",Number(res.locals.auth),req.body.action,req.body.status,req.body.data)
            await action.updateAction(Number(res.locals.auth),req.body.action,req.body.status+1,req.body.data)
        },30000
    );
})

app.get('/action/list',auth.auth, async function(req, res) {
    res.status(200).send({
        "code": 200,
        "uid":Number(res.locals.auth),
        "data": await action.listAction(Number(res.locals.auth))
    })
})

app.get('/invite/count',auth.auth, async function(req, res) {
    res.status(200).send({
        "code": 200,
        "uid":Number(res.locals.auth),
        "data": await action.countInvite(Number(res.locals.auth))
    })
})

app.get('/credit/list', async function(req, res) {
    res.status(200).send({
        "code": 200,
        "data": await action.creditList()
    })
})

app.get('/action/active', auth.auth,async function(req, res) {
    res.status(200).send({
        "code": 200,
        "data": await action.actionActiveList(res.locals.auth)
    })
})

app.post('/wallet/connect', auth.auth,async function(req, res) {
    res.status(200).send({
        "code": 200,
        "data": await action.walletConnect(res.locals.auth,req.body.address)
    })
})


app.get('/manifest/aso.json', async function(req, res) {
    res.status(200).send(
        {
            "url": "https://t.me/cowscoin_bot",
            "name": "ASO APP",
            "iconUrl": "https://test.tonmeme.xyz/static/media/cow.fc5a8a13df08a811d151d2ce492346ff.svg",
            "termsOfUseUrl": "https://t.me/cowscoin_bot",
            "privacyPolicyUrl": "https://t.me/cowscoin_bot"
        }
    )
})
/**
 *Wallet connection logic
 *
 * 1.Dapp generate a random key (32 length)
 * 
 * 2.Dapp params key into webapp link 
 * 
 * 3.Dapp loop call api interface with random Key for callback/webhook
 * 
 * 4.User open Webapp with generated link
 * 
 * 5.Tonspack server update information of callback address
 */

const crypto = require("crypto");

function tgVerfiy(apiToken, telegramInitData) {
    try
    {
        // console.log(telegramInitData)
        const initData = new URLSearchParams(telegramInitData);
        // console.log(initData)
        initData.sort();
    
        const hash = initData.get("hash");
        initData.delete("hash");
    
        const dataToCheck = [...initData.entries()].map(([key, value]) => key + "=" + value).join("\n");
    
        const secretKey = crypto.createHmac("sha256", "WebAppData").update(apiToken).digest();
    
        const _hash = crypto.createHmac("sha256", secretKey).update(dataToCheck).digest("hex");
    
        return hash === _hash;
    }catch(e)
    {
        console.log(e)
        return false;
    }
}

//INIT
async function init() {
    await redis.init()
}

module.exports = {
    init
}