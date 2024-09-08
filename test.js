const db = require("./utils/db")

const mock = require("../mock/mock.json")

const sUser = "users";
const sUserWallet = "user_wallet";
const sUserCredit = 'user_credit'
const sUserCreditAction = 'user_credit_action'
const sUserHistoryAction = 'user_history_action'
const sUserInviteRecord = 'user_invite_record'

async function  test() {
    // const ret = await db.getHistoryAction(1875837749)
    // console.log(ret)

    // const ret = await db.getInviteCount(5112659712)
    // console.log(ret)

    // const ret = await db.getCreditRank()
    // console.log(ret)

    const ret = await db.getUserBaseInfo(6858986445)
    console.log(JSON.stringify(
        ret
    ))

    // const ret = await db.getUserWallet("1875837749")
    // console.log(ret)


    // let mocks = JSON.parse(mock)
    // console.log(mock)
    // await db.mockTest(sUser,mock.users)
    // await db.mockTest(sUserCredit,mock.credits)
}
test()