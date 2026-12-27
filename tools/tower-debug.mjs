// Debug: watch a sensible player's decisions over one match.
// Usage: node tools/tower-debug.mjs <file.html> <diff> <seed>
import fs from 'node:fs'
import vm from 'node:vm'
import { makeDriver } from './tower-driver.mjs'

const file = process.argv[2] || 'client/public/tower/index.backup.html'
const diff = process.argv[3] || 'easy'
const seed = Number(process.argv[4] || 12345)

const html = fs.readFileSync(file, 'utf8')
const gameSrc = html.split('<script>')[1].split('</script>')[0]

function el() {
  return {
    style: {}, classList: { toggle() {}, add() {}, remove() {}, contains() { return false } },
    addEventListener() {}, textContent: '', innerHTML: '', offsetHeight: 0,
    getContext() { return {} }, width: 0, height: 0,
    getBoundingClientRect() { return { left: 0, top: 0 } }, setPointerCapture() {},
  }
}
const doc = { getElementById: () => el(), createElement: () => el(), addEventListener() {}, querySelectorAll: () => [], hidden: false }
const win = { innerWidth: 1200, innerHeight: 800, devicePixelRatio: 1, addEventListener() {}, matchMedia: () => ({ matches: false }) }
const ctxObj = {
  window: win, document: doc, localStorage: { getItem: () => null, setItem() {} },
  matchMedia: () => ({ matches: false }), getComputedStyle: () => ({ paddingBottom: '0px' }),
  performance: { now: () => 0 }, requestAnimationFrame: () => 0, setTimeout: () => 0, clearTimeout() {}, console,
}
ctxObj.globalThis = ctxObj
vm.createContext(ctxObj)

vm.runInContext(gameSrc + '\n' + makeDriver({ dt: 0.1, decide: 0.8, cap: 420, debug: true }), ctxObj)
const r = ctxObj.__sim.playMatch(diff, 'sensible', seed)
for (const l of r.log) console.log(l.join(' | '))
console.log(`result: ${r.win ? 'WIN' : r.loss ? 'LOSS' : 'DRAW'} in ${r.time}s`)
