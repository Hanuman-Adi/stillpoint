import dotenv from 'dotenv'
import express from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { fileURLToPath } from 'node:url'
import db from './db.js'
import { listGameSessions, saveGameSession, updateGameSessionMood } from './gameSessions.js'

dotenv.config({
  path: fileURLToPath(new URL('./.env', import.meta.url)),
  quiet: true,
})

const app = express()
const PORT = process.env.PORT || 5000
const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is missing from .env')
}

app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.post('/api/register', async (req, res) => {
  const { name, username, password } = req.body ?? {}
  const cleanName = typeof name === 'string' ? name.trim() : ''
  const cleanUsername = typeof username === 'string' ? username.trim().toLowerCase() : ''
  const cleanPassword = typeof password === 'string' ? password : ''

  if (!cleanName || !cleanUsername || !cleanPassword) {
    return res.status(400).json({ message: 'Name, username and password are required' })
  }

  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(cleanUsername)
  if (existing) {
    return res.status(409).json({ message: 'Username is already taken' })
  }

  const passwordHash = await bcrypt.hash(cleanPassword, 10)
  const result = db
    .prepare('INSERT INTO users (name, username, password_hash) VALUES (?, ?, ?)')
    .run(cleanName, cleanUsername, passwordHash)

  const user = {
    id: Number(result.lastInsertRowid),
    name: cleanName,
    username: cleanUsername,
  }
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' })

  res.status(201).json({ token, user })
})

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body ?? {}
  const cleanUsername = typeof username === 'string' ? username.trim().toLowerCase() : ''
  const cleanPassword = typeof password === 'string' ? password : ''

  if (!cleanUsername || !cleanPassword) {
    return res.status(400).json({ message: 'Username and password are required' })
  }

  const user = db
    .prepare('SELECT id, name, username, password_hash FROM users WHERE username = ?')
    .get(cleanUsername)
  const validPassword = user ? await bcrypt.compare(cleanPassword, user.password_hash) : false

  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid username or password' })
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' })
  res.json({
    token,
    user: { id: user.id, name: user.name, username: user.username },
  })
})

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized' })
  }

  try {
    const payload = jwt.verify(authHeader.slice(7), JWT_SECRET)
    const user = db
      .prepare('SELECT id, name, username FROM users WHERE id = ?')
      .get(payload.userId)

    if (!user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    req.user = user
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}

app.get('/api/me', requireAuth, (req, res) => {
  res.json({ user: req.user })
})

app.post('/api/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {}
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 4) {
    return res.status(400).json({ message: 'Enter current password and a new password (min 4 chars)' })
  }
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id)
  const valid = row ? await bcrypt.compare(currentPassword, row.password_hash) : false
  if (!valid) {
    return res.status(401).json({ message: 'Current password is incorrect' })
  }
  const nextHash = await bcrypt.hash(newPassword, 10)
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(nextHash, req.user.id)
  res.json({ ok: true })
})

app.post('/api/reset-progress', requireAuth, (req, res) => {
  db.prepare('DELETE FROM game_sessions WHERE user_id = ?').run(req.user.id)
  db.prepare('DELETE FROM assessments WHERE user_id = ?').run(req.user.id)
  res.json({ ok: true })
})

const SKILLS = ['Focus', 'Patience', 'Memory', 'Flexibility']
const QUESTION_KEYS = ['focus', 'calmness', 'patience', 'emotionalAwareness', 'confidence']

function parseAssessment(row) {
  if (!row) return null
  return { ...row, answers: JSON.parse(row.answers) }
}

app.post('/api/assessments', requireAuth, (req, res) => {
  const { type, skill: rawSkill, answers } = req.body ?? {}

  if (type !== 'before' && type !== 'after') {
    return res.status(400).json({ message: "Type must be 'before' or 'after'" })
  }

  const skill =
    typeof rawSkill === 'string'
      ? SKILLS.find((item) => item.toLowerCase() === rawSkill.trim().toLowerCase())
      : null

  if (!skill) {
    return res.status(400).json({ message: 'Skill must be Focus, Patience, Memory or Flexibility' })
  }

  const validAnswers =
    answers &&
    typeof answers === 'object' &&
    !Array.isArray(answers) &&
    Object.keys(answers).length === QUESTION_KEYS.length &&
    QUESTION_KEYS.every(
      (key) => Number.isInteger(answers[key]) && answers[key] >= 1 && answers[key] <= 5,
    )

  if (!validAnswers) {
    return res.status(400).json({
      message:
        'Answers must rate focus, calmness, patience, emotionalAwareness and confidence from 1 to 5',
    })
  }

  const existing = db
    .prepare('SELECT id FROM assessments WHERE user_id = ? AND type = ?')
    .get(req.user.id, type)

  if (existing) {
    return res.status(409).json({ message: `The ${type} test is already complete` })
  }

  const result = db
    .prepare('INSERT INTO assessments (user_id, type, skill, answers) VALUES (?, ?, ?, ?)')
    .run(req.user.id, type, skill, JSON.stringify(answers))

  const saved = db
    .prepare(
      'SELECT id, user_id, type, skill, answers, created_at FROM assessments WHERE id = ?',
    )
    .get(Number(result.lastInsertRowid))

  res.status(201).json({ assessment: parseAssessment(saved) })
})

app.get('/api/assessments', requireAuth, (req, res) => {
  const { type } = req.query

  if (type !== undefined && type !== 'before' && type !== 'after') {
    return res.status(400).json({ message: "Type must be 'before' or 'after'" })
  }

  if (type) {
    const row = db
      .prepare(
        'SELECT id, user_id, type, skill, answers, created_at FROM assessments WHERE user_id = ? AND type = ? ORDER BY id DESC LIMIT 1',
      )
      .get(req.user.id, type)
    return res.json({ assessment: parseAssessment(row) })
  }

  const rows = db
    .prepare(
      'SELECT id, user_id, type, skill, answers, created_at FROM assessments WHERE user_id = ? ORDER BY id DESC',
    )
    .all(req.user.id)

  res.json({ assessments: rows.map(parseAssessment) })
})

app.post('/api/game-sessions', requireAuth, (req, res) => {
  const { error, session } = saveGameSession(req.user.id, req.body)
  if (error) {
    return res.status(400).json({ message: error })
  }

  res.status(201).json({ session })
})

app.patch('/api/game-sessions/:id/mood', requireAuth, (req, res) => {
  const sessionId = Number(req.params.id)
  const { error, session } = updateGameSessionMood(req.user.id, sessionId, req.body?.mood)
  if (error) {
    return res
      .status(error === 'Session not found' ? 404 : 400)
      .json({ message: error })
  }

  res.json({ session })
})

app.get('/api/game-sessions', requireAuth, (req, res) => {
  const game =
    typeof req.query.game === 'string' && req.query.game.trim()
      ? req.query.game.trim()
      : undefined

  res.json({ sessions: listGameSessions(req.user.id, game) })
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: 'Server error' })
})

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
})
