// Use fresh, disposable local instances with English UI and default settings.
// Create a Transmute user "study" and ConvertX user "test@example.org" first.
// Set STUDY_PASSWORD to their shared throwaway password. Use synthetic or public files.
const { chromium } = require('playwright')
const fs = require('node:fs')
const { createHash } = require('node:crypto')
const apps = ['Transmute-Low', 'ConvertX', 'VERT', 'Transmute-Medium']
const ports = [14568, 14569, 14570, 14568]
const jobs = [['mkv.mkv', 'mp4']]

async function run(context, index, file, target, round) {
  const page = await context.newPage()
  const button = name => page.getByRole('button', { name, exact: true })
  const isTM = index === 0 || index === 3
  page.setDefaultTimeout(30000)
  await page.goto('http://127.0.0.1:' + ports[index] + '/')
  if (round === 0 && file === jobs[0][0] && index !== 2) {
    if (isTM) await page.getByPlaceholder('operator', { exact: true }).fill('study')
    else await page.locator('input[name=email]').fill('test@example.org')
    await page.locator('input[type=password]').fill(process.env.STUDY_PASSWORD)
    await page.locator('form [type=submit]').first().click()
  }
  await page.locator('input[type=file]').first().waitFor({state:'attached'})
  await page.waitForTimeout(500)
  await page.locator('input[type=file]').first().setInputFiles(file)
  let convert, output
  if (isTM) {
    await page.locator('tbody tr td:nth-child(2) button').first().click()
    await button(target).first().click()
    await button('medium').first().waitFor()
    if (index === 0) {
      await button('medium').first().click()
      await page.getByRole('button', { name: /^low/i }).first().click()
      await button('low').first().waitFor()
    }
    convert = page.getByRole('button', {name:/^Convert 1 File/})
    output = 'tbody button[title="Download"]'
  } else if (index === 1) {
    await page.waitForTimeout(800)
    await page.getByRole('searchbox').click()
    await page.getByRole('searchbox').fill(target)
    const engine = 'ffmpeg'
    await page.locator('button[data-value="' + target + ',' + engine + '"]').click()
    convert = page.locator('form[action="/convert"] [type=submit]:enabled')
    output = 'tbody a[download]'
  } else {
    await button('N/A').click()
    await button('.' + target).first().click()
    await button('.' + target).last().waitFor()
    convert = button('Convert all')
    output = 'button:enabled:has(svg.lucide-download)'
  }
  await convert.waitFor()
  await page.waitForTimeout(1000)
  const trigger = await convert.elementHandle()
  if (!await trigger.isEnabled() || await page.locator(output).count()) throw Error('Unexpected initial state')
  const start = performance.now()
  await trigger.evaluate(el => el.click())
  if (index === 1) await page.waitForURL('**/results/**', {waitUntil:'commit'})
  await page.waitForFunction(selector => !!document.querySelector(selector), output, {timeout:90000})
  const elapsed = performance.now() - start
  const download = page.waitForEvent('download')
  await page.locator(output).first().evaluate(el => el.click())
  const result = await download
  const bytes = fs.readFileSync(await result.path())
  const hash = createHash('sha256').update(bytes).digest('hex')
  const path = [apps[index], file, round, target].join('.')
  fs.writeFileSync('outputs/' + path, bytes)
  console.log([apps[index], file, target, round, elapsed.toFixed(2), bytes.length, hash].join(','))
  await page.close()
}

async function main() {
  if (!process.env.STUDY_PASSWORD) throw Error('Set STUDY_PASSWORD for the local test accounts')
  fs.mkdirSync('outputs')
  const browser = await chromium.launch({channel:'chrome'})
  try {
    const contexts = await Promise.all(apps.map(() => browser.newContext({locale:'en-US'})))
    console.log('app,input,output,round,ms,bytes,sha256')
    for (let round = 0; round <= 4; round++) {
      for (const [file, target] of jobs) {
        for (let i = 0; i < apps.length; i++) {
          const index = (i + round) % apps.length
          await run(contexts[index], index, file, target, round)
        }
      }
    }
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
