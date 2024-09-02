
const telegram = require("./controller/telegram/index");
const webview = require("./controller/web/index");

async function init()
{
  try{
    await telegram.init()
    await webview.init()
  }catch(e)
  {
    console.error(e)
  }

}

init()