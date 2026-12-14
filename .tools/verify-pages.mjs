import { chromium } from 'playwright-core'
import fs from 'node:fs'

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const OUT = 'D:\\Github\\isol\\screenshots'
fs.mkdirSync(OUT, { recursive: true })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function newPage(browser, width, height, theme = 'light') {
  const page = await browser.newPage({ viewport: { width, height } })
  const errors = []
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()) })
  page.on('pageerror', (err) => errors.push(err.message))
  await page.addInitScript((t) => localStorage.setItem('ks-theme', t), theme)
  return { page, errors }
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true })
const report = {}

// ---- Music desktop ----
{
  const { page, errors } = await newPage(browser, 1440, 900)
  await page.goto('http://localhost:3000/music', { waitUntil: 'domcontentloaded', timeout: 60000 })
  await sleep(5000)
  await page.screenshot({ path: `${OUT}\\page-music-desktop.png` })
  report.music_desktop = {
    overflow: await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    errors,
    hasNewFooter: await page.evaluate(() => Boolean(document.querySelector('footer .ks-shell'))),
    h1: await page.evaluate(() => document.querySelector('h1')?.textContent?.slice(0, 60)),
  }
  await page.close()
}

// ---- Music mobile ----
{
  const { page, errors } = await newPage(browser, 390, 844)
  await page.goto('http://localhost:3000/music', { waitUntil: 'domcontentloaded', timeout: 60000 })
  await sleep(5000)
  await page.screenshot({ path: `${OUT}\\page-music-mobile.png` })
  report.music_mobile = {
    overflow: await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    errors,
  }
  await page.close()
}

// ---- About desktop ----
{
  const { page, errors } = await newPage(browser, 1440, 900)
  await page.goto('http://localhost:3000/about', { waitUntil: 'domcontentloaded', timeout: 60000 })
  await sleep(5500)
  await page.screenshot({ path: `${OUT}\\page-about-desktop.png` })
  report.about_desktop = {
    overflow: await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    errors,
    hasNewFooter: await page.evaluate(() => Boolean(document.querySelector('footer .ks-shell'))),
  }
  await page.close()
}

// ---- Shop desktop ----
{
  const { page, errors } = await newPage(browser, 1440, 900)
  await page.goto('http://localhost:3000/shop', { waitUntil: 'domcontentloaded', timeout: 60000 })
  await sleep(5500)
  await page.screenshot({ path: `${OUT}\\page-shop-desktop.png` })
  report.shop_desktop = {
    overflow: await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    errors,
    hasNewFooter: await page.evaluate(() => Boolean(document.querySelector('footer .ks-shell'))),
  }
  await page.close()
}

// ---- Shop mobile ----
{
  const { page, errors } = await newPage(browser, 390, 844)
  await page.goto('http://localhost:3000/shop', { waitUntil: 'domcontentloaded', timeout: 60000 })
  await sleep(5500)
  await page.screenshot({ path: `${OUT}\\page-shop-mobile.png` })
  report.shop_mobile = {
    overflow: await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    errors,
  }
  await page.close()
}

await browser.close()
console.log(JSON.stringify(report, null, 2))
