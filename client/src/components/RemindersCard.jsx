import { useEffect, useState } from 'react'
import {
  BLOCKED_NOTIFICATIONS_MESSAGE,
  UNSUPPORTED_NOTIFICATIONS_MESSAGE,
  formatReminderTime,
  loadReminderSettings,
  normalizeReminderTime,
  notificationPermission,
  notifyRemindersChanged,
  reminderMessageFor,
  requestNotificationPermission,
  saveReminderSettings,
  sendReminderNotification,
} from '../reminders'

function RemindersCard({ streak = 0, onOpenSession }) {
  const [settings, setSettings] = useState(() => loadReminderSettings())
  const [permission, setPermission] = useState(() => notificationPermission())
  const [feedback, setFeedback] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    function refreshPermission() {
      setPermission(notificationPermission())
    }

    window.addEventListener('focus', refreshPermission)
    document.addEventListener('visibilitychange', refreshPermission)
    return () => {
      window.removeEventListener('focus', refreshPermission)
      document.removeEventListener('visibilitychange', refreshPermission)
    }
  }, [])

  const active = settings.enabled && permission === 'granted'

  function updateSettings(patch) {
    setSettings((current) => saveReminderSettings({ ...current, ...patch }))
    notifyRemindersChanged()
  }

  async function handleTurnOn() {
    const current = notificationPermission()
    setPermission(current)
    setFeedback('')

    if (current === 'unsupported') {
      setFeedback(UNSUPPORTED_NOTIFICATIONS_MESSAGE)
      return
    }

    if (current === 'denied') {
      setFeedback(BLOCKED_NOTIFICATIONS_MESSAGE)
      return
    }

    let result = current
    if (current === 'default') {
      setBusy(true)
      result = await requestNotificationPermission()
      setBusy(false)
      setPermission(result)
    }

    if (result === 'granted') {
      updateSettings({ enabled: true })
      setFeedback(
        `Reminders are on for ${formatReminderTime(settings.time)}. Works while Think Calm is open.`,
      )
    } else if (result === 'denied') {
      setFeedback(BLOCKED_NOTIFICATIONS_MESSAGE)
    } else if (result === 'unsupported') {
      setFeedback(UNSUPPORTED_NOTIFICATIONS_MESSAGE)
    } else {
      setFeedback(
        "Notifications weren't allowed, so reminders are still off. You can try again whenever you like.",
      )
    }
  }

  function handleTurnOff() {
    updateSettings({ enabled: false })
    setFeedback('Reminders are off. You can turn them on again anytime.')
  }

  function handleTimeChange(event) {
    const nextTime = normalizeReminderTime(event.target.value)
    updateSettings({ time: nextTime })
    setFeedback(`Reminder time set to ${formatReminderTime(nextTime)}.`)
  }

  async function handleTest() {
    let current = notificationPermission()
    setPermission(current)
    setFeedback('')

    if (current === 'unsupported') {
      setFeedback(UNSUPPORTED_NOTIFICATIONS_MESSAGE)
      return
    }

    if (current === 'denied') {
      setFeedback(BLOCKED_NOTIFICATIONS_MESSAGE)
      return
    }

    if (current === 'default') {
      setBusy(true)
      current = await requestNotificationPermission()
      setBusy(false)
      setPermission(current)
    }

    if (current === 'denied') {
      setFeedback(BLOCKED_NOTIFICATIONS_MESSAGE)
      return
    }

    if (current !== 'granted') {
      setFeedback(
        current === 'unsupported'
          ? UNSUPPORTED_NOTIFICATIONS_MESSAGE
          : "Notifications weren't allowed, so no test reminder was sent. You can try again whenever you like.",
      )
      return
    }

    const latest = loadReminderSettings()
    const { body, nextIndex } = reminderMessageFor(streak, latest.lastMessageIndex)
    const result = sendReminderNotification({
      body,
      onClick: () => {
        if (typeof window !== 'undefined' && typeof window.focus === 'function') {
          window.focus()
        }
        onOpenSession?.()
      },
    })

    if (result.ok) {
      setSettings(saveReminderSettings({ ...latest, lastMessageIndex: nextIndex }))
      setFeedback('Test sent')
    } else {
      setFeedback(`Test failed: ${result.error}`)
    }
  }

  const statusMessage =
    feedback ||
    (active
      ? `Reminders are on for ${formatReminderTime(settings.time)}.`
      : permission === 'unsupported'
        ? UNSUPPORTED_NOTIFICATIONS_MESSAGE
        : permission === 'denied'
          ? BLOCKED_NOTIFICATIONS_MESSAGE
          : '')

  return (
    <section
      className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/40 p-5"
      aria-labelledby="reminders-heading"
    >
      <h2
        id="reminders-heading"
        className="text-sm font-medium uppercase tracking-[0.2em] text-slate-300"
      >
        Reminders
      </h2>
      <p className="mt-1 text-sm leading-6 text-slate-400">
        Get a gentle reminder on this device if today&apos;s session is not done. Works while
        Think Calm is open.
      </p>

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs leading-5 text-slate-300"
        >
          {statusMessage}
        </p>
      )}

      {active && (
        <div className="mt-4">
          <label htmlFor="reminder-time" className="text-sm font-medium text-slate-200">
            Reminder time{' '}
            <span className="text-xs font-normal text-slate-500">(default 7:00 PM)</span>
          </label>
          <input
            id="reminder-time"
            type="time"
            value={settings.time}
            onChange={handleTimeChange}
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-base text-slate-100 focus:border-teal-400 focus:outline-none"
          />
        </div>
      )}

      <div className="mt-4 grid gap-2">
        {!active ? (
          <button
            type="button"
            disabled={busy}
            onClick={handleTurnOn}
            className="w-full rounded-xl bg-teal-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-400 disabled:cursor-wait disabled:opacity-60"
          >
            Turn on reminders
          </button>
        ) : (
          <button
            type="button"
            onClick={handleTurnOff}
            className="w-full rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
          >
            Turn off reminders
          </button>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleTest}
          className="w-full rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-900 disabled:cursor-wait disabled:opacity-60"
        >
          Send test reminder
        </button>
      </div>

      <p className="mt-3 text-xs text-slate-500">Keep Think Calm open to get reminders.</p>
    </section>
  )
}

export default RemindersCard
