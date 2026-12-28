// Client-only reminders: settings, Notification permission and local-time checks.
// Works while the site is open; no external services or database changes.

import { formatDay } from './dashboardLogic'
import { localToday } from './dailyChallenge'
import { isCurrentGame } from './gamesList'
import { getLanguage, translate } from './translations'

const REMINDERS_KEY = 'think_calm_reminders'
export const DEFAULT_REMINDER_TIME = '19:00'
export const REMINDERS_CHANGED_EVENT = 'think-calm-reminders-changed'
export const REMINDER_ICON = '/diya-icon.png'
export const REMINDER_TAG = 'think-calm-daily-reminder'
export const REMINDER_MESSAGE_COUNT = 4

// Kept for compatibility; runtime copy follows the selected language.
export const REMINDER_TITLE = translate('en', 'reminders.title')
export const REMINDER_MESSAGES = Array.from({ length: REMINDER_MESSAGE_COUNT }, (_, index) =>
  translate('en', `reminders.message.${index}`),
)
export const BLOCKED_NOTIFICATIONS_MESSAGE = translate('en', 'reminders.blocked')
export const UNSUPPORTED_NOTIFICATIONS_MESSAGE = translate('en', 'reminders.unsupported')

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
  const lang = getLanguage()
  const last = normalizeMessageIndex(lastMessageIndex)
  const nextIndex = last === null ? 0 : (last + 1) % REMINDER_MESSAGE_COUNT
  const streakLine =
    Number(streak) >= 2
      ? translate(lang, 'reminders.streakSuffix', { streak: Math.floor(Number(streak)) })
      : ''
  return {
    body: `${translate(lang, `reminders.message.${nextIndex}`)}${streakLine}`,
    nextIndex,
  }
}

export function sendReminderNotification({ title, body, onClick } = {}) {
  const lang = getLanguage()
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { ok: false, error: translate(lang, 'reminders.error.unsupported') }
  }
  if (window.Notification.permission !== 'granted') {
    return { ok: false, error: translate(lang, 'reminders.error.permission') }
  }
  try {
    const notification = new window.Notification(title || translate(lang, 'reminders.title'), {
      body: body || translate(lang, 'reminders.message.0'),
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
          : translate(lang, 'reminders.error.create'),
    }
  }
}
