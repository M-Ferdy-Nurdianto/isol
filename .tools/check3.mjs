import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
})

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.addInitScript(() => localStorage.setItem('ks-theme', 'light'))
await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 60000 })
await page.waitForTimeout(4000)

const info = await page.evaluate(() => {
  const root = document.getElementById('root')
  const header = document.querySelector('header')
  const hero = document.querySelector('main section')
  const style = (el) => el ? {
    display: getComputedStyle(el).display,
    visibility: getComputedStyle(el).visibility,
    opacity: getComputedStyle(el).opacity,
    height: getComputedStyle(el).height,
    background: getComputedStyle(el).backgroundColor,
    rect: el.getBoundingClientRect().toJSON(),
    color: getComputedStyle(el).color,
  } : null
  const at = document.elementFromPoint(720, 450)
  return {
    innerTextLen: document.body.innerText.length,
    body: style(document.body),
    root: style(root),
    header: style(header),
    hero: style(hero),
    atPoint: at ? `${at.tagName}.${at.className}` : null,
    atPointHTML: at?.outerHTML?.slice(0, 300),
    scrollHeight: document.documentElement.scrollHeight,
    bodyScrollHeight: document.body.scrollHeight,
    mainCount: document.querySelectorAll('main').length,
    sectionTexts: Array.from(document.querySelectorAll('main section')).slice(0, 4).map((s) => s.className + ' | ' + s.innerText.slice(0, 80)),
  }
})

console.log(JSON.stringify(info, null, 2))
await browser.close()
