import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
})

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const messages = []
page.on('console', (msg) => messages.push(`[${msg.type()}] ${msg.text()}`))
page.on('pageerror', (err) => messages.push(`[pageerror] ${err.message}\n${err.stack?.slice(0, 800)}`))
page.on('requestfailed', (req) => messages.push(`[requestfailed] ${req.url()} ${req.failure()?.errorText}`))
page.on('response', (res) => {
  if (res.status() >= 400) messages.push(`[http ${res.status()}] ${res.url()}`)
})

await page.addInitScript(() => localStorage.setItem('ks-theme', 'light'))
await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 60000 })
await page.waitForTimeout(5000)

const info = await page.evaluate(() => ({
  title: document.title,
  root: document.getElementById('root')?.innerHTML?.slice(0, 1200),
  body: document.body.innerHTML.slice(0, 1200),
  scripts: Array.from(document.scripts).map((s) => s.src).slice(0, 10),
  classes: document.documentElement.className,
  ready: document.readyState,
}))

console.log(JSON.stringify(info, null, 2))
console.log('MESSAGES:', messages.slice(0, 60))
await browser.close()
