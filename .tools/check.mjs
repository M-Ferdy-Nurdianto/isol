import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
})

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const messages = []
page.on('console', (msg) => {
  if (msg.type() === 'error' || msg.type() === 'warning') messages.push(`[${msg.type()}] ${msg.text()}`)
})
page.on('pageerror', (err) => messages.push(`[pageerror] ${err.message}`))
page.on('requestfailed', (req) => messages.push(`[requestfailed] ${req.url()} ${req.failure()?.errorText}`))

await page.addInitScript(() => localStorage.setItem('ks-theme', 'light'))
await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 60000 })
await page.waitForTimeout(6000)

const info = await page.evaluate(async () => {
  await document.fonts.ready
  return {
    title: document.title,
    h1: document.querySelector('h1')?.getAttribute('aria-label') || document.querySelector('h1')?.textContent,
    fonts: {
      display: document.fonts.check('900 64px "M PLUS Rounded 1c"'),
      body: document.fonts.check('400 16px "Plus Jakarta Sans"'),
    },
    width: { scroll: document.documentElement.scrollWidth, inner: window.innerWidth },
    bodyText: document.body.innerText.slice(0, 400),
  }
})

console.log(JSON.stringify(info, null, 2))
console.log('MESSAGES:', messages.slice(0, 40))
await page.screenshot({ path: 'D:\\Github\\isol\\screenshots\\debug-hero.png' })
await browser.close()
