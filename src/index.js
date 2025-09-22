/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

export default {
  async fetch(req, env, ctx) {
    //req.url is the full url request like :"https://tunnel.scr-mgis.site/secure"
    const url = new URL(req.url)
    const path = url.pathname //eg:secure/my

    // use the info in header 
    const EMAIL = req.headers.get("cf-access-authenticated-user-email") || "unknown@email.com"
    const COUNTRY = req.headers.get("cf-ipcountry") || "unknow country"
    const TIMESTAMP = new Date().toISOString()

    // visit /secure
    if (path === "/secure" || path === "/secure/") {
      return new Response(`
        <html>
          <body>
            <p>${EMAIL} authenticated at ${TIMESTAMP} from 
              <a href="/secure/${COUNTRY}">${COUNTRY}</a>
            </p>
          </body>
        </html>
      `, {
        headers: {"Content-Type": "text/html"}
      })
    }

    // visit /secure/country
    if (path.startsWith("/secure/") && path !== "/secure/") {
      const parts = path.split("/")
      const code = parts[parts.length - 1].toUpperCase() //get the last part of the url ,eg:MY n go through with Uppercase
      const file = await env.FLAGS_BUCKET.get(code + ".png") //get the flag pic from bucket"flages" in R2

      if (!file) { //file is empty
        return new Response("flag not found :(", {status: 404})
      }else
      return new Response(file.body, { //file exist print the pic in png format
        headers: {"Content-Type": "image/png"}
      })
    }

    return new Response("404 page not here", {status: 404})
  }
}

