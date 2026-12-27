// Sample data for the clearly-labelled demo view.
// Static values generated in the browser — never sent to the server.

// Local day `daysAgo` at local `hour`, as a UTC "YYYY-MM-DD HH:MM:SS" stamp
// matching the format SQLite writes (round-trips to the same local day).
function stamp(daysAgo, hour) {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hour, 15, 0, 0)
  return date.toISOString().replace('T', ' ').slice(0, 19)
}

export function sampleData() {
  const sessions = [
    { id: 1, game: 'calm-math', accuracy: 55, best_level: 1, duration_sec: 140, pauses: 3, created_at: stamp(8, 10) },
    { id: 2, game: 'colour-focus', accuracy: 58, best_level: 1, duration_sec: 130, pauses: 2, created_at: stamp(7, 15) },
    { id: 3, game: 'pattern-recall', accuracy: 60, best_level: 3, duration_sec: 95, pauses: 1, created_at: stamp(6, 16) },
    { id: 4, game: 'calm-math', accuracy: 65, best_level: 2, duration_sec: 125, pauses: 2, created_at: stamp(5, 9) },
    { id: 5, game: 'colour-focus', accuracy: 72, best_level: 2, duration_sec: 118, pauses: 1, created_at: stamp(4, 17) },
    { id: 6, game: 'calm-math', accuracy: 78, best_level: 2, duration_sec: 110, pauses: 1, created_at: stamp(3, 19) },
    { id: 7, game: 'pattern-recall', accuracy: 75, best_level: 4, duration_sec: 88, pauses: 0, created_at: stamp(2, 11) },
    { id: 8, game: 'calm-math', accuracy: 85, best_level: 3, duration_sec: 98, pauses: 1, mood: 'Okay', created_at: stamp(1, 14) },
    { id: 9, game: 'colour-focus', accuracy: 90, best_level: 3, duration_sec: 96, pauses: 0, mood: 'Calm', created_at: stamp(1, 20) },
    { id: 10, game: 'pattern-recall', accuracy: 88, best_level: 5, duration_sec: 76, pauses: 0, mood: 'Calm', created_at: stamp(0, 9) },
    { id: 11, game: 'calm-math', accuracy: 92, best_level: 3, duration_sec: 84, pauses: 0, mood: 'Okay', created_at: stamp(0, 18) },
  ]

  const before = {
    type: 'before',
    skill: 'Patience',
    answers: {
      focus: 2,
      calmness: 2,
      patience: 1,
      emotionalAwareness: 3,
      confidence: 2,
    },
  }

  const after = {
    type: 'after',
    skill: 'Patience',
    answers: {
      focus: 4,
      calmness: 4,
      patience: 4,
      emotionalAwareness: 4,
      confidence: 3,
    },
  }

  return { sessions, before, after }
}
