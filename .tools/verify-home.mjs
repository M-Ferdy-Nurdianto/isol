import { chromium } from 'playwright-core'
import fs from 'node:fs'

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const OUT = 'D:\\Github\\isol\\screenshots'
fs.mkdirSync(OUT, { recursive: true })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function newPage(browser, width, height, theme) {
  const page = await browser.newPage({ viewport: { width, height } })
  page._messages = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') page._messages.push(`[console.error] ${msg.text()}`)
  })
  page.on('pageerror', (err) => page._messages.push(`[pageerror] ${err.message}`))
  page.on('requestfailed', (req) => {
    const ignored = /turnstile|cloudflareinsights|fonts\.gstatic/.test(req.url())
    if (!ignored) page._messages.push(`[requestfailed] ${req.url()} ${req.failure()?.errorText}`)
  })
  await page.addInitScript((t) => localStorage.setItem('ks-theme', t), theme)
  return page
}

async function audit(page) {
  return page.evaluate(async () => {
    await document.fonts.ready
    const sections = Array.from(document.querySelectorAll('main > section')).map((s) => ({
      id: s.id || s.getAttribute('aria-label') || '(none)',
      top: Math.round(s.getBoundingClientRect().top + window.scrollY),
      height: Math.round(s.getBoundingClientRect().height),
    }))
    return {
      title: document.title,
      h1: document.querySelector('h1')?.getAttribute('aria-label') || document.querySelector('h1')?.textContent?.slice(0, 40),
      fonts: {
        display: document.fonts.check('900 64px "M PLUS Rounded 1c"'),
        body: document.fonts.check('400 16px "Plus Jakarta Sans"'),
      },
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      lenis: Boolean(window.__lenis),
      canvasCount: document.querySelectorAll('canvas').length,
      threeCanvas: Boolean(document.querySelector('#tiga-rasa canvas')),
      sections,
      navPill: Boolean(document.querySelector('header nav.rounded-full')),
    }
  })
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true })
const report = {}

// ---------- Desktop ----------
const desktop = await newPage(browser, 1440, 900, 'light')
await desktop.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 90000 })
await sleep(6500)
report.desktop1440 = await audit(desktop)
await desktop.screenshot({ path: `${OUT}\\home-desktop-hero.png` })

await desktop.evaluate(() => document.getElementById('jadwal')?.scrollIntoView())
await sleep(1600)
await desktop.screenshot({ path: `${OUT}\\home-desktop-jadwal.png` })

await desktop.evaluate(() => {
  const el = document.getElementById('tiga-rasa')
  if (!el) return
  window.__lenis?.scrollTo(el.offsetTop + el.offsetHeight * 0.55, { immediate: true })
    ?? window.scrollTo(0, el.offsetTop + el.offsetHeight * 0.55)
})
await sleep(2600)
report.desktopFlavors = await desktop.evaluate(() => ({
  canvasCount: document.querySelectorAll('canvas').length,
  threeCanvas: Boolean(document.querySelector('#tiga-rasa canvas')),
  flavorAsideBg: getComputedStyle(document.querySelector('#tiga-rasa aside')).backgroundColor,
}))
await desktop.screenshot({ path: `${OUT}\\home-desktop-tigarasa.png` })

await desktop.evaluate(() => document.getElementById('musik')?.scrollIntoView({ block: 'start' }))
await sleep(1500)
await desktop.screenshot({ path: `${OUT}\\home-desktop-musik.png` })

await desktop.evaluate(() => window.__lenis ? window.__lenis.scrollTo('max') : window.scrollTo(0, document.body.scrollHeight))
await sleep(2200)
await desktop.screenshot({ path: `${OUT}\\home-desktop-footer.png` })
report.desktop1440.console = desktop._messages

// Desktop narrow
const desktopNarrow = await newPage(browser, 1280, 800, 'light')
await desktopNarrow.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 90000 })
await sleep(5500)
report.desktop1280 = await audit(desktopNarrow)
report.desktop1280.console = desktopNarrow._messages
await desktopNarrow.close()

// Tablet width 768 (mobile layout per usePlatformLayout)
const tablet = await newPage(browser, 768, 1024, 'light')
await tablet.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 90000 })
await sleep(5500)
report.width768 = await audit(tablet)
report.width768.console = tablet._messages
await tablet.screenshot({ path: `${OUT}\\home-768-hero.png` })
await tablet.close()

// ---------- Mobile ----------
const mobile = await newPage(browser, 390, 844, 'light')
await mobile.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 90000 })
await sleep(6500)
report.mobile390 = await audit(mobile)
await mobile.screenshot({ path: `${OUT}\\home-mobile-hero.png` })

await mobile.evaluate(() => document.getElementById('tiga-rasa')?.scrollIntoView())
await sleep(1800)
await mobile.screenshot({ path: `${OUT}\\home-mobile-tigarasa-1.png` })
const rail = await mobile.$('#tiga-rasa [data-lenis-prevent]')
if (rail) {
  await rail.evaluate((node) => node.scrollTo({ left: node.clientWidth, behavior: 'instant' }))
  await sleep(900)
}
await mobile.screenshot({ path: `${OUT}\\home-mobile-tigarasa-2.png` })

await mobile.evaluate(() => document.getElementById('shop')?.scrollIntoView())
await sleep(1500)
await mobile.screenshot({ path: `${OUT}\\home-mobile-shop.png` })
report.mobile390.console = mobile._messages

// Mobile small
const small = await newPage(browser, 360, 780, 'light')
await small.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 90000 })
await sleep(5500)
report.mobile360 = await audit(small)
report.mobile360.console = small._messages
await small.close()

// Dark mode spot check on desktop hero
const dark = await newPage(browser, 1440, 900, 'dark')
await dark.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 90000 })
await sleep(5500)
report.dark1440 = await audit(dark)
report.dark1440.console = dark._messages
await dark.screenshot({ path: `${OUT}\\home-desktop-hero-dark.png` })
await dark.close()

await desktop.close()
await mobile.close()
await browser.close()

fs.writeFileSync(`${OUT}\\home-verify-report.json`, JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
