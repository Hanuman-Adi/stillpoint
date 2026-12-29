// Pure game logic & scoring for Red Disk (Go/No-Go Attention Test).
export const GAME_ID = 'red-disk'
export const TOTAL_TRIALS = 25
export const FAST_AFTER_TRIAL = 15
export const SHOW_MS_EARLY = 900
export const SHOW_MS_LATE = 700
export const GAP_MIN_MS = 600
export const GAP_MAX_MS = 1100
export const GO_RATIO = 0.7

export const DISK_COLOURS = {
  red: { id: 'red', hex: '#EF4444', ring: '#FCA5A5', isGo: true },
  blue: { id: 'blue', hex: '#2563EB', ring: '#93C5FD', isGo: false },
  green: { id: 'green', hex: '#22C55E', ring: '#86EFAC', isGo: false },
}

export function diskShowMs(trialIndex) {
  return trialIndex >= FAST_AFTER_TRIAL ? SHOW_MS_LATE : SHOW_MS_EARLY
}

export function randomGapMs(rng = Math.random) {
  return Math.round(GAP_MIN_MS + rng() * (GAP_MAX_MS - GAP_MIN_MS))
}

export function buildTrials(total = TOTAL_TRIALS, rng = Math.random) {
  const trials = []
  for (let i = 0; i < total; i += 1) {
    const isGo = rng() < GO_RATIO
    const colour = isGo ? 'red' : rng() < 0.5 ? 'blue' : 'green'
    // Keep center safely inside 16%..84% X and 18%..56% Y so the bottom 30% stays completely empty of disks
    const xPct = Math.round(16 + rng() * 68)
    const yPct = Math.round(18 + rng() * 38)
    trials.push({
      index: i,
      colour,
      isGo,
      xPct,
      yPct,
      showMs: diskShowMs(i),
      gapMs: randomGapMs(rng),
    })
  }
  return trials
}

export function classifyTrial(isGo, tapped) {
  if (isGo && tapped) return 'hit'
  if (isGo && !tapped) return 'miss'
  if (!isGo && tapped) return 'falseTap'
  return 'correctHold'
}

export function scoreRedDisk(outcomes = []) {
  let hits = 0
  let misses = 0
  let falseTaps = 0
  let correctHolds = 0
  const hitTimes = []

  for (const entry of outcomes) {
    const kind = classifyTrial(Boolean(entry.isGo), Boolean(entry.tapped))
    if (kind === 'hit') {
      hits += 1
      if (typeof entry.rtMs === 'number' && Number.isFinite(entry.rtMs) && entry.rtMs >= 0) {
        hitTimes.push(entry.rtMs)
      }
    } else if (kind === 'miss') {
      misses += 1
    } else if (kind === 'falseTap') {
      falseTaps += 1
    } else {
      correctHolds += 1
    }
  }

  const total = outcomes.length
  const redTrials = outcomes.reduce(
    (count, entry) => count + (Boolean(entry.isGo) ? 1 : 0),
    0,
  )
  const accuracy =
    redTrials > 0
      ? Math.max(0, Math.min(100, Math.round(((hits - falseTaps) / redTrials) * 100)))
      : 0
  const avgReactionMs = hitTimes.length
    ? Math.round(hitTimes.reduce((sum, rt) => sum + rt, 0) / hitTimes.length)
    : 0
  const bestLevel = accuracy >= 80 ? 3 : accuracy >= 55 ? 2 : 1

  return {
    total,
    hits,
    misses,
    falseTaps,
    correctHolds,
    accuracy,
    avgReactionMs,
    bestLevel,
  }
}
