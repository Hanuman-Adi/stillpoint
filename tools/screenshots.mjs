import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { access, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const screenshotsDir = resolve(root, 'docs', 'screenshots')
const baseUrl = process.env.STILLPOINT_URL || 'http://127.0.0.1:5173'
const apiUrl = process.env.STILLPOINT_API_URL || 'http://127.0.0.1:5000'
const children = []

const pages = [
  { name: 'front', route: '/' },
  { name: 'home', route: '/home' },
  { name: 'red-disk', route: '/games/red-disk' },
  { name: 'reverse-arrow', route: '/games/reverse-arrow' },
  { name: 'calm-math', route: '/games/calm-math' },
  { name: 'steady-diya', route: '/games/steady-diya' },
  { name: 'mirror-path', route: '/games/pattern-recall' },
  { name: 'market-bag', route: '/games/market-bag' },
  { name: 'colour-focus', route: '/games/colour-focus' },
  { name: 'tower-streams', route: '/games/tower-streams' },
  { name: 'breathing', route: '/breathing' },
  { name: 'share', route: '/share' },
  { name: 'dashboard', route: '/dashboard' },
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

async function capture(page, name, route) {
  await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' })
  await page.locator('main').waitFor({ state: 'visible', timeout: 15000 })
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  await page.waitForTimeout(350)
  await page.screenshot({
    path: resolve(screenshotsDir, `${name}.png`),
    fullPage: true,
  })
}

async function stopStartedServices() {
  for (const { child } of children.reverse()) {
    if (child.exitCode === null) child.kill()
  }
}

async function main() {
  let browser
  try {
    await mkdir(screenshotsDir, { recursive: true })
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

    await capture(page, 'front', '/')
    await registerDemoUser(page)
    await page.goto(`${baseUrl}/home`, { waitUntil: 'domcontentloaded' })
    await page.getByText('Your personal space').waitFor({ state: 'visible', timeout: 15000 })

    for (const item of pages.slice(1)) {
      await capture(page, item.name, item.route)
    }

    await context.close()
    console.log(`Saved ${pages.length} screenshots to docs/screenshots.`)
  } finally {
    if (browser) await browser.close()
    await stopStartedServices()
  }
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
