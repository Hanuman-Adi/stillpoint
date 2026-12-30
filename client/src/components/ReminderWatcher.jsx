import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { getToken } from '../api'
import { currentStreak } from '../dashboardLogic'
import { localToday } from '../dailyChallenge'
import { fetchGameSessions } from '../gameSessions'
import { getCurrentUserId } from '../userStorage'
import {
  REMINDERS_CHANGED_EVENT,
  hasPlayedToday,
  loadReminderSettings,
  notificationPermission,
  reminderIsDue,
  reminderMessageFor,
  saveReminderSettings,
  sendReminderNotification,
} from '../reminders'

// Sends at most one daily reminder while the app is open and today is not done.
function ReminderWatcher() {
  const navigate = useNavigate()
  const verifiedDoneDay = useRef(null)
  const failedAt = useRef(0)

  useEffect(() => {
    let cancelled = false

    async function checkReminder() {
      const now = new Date()
      const today = localToday(now)
      const userId = getCurrentUserId()
      const settings = loadReminderSettings()

      if (!userId) return
      if (!settings.enabled) return
      if (notificationPermission() !== 'granted') return
      if (!reminderIsDue(settings, now)) return
      if (verifiedDoneDay.current === `${userId}:${today}`) return
      if (Date.now() - failedAt.current < 60000) return
      if (!getToken()) return

      try {
        const data = await fetchGameSessions()
        if (cancelled) return

        const latest = loadReminderSettings()
        if (!latest.enabled) return
        if (notificationPermission() !== 'granted') return
        if (!reminderIsDue(latest, new Date())) return

        const sessions = data.sessions ?? []
        if (hasPlayedToday(sessions, today)) {
          verifiedDoneDay.current = `${userId}:${today}`
          return
        }

        const { body, nextIndex } = reminderMessageFor(
          currentStreak(sessions, today),
          latest.lastMessageIndex,
        )

        // Claim today before sending so two open tabs cannot double-send.
        saveReminderSettings({
          ...latest,
          lastNotifiedDay: today,
          lastMessageIndex: nextIndex,
        })
        const result = sendReminderNotification({
          body,
          onClick: () => {
            if (typeof window !== 'undefined' && typeof window.focus === 'function') {
              window.focus()
            }
            navigate('/home', { state: { openTodaySession: Date.now() } })
          },
        })
        if (!result.ok) {
          const current = loadReminderSettings()
          if (current.lastNotifiedDay === today) saveReminderSettings(latest)
          failedAt.current = Date.now()
        }
      } catch {
        failedAt.current = Date.now()
      }
    }

    function handleChange() {
      failedAt.current = 0
      checkReminder()
    }

    function handleFocus() {
      checkReminder()
    }

    function handleVisibility() {
      if (document.visibilityState === 'visible') checkReminder()
    }

    checkReminder()
    const timer = setInterval(checkReminder, 20000)
    window.addEventListener(REMINDERS_CHANGED_EVENT, handleChange)
    window.addEventListener('focus', handleFocus)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      cancelled = true
      clearInterval(timer)
      window.removeEventListener(REMINDERS_CHANGED_EVENT, handleChange)
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [navigate])

  return null
}

export default ReminderWatcher
