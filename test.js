const db = require("./utils/db")

async function  test() {
    // const ret = await db.getUserWallet(1875837749)
    // console.log(ret)

    // const ret = await db.getInviteCount(5112659712)
    // console.log(ret)

    // const ret = await db.getCreditRank()
    // console.log(ret)

    const ret = await db.getUserBaseInfo(1875837749)
    console.log(ret[0].action)
}
test()