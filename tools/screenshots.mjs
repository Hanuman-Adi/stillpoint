import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { access, mkdir, readdir, unlink } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const screenshotsDir = resolve(root, 'docs', 'screenshots')
const baseUrl = process.env.STILLPOINT_URL || 'http://127.0.0.1:5173'
const apiUrl = process.env.STILLPOINT_API_URL || 'http://127.0.0.1:5000'
const children = []
const savedPages = []
const skippedPages = []
const pageErrors = []

const staticPages = [
  { name: 'home', route: '/home' },
  { name: 'share', route: '/share' },
  { name: 'breathing', route: '/breathing' },
  { name: 'dashboard', route: '/dashboard' },
]

const gamePages = [
  { name: 'red-disk', route: '/games/red-disk' },
  { name: 'reverse-arrow', route: '/games/reverse-arrow' },
  { name: 'calm-math', route: '/games/calm-math' },
  { name: 'steady-diya', route: '/games/steady-diya' },
  { name: 'mirror-path', route: '/games/pattern-recall' },
  { name: 'market-bag', route: '/games/market-bag' },
  { name: 'colour-focus', route: '/games/colour-focus' },
  { name: 'tower-streams', route: '/games/tower-streams' },
]

async function responds(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(1500) })
    return response.ok
  } catch {
    return false
  }
}

function startService(label, args, cwd) {
  const child = spawn(process.execPath, args, {
    cwd,
    stdio: ['ignore', 'ignore', 'pipe'],
    windowsHide: true,
  })
  child.stderr.setEncoding('utf8')
  child.stderrTail = ''
  child.stderr.on('data', (chunk) => {
    child.stderrTail = `${child.stderrTail}${chunk}`.slice(-3000)
  })
  children.push({ label, child })
  return child
}

async function waitForService(url, child, label) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await responds(url)) return
    if (child.exitCode !== null) {
      throw new Error(`${label} exited before becoming ready:\n${child.stderrTail}`)
    }
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 500))
  }
  throw new Error(`${label} did not become ready at ${url}:\n${child.stderrTail}`)
}

async function ensureServices() {
  if (!(await responds(`${apiUrl}/api/health`))) {
    const child = startService('API server', ['index.js'], resolve(root, 'server'))
    await waitForService(`${apiUrl}/api/health`, child, 'API server')
  }

  if (!(await responds(baseUrl))) {
    const viteEntry = resolve(root, 'client', 'node_modules', 'vite', 'bin', 'vite.js')
    const child = startService(
      'Vite client',
      [viteEntry, '--host', '127.0.0.1', '--port', new URL(baseUrl).port || '5173', '--strictPort'],
      resolve(root, 'client'),
    )
    await waitForService(baseUrl, child, 'Vite client')
  }
}

async function findEdge() {
  const candidates = [
    process.env.EDGE_PATH,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean)

  for (const candidate of candidates) {
    try {
      await access(candidate)
      return candidate
    } catch {
      continue
    }
  }

  throw new Error('Microsoft Edge was not found. Set EDGE_PATH to its executable.')
}

async function registerDemoUser(page) {
  const username = `stillpoint-demo-${Date.now()}`
  const password = randomBytes(24).toString('base64url')

  await page.goto(`${baseUrl}/register`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[autocomplete="name"]').fill('Stillpoint Demo')
  await page.locator('input[autocomplete="username"]').fill(username)
  await page.locator('input[autocomplete="new-password"]').fill(password)
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.waitForURL(/\/(home|choose-skill)(\/|$)/, { timeout: 15000 })

  const token = await page.evaluate(() => localStorage.getItem('think_calm_token'))
  if (!token) throw new Error('Demo registration did not return an authentication token.')

  const assessmentResponse = await page.request.post(`${apiUrl}/api/assessments`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      type: 'before',
      skill: 'Focus',
      answers: {
        focus: 3,
        calmness: 3,
        patience: 3,
        emotionalAwareness: 3,
        confidence: 3,
      },
    },
  })
  if (!assessmentResponse.ok()) {
    throw new Error(`Could not prepare the demo home page (${assessmentResponse.status()}).`)
  }
}

async function saveScreenshot(page, name) {
  const openDialog = page.locator('[role="dialog"]:visible').first()
  if (await openDialog.count()) {
    const title = await openDialog.innerText().catch(() => 'dialog')
    skippedPages.push(`${name} (dialog still open: ${title.split('\n')[0]})`)
    return false
  }

  if (name === 'tower-streams') {
    const frame = page.frameLocator('iframe[title="Tower Streams"]')
    const panels = frame.locator('.panel.show')
    if (await panels.count()) {
      skippedPages.push(`${name} (Tower Streams panel still open)`)
      return false
    }
  }

  await page.evaluate(async () => {
    await document.fonts.ready
  })
  await page.waitForTimeout(350)
  const screenshotPath = resolve(screenshotsDir, `${name}.png`)
  if (gamePages.some((game) => game.name === name)) {
    const gameCard = page.locator('.game-shell')
    await gameCard.waitFor({ state: 'visible', timeout: 5000 })
    await gameCard.screenshot({ path: screenshotPath })
  } else {
    await page.screenshot({ path: screenshotPath, fullPage: true })
  }
  savedPages.push(name)
  return true
}

async function captureStatic(page, name, route) {
  await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' })
  await page.locator('main').waitFor({ state: 'visible', timeout: 15000 })
  if (name === 'dashboard') {
    const demoButton = page.getByRole('button', { name: 'Load demo data', exact: true })
    await demoButton.waitFor({ state: 'visible', timeout: 15000 })
    await demoButton.click()
    await page.getByText('DEMO ONLY', { exact: true }).first().waitFor({ state: 'visible' })
  }
  await saveScreenshot(page, name)
}

async function startGame(page, item) {
  await page.goto(`${baseUrl}${item.route}`, { waitUntil: 'domcontentloaded' })
  const dialog = page.locator('[role="dialog"]:visible').first()
  try {
    await dialog.waitFor({ state: 'visible', timeout: 15000 })
  } catch {
    const mainText = await page.locator('main').innerText().catch(() => '')
    const runtimeErrors = pageErrors.length ? ` Runtime errors: ${pageErrors.join(' | ')}` : ''
    throw new Error(`Start dialog did not appear at ${page.url()}. Main content: ${mainText.slice(0, 180)}.${runtimeErrors}`)
  }
  await page.getByRole('button', { name: 'Start game', exact: true }).click()
  await dialog.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {})

  if (item.name === 'red-disk') {
    await page.locator('main.tc-game-screen').getByText('3', { exact: true })
      .waitFor({ state: 'visible', timeout: 5000 })
    const balloon = page.locator('main.tc-game-screen button[aria-label$=" balloon"]')
    await balloon.waitFor({ state: 'visible', timeout: 15000 })
    await balloon.click()
    await balloon.waitFor({ state: 'hidden', timeout: 3000 })
    await balloon.waitFor({ state: 'visible', timeout: 5000 })
  } else if (item.name === 'reverse-arrow') {
    await page.locator('.ra-arrow-mark').waitFor({ state: 'visible', timeout: 15000 })
    await page.locator('.ra-pad:not([disabled])').first().click()
    await page.waitForTimeout(200)
  } else if (item.name === 'calm-math' || item.name === 'colour-focus') {
    const answer = page.locator('main.tc-game-screen section.np-card button:not([disabled])').first()
    await answer.waitFor({ state: 'visible', timeout: 15000 })
    await answer.click()
    await page.waitForTimeout(200)
  } else if (item.name === 'steady-diya') {
    const board = page.locator('main.tc-game-screen svg[role="application"]')
    await board.waitFor({ state: 'visible', timeout: 15000 })
    const bounds = await board.boundingBox()
    if (!bounds) throw new Error('Diya path board has no visible bounds.')
    const startX = bounds.x + bounds.width * (36 / 360)
    const startY = bounds.y + bounds.height * (110 / 220)
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    for (let step = 1; step <= 5; step += 1) {
      await page.waitForTimeout(80)
      await page.mouse.move(startX + bounds.width * ((36 + step * 4) / 360), startY)
    }
    await saveScreenshot(page, item.name)
    await page.mouse.up()
    return
  } else if (item.name === 'mirror-path') {
    const exitDot = page.getByRole('button', { name: /^Exit dot/ }).first()
    await exitDot.waitFor({ state: 'visible', timeout: 15000 })
    await exitDot.click()
  } else if (item.name === 'market-bag') {
    const hideButton = page.getByRole('button', { name: 'Hide & pick now', exact: true })
    if (await hideButton.isVisible().catch(() => false)) await hideButton.click()
    const shelfItem = page.locator('main.tc-game-screen section.np-card button').first()
    await shelfItem.waitFor({ state: 'visible', timeout: 8000 })
    await shelfItem.click()
  } else if (item.name === 'tower-streams') {
    const frame = page.frameLocator('iframe[title="Tower Streams"]')
    await frame.locator('#hud').waitFor({ state: 'visible', timeout: 15000 })
    await frame.locator('#cv').waitFor({ state: 'visible' })
    if (await frame.locator('.panel.show').count()) {
      throw new Error('Tower Streams is still showing a menu or dialog.')
    }
    const towerFrame = page.frames().find((candidate) => candidate.url().includes('/tower/index.html'))
    if (!towerFrame) throw new Error('Tower Streams frame was not found.')
    const move = await towerFrame.evaluate(() => {
      if (!G || !running || G.over) return null
      const source = G.towers.find((tower) => tower.owner === 1)
      const target = G.towers.find((tower) => tower.owner === 0)
        || G.towers.find((tower) => tower.owner !== 1)
      if (!source || !target) return null
      const bounds = cv.getBoundingClientRect()
      return {
        startX: bounds.left + ox + source.x * sc,
        startY: bounds.top + oy + source.y * sc,
        endX: bounds.left + ox + target.x * sc,
        endY: bounds.top + oy + target.y * sc,
      }
    })
    if (!move) throw new Error('Tower Streams did not expose a source and target tower.')
    await page.mouse.move(move.startX, move.startY)
    await page.mouse.down()
    await page.mouse.move(move.endX, move.endY, { steps: 8 })
    await page.mouse.up()
    await page.waitForTimeout(800)
  }

  await saveScreenshot(page, item.name)
}

