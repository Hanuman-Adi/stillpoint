// Profile: how long does one update() step cost over the life of a match?
import fs from 'node:fs'
import vm from 'node:vm'

const file = process.argv[2] || 'client/public/tower/index.backup.html'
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

const driver = `
globalThis.__prof = (() => {
  function start(seed) {
    Math.random = mulberry(seed);
    save.diff = 'normal'; save.tut = 1;
    LEVELS[RND] = randomLevel();
    newGame(RND); running = true;
  }
  return {
    start,
    step: dt => update(dt),
    state: () => ({ t: G.time, troops: G.troops.length, parts: G.parts.length, towers: G.towers.length, bots: G.bots.length }),
  };
})();
`
vm.runInContext(gameSrc + '\n' + driver, ctxObj)
const p = ctxObj.__prof

for (const seed of [101, 202, 303]) {
  p.start(seed)
  const N = 6000, t0 = process.hrtime.bigint()
  let mid = 0n
  for (let i = 0; i < N; i++) {
    p.step(0.05)
    if (i === N / 2) mid = process.hrtime.bigint()
  }
  const t1 = process.hrtime.bigint()
  const firstHalf = Number(mid - t0) / 1e6, secondHalf = Number(t1 - mid) / 1e6
  console.log(`seed ${seed}: ${N} steps in ${((Number(t1 - t0)) / 1e9).toFixed(2)}s  (first half ${firstHalf.toFixed(0)}ms, second ${secondHalf.toFixed(0)}ms)  state=${JSON.stringify(p.state())}`)
}
