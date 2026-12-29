export function roundAccuracy(correct, total) {
  const cleanCorrect = Math.max(0, Number(correct) || 0)
  const cleanTotal = Math.max(0, Number(total) || 0)
  if (cleanTotal === 0) return 0
  return Math.round((cleanCorrect / cleanTotal) * 100)
}

export function steadyDiyaAccuracy({ finished, progress, failures = 0 }) {
  const cleanProgress = Math.max(0, Math.min(100, Number(progress) || 0))
  if (!finished) return Math.round(cleanProgress * 0.8)
  const penalty = Math.min(20, Math.max(0, Number(failures) || 0) * 4)
  return Math.round(80 + (20 - penalty))
}