async function clearOldScreenshots() {
  await mkdir(screenshotsDir, { recursive: true })
  const files = await readdir(screenshotsDir, { withFileTypes: true })
  await Promise.all(
    files
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.png'))
      .map((entry) => unlink(resolve(screenshotsDir, entry.name))),
  )
}

async function stopStartedServices() {
  for (const { child } of children.reverse()) {
    if (child.exitCode === null) child.kill()
  }
}

async function main() {
  let browser
  try {
    const towerOnly = process.argv.includes('--tower-only')
    if (!towerOnly) await clearOldScreenshots()
    await ensureServices()
    const edgePath = await findEdge()
    browser = await chromium.launch({
      executablePath: edgePath,
      headless: true,
    })
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor: 1,
    })
    await context.addInitScript(() => {
      localStorage.setItem('stillpoint_language', 'en')
    })
    const page = await context.newPage()
    page.on('pageerror', (error) => pageErrors.push(error.message))

    if (towerOnly) {
      await registerDemoUser(page)
      const towerPage = gamePages.find((item) => item.name === 'tower-streams')
      await startGame(page, towerPage)
    } else {
      await captureStatic(page, 'front', '/')
      await registerDemoUser(page)
      for (const item of staticPages) {
        try {
          await captureStatic(page, item.name, item.route)
        } catch (error) {
          skippedPages.push(`${item.name} (capture failed: ${error.message})`)
        }
      }
      for (const item of gamePages) {
        try {
          await startGame(page, item)
        } catch (error) {
          skippedPages.push(`${item.name} (could not reach an active board: ${error.message})`)
        }
      }
    }

    await context.close()
    console.log(`Saved ${savedPages.length} screenshots to docs/screenshots: ${savedPages.join(', ')}`)
    if (skippedPages.length) console.warn(`Skipped pages:\n- ${skippedPages.join('\n- ')}`)
  } finally {
    if (browser) await browser.close()
    await stopStartedServices()
  }
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
