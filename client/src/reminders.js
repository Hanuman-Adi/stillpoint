// Client-only reminders: settings, Notification permission and local-time checks.
// Works while the site is open; no external services or database changes.

import { formatDay } from './dashboardLogic'
import { localToday } from './dailyChallenge'
import { isCurrentGame } from './gamesList'

const REMINDERS_KEY = 'think_calm_reminders'
export const DEFAULT_REMINDER_TIME = '19:00'
export const REMINDERS_CHANGED_EVENT = 'think-calm-reminders-changed'
export const REMINDER_TITLE = '🪔 Your lamp is waiting'
export const REMINDER_ICON = '/diya-icon.png'
export const REMINDER_TAG = 'think-calm-daily-reminder'

export const REMINDER_MESSAGES = [
  '3 calm minutes can start your streak.',
  'One breath, one game. Ready?',
  'Your mind has been busy. Take a short pause.',
  'Keep your lamp glowing today.',
]

export const BLOCKED_NOTIFICATIONS_MESSAGE =
  'Notifications are blocked for this site. To allow them, open your browser settings for this site, turn Notifications on (Allow), then reload the page.'

export const UNSUPPORTED_NOTIFICATIONS_MESSAGE =
  "Reminders aren't supported in this browser, so notifications can't be shown here. You can still keep your streak on Home."

const DEFAULT_SETTINGS = {
  enabled: false,
  time: DEFAULT_REMINDER_TIME,
  lastNotifiedDay: null,
  lastMessageIndex: null,
}

function normalizeMessageIndex(value) {
  return Number.isInteger(value) && value >= 0 && value < REMINDER_MESSAGES.length ? value : null
}

export function normalizeReminderTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(typeof value === 'string' ? value : '')
    ? value
    : DEFAULT_REMINDER_TIME
}

export function loadReminderSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(REMINDERS_KEY) || 'null')
    if (saved && typeof saved === 'object') {
      return {
        enabled: Boolean(saved.enabled),
        time: normalizeReminderTime(saved.time),
        lastNotifiedDay:
          typeof saved.lastNotifiedDay === 'string' ? saved.lastNotifiedDay : null,
        lastMessageIndex: normalizeMessageIndex(saved.lastMessageIndex),
      }
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_SETTINGS }
}

export function saveReminderSettings(settings) {
  const next = {
    enabled: Boolean(settings?.enabled),
    time: normalizeReminderTime(settings?.time),
    lastNotifiedDay:
      typeof settings?.lastNotifiedDay === 'string' ? settings.lastNotifiedDay : null,
    lastMessageIndex: normalizeMessageIndex(settings?.lastMessageIndex),
  }
  try {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(next))
  } catch {
    // ignore storage errors
  }
  return next
}

export function notifyRemindersChanged() {
  if (
    typeof window !== 'undefined' &&
    typeof window.dispatchEvent === 'function' &&
    typeof Event === 'function'
  ) {
    window.dispatchEvent(new Event(REMINDERS_CHANGED_EVENT))
  }
}

export function notificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
  return window.Notification.permission || 'default'
}

export async function requestNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
  try {
    const result = await window.Notification.requestPermission()
    return result || notificationPermission()
  } catch {
    return notificationPermission()
  }
}

export function formatReminderTime(time) {
  const [hour, minute] = normalizeReminderTime(time).split(':').map(Number)
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour % 12 || 12
  return `${displayHour}:${String(minute).padStart(2, '0')} ${suffix}`
}

export function reminderIsDue(settings, now = new Date()) {
  if (!settings?.enabled) return false
  const today = localToday(now)
  if (settings.lastNotifiedDay === today) return false
  const [hour, minute] = normalizeReminderTime(settings.time).split(':').map(Number)
  const minutesNow = now.getHours() * 60 + now.getMinutes()
  return minutesNow >= hour * 60 + minute
}

export function hasPlayedToday(sessions, today = localToday()) {
  return (
    Array.isArray(sessions) &&
    sessions.some(
      (session) =>
        isCurrentGame(session?.game) &&
        typeof session?.created_at === 'string' &&
        formatDay(session.created_at) === today,
    )
  )
}

// Rotates through the gentle messages and never repeats the previous one.
export function reminderMessageFor(streak = 0, lastMessageIndex = null) {
  const last = normalizeMessageIndex(lastMessageIndex)
  const nextIndex = last === null ? 0 : (last + 1) % REMINDER_MESSAGES.length
  const streakLine =
    Number(streak) >= 2 ? ` Keep your ${Math.floor(Number(streak))}-day streak going.` : ''
  return {
    body: `${REMINDER_MESSAGES[nextIndex]}${streakLine}`,
    nextIndex,
  }
}

export function sendReminderNotification({ title = REMINDER_TITLE, body, onClick } = {}) {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { ok: false, error: 'Notifications are not supported in this browser.' }
  }
  if (window.Notification.permission !== 'granted') {
    return { ok: false, error: 'Notification permission is not granted.' }
  }
  try {
    const notification = new window.Notification(title, {
      body: body || REMINDER_MESSAGES[0],
      icon: REMINDER_ICON,
      tag: REMINDER_TAG,
      renotify: true,
    })
    if (typeof onClick === 'function') {
      notification.onclick = (event) => {
        if (event && typeof event.preventDefault === 'function') event.preventDefault()
        onClick()
        if (typeof notification.close === 'function') notification.close()
      }
    }
    return { ok: true, notification }
  } catch (error) {
    return {
      ok: false,
      error:
        error && typeof error.message === 'string' && error.message
          ? error.message
          : 'This browser could not create the notification.',
    }
  }
}
