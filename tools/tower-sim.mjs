// Tower Streams balance simulator.
// Usage: node tools/tower-sim.mjs <file.html> <matches> [label] [kind] [diff]
//   kind: sensible|random|all   diff: easy|medium|hard|all   (default: all/all)
// Loads the game script in a VM with DOM stubs, seeds Math.random per match,
// and plays random vs sensible-strategy players against the computer (bots).
import fs from 'node:fs'
import vm from 'node:vm'
import { makeDriver } from './tower-driver.mjs'

const file = process.argv[2]
const MATCHES = Number(process.argv[3] || 500)
const LABEL = process.argv[4] || file
const KIND_FILTER = process.argv[5] || 'all'
const DIFF_FILTER = process.argv[6] || 'all'
const CAP_SEC = 420          // matches still undecided after this are draws
const DT = 0.1               // sim step (s)
const DECIDE = 0.8           // both players may act once per this many seconds

const html = fs.readFileSync(file, 'utf8')
const gameSrc = html.split('<script>')[1].split('</script>')[0]

/* ---------- DOM / browser stubs (game only runs its logic, never renders) ---------- */
function el() {
  return {
    style: {}, classList: { toggle() {}, add() {}, remove() {}, contains() { return false } },
    addEventListener() {}, textContent: '', innerHTML: '', offsetHeight: 0,
    getContext() { return {} }, width: 0, height: 0,
    getBoundingClientRect() { return { left: 0, top: 0 } }, setPointerCapture() {},
  }
}
const doc = {
  getElementById: () => el(),
  createElement: () => el(),
  addEventListener() {}, querySelectorAll: () => [],
  hidden: false,
}
const win = {
  innerWidth: 1200, innerHeight: 800, devicePixelRatio: 1,
  addEventListener() {}, matchMedia: () => ({ matches: false }),
}
const ctxObj = {
  window: win, document: doc, localStorage: { getItem: () => null, setItem() {} },
  matchMedia: () => ({ matches: false }), getComputedStyle: () => ({ paddingBottom: '0px' }),
  performance: { now: () => 0 }, requestAnimationFrame: () => 0, setTimeout: () => 0, clearTimeout() {},
  console,
}
ctxObj.globalThis = ctxObj
vm.createContext(ctxObj)

vm.runInContext(gameSrc + '\n' + makeDriver({ dt: DT, decide: DECIDE, decideRandom: 1.5, cap: CAP_SEC }), ctxObj)
const sim = ctxObj.__sim

/* ---------- run ---------- */
const DIFFS = ['easy', 'medium', 'hard']
const KINDS = ['sensible', 'random']
const results = {}
const t0 = Date.now()
for (const kind of KINDS) {
  if (KIND_FILTER !== 'all' && KIND_FILTER !== kind) continue
  for (const diff of DIFFS) {
    if (DIFF_FILTER !== 'all' && DIFF_FILTER !== diff) continue
    const rows = []
    for (let i = 0; i < MATCHES; i += 1) {
      const seed = (diff.charCodeAt(0) * 1e7 + kind.charCodeAt(0) * 1e5 + i * 7919 + 13) >>> 0
      rows.push(sim.playMatch(diff, kind, seed))
    }
    const wins = rows.filter(r => r.win).length
    const losses = rows.filter(r => r.loss).length
    const draws = rows.length - wins - losses
    const decided = rows.filter(r => !r.draw)
    const avg = decided.length ? decided.reduce((a, r) => a + r.time, 0) / decided.length : 0
    const key = `${kind}/${diff}`
    results[key] = {
      winPct: +((wins / rows.length) * 100).toFixed(1),
      lossPct: +((losses / rows.length) * 100).toFixed(1),
      drawPct: +((draws / rows.length) * 100).toFixed(1),
      avgSec: Math.round(avg),
      wins, losses, draws, n: rows.length,
    }
    console.log(
      `${kind.padEnd(9)} ${diff.padEnd(6)} win ${String(results[key].winPct).padStart(5)}%  ` +
      `loss ${String(results[key].lossPct).padStart(5)}%  draw ${String(results[key].drawPct).padStart(4)}%  ` +
      `avg ${String(results[key].avgSec).padStart(3)}s  (${MATCHES} matches)`,
    )
  }
}
console.log(`[${LABEL}] ${Object.keys(results).length} cells x ${MATCHES} in ${((Date.now() - t0) / 1000).toFixed(1)}s`)
console.log('JSON:' + JSON.stringify(results))
