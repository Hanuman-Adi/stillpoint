import { useEffect, useState } from 'react'
import { useLanguage } from '../LanguageContext'
import {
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
  const { t } = useLanguage()
  const [settings, setSettings] = useState(() => loadReminderSettings())
  const [permission, setPermission] = useState(() => notificationPermission())
  const [feedback, setFeedback] = useState(null)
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

  function blockedMessage() {
    setFeedback({ key: 'reminders.blocked' })
  }

  function unsupportedMessage() {
    setFeedback({ key: 'reminders.unsupported' })
  }

  async function handleTurnOn() {
    const current = notificationPermission()
    setPermission(current)
    setFeedback(null)

    if (current === 'unsupported') {
      unsupportedMessage()
      return
    }

    if (current === 'denied') {
      blockedMessage()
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
      setFeedback({
        key: 'reminders.onWithWorks',
        params: { time: formatReminderTime(settings.time) },
      })
    } else if (result === 'denied') {
      blockedMessage()
    } else if (result === 'unsupported') {
      unsupportedMessage()
    } else {
      setFeedback({ key: 'reminders.notAllowedOff' })
    }
  }

  function handleTurnOff() {
    updateSettings({ enabled: false })
    setFeedback({ key: 'reminders.off' })
  }

  function handleTimeChange(event) {
    const nextTime = normalizeReminderTime(event.target.value)
    updateSettings({ time: nextTime })
    setFeedback({ key: 'reminders.timeSet', params: { time: formatReminderTime(nextTime) } })
  }

  async function handleTest() {
    let current = notificationPermission()
    setPermission(current)
    setFeedback(null)

    if (current === 'unsupported') {
      unsupportedMessage()
      return
    }

    if (current === 'denied') {
      blockedMessage()
      return
    }

    if (current === 'default') {
      setBusy(true)
      current = await requestNotificationPermission()
      setBusy(false)
      setPermission(current)
    }

    if (current === 'denied') {
      blockedMessage()
      return
    }

    if (current !== 'granted') {
      if (current === 'unsupported') {
        unsupportedMessage()
      } else {
        setFeedback({ key: 'reminders.notAllowedTest' })
      }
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
      setFeedback({ key: 'reminders.testSent' })
    } else {
      setFeedback({ key: 'reminders.testFailed', params: { error: result.error } })
    }
  }

  const feedbackText = feedback ? t(feedback.key, feedback.params) : ''
  const statusMessage =
    feedbackText ||
    (active
      ? t('reminders.on', { time: formatReminderTime(settings.time) })
      : permission === 'unsupported'
        ? t('reminders.unsupported')
        : permission === 'denied'
          ? t('reminders.blocked')
          : '')

  return (
    <section
      className="mt-6 rounded-2xl border border-[var(--tc-border)] bg-[var(--tc-cream)] p-5 text-[var(--tc-charcoal)] shadow-[var(--tc-shadow)]"
      aria-labelledby="reminders-heading"
    >
      <h2 id="reminders-heading" className="text-base font-semibold text-[var(--tc-charcoal)]">
        {t('reminders.heading')}
      </h2>
      <p className="mt-1 text-sm leading-6 text-[var(--tc-muted)]">{t('reminders.description')}</p>

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 rounded-xl border border-[var(--tc-border)] bg-[var(--tc-white)] p-3 text-xs leading-5 text-[var(--tc-muted)]"
        >
          {statusMessage}
        </p>
      )}

      {active && (
        <div className="mt-4">
          <label htmlFor="reminder-time" className="text-sm font-medium text-[var(--tc-charcoal)]">
            {t('reminders.timeLabel')}{' '}
            <span className="text-xs font-normal text-[var(--tc-faint)]">{t('reminders.timeHint')}</span>
          </label>
          <input
            id="reminder-time"
            type="time"
            value={settings.time}
            onChange={handleTimeChange}
            className="mt-2 w-full rounded-xl border border-[var(--tc-border)] bg-[var(--tc-cream)] px-3 py-2.5 text-base text-[var(--tc-charcoal)] focus:border-[var(--tc-plum)] focus:outline-none focus:ring-2 focus:ring-[var(--tc-plum)]/20"
          />
        </div>
      )}

      <div className="mt-4 grid gap-2">
        {!active ? (
          <button
            type="button"
            disabled={busy}
            onClick={handleTurnOn}
            className="w-full rounded-xl bg-[var(--tc-plum)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--tc-plum-deep)] disabled:cursor-wait disabled:opacity-60"
          >
            {t('reminders.turnOn')}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleTurnOff}
            className="w-full rounded-xl border border-[var(--tc-border)] bg-[var(--tc-cream)] px-4 py-3 text-sm font-semibold text-[var(--tc-charcoal)] transition hover:border-[var(--tc-plum)] hover:bg-[var(--tc-lavender)]"
          >
            {t('reminders.turnOff')}
          </button>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleTest}
          className="w-full rounded-xl border border-[var(--tc-border)] bg-[var(--tc-cream)] px-4 py-3 text-sm font-semibold text-[var(--tc-charcoal)] transition hover:border-[var(--tc-plum)] hover:bg-[var(--tc-lavender)] disabled:cursor-wait disabled:opacity-60"
        >
          {t('reminders.sendTest')}
        </button>
      </div>

      <p className="mt-3 text-xs text-[var(--tc-faint)]">{t('reminders.keepOpen')}</p>
    </section>
  )
}

export default RemindersCard
