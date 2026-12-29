// Shared Web Audio sound helper (no external downloads).
// Supports: tap, correct, wrong, win. Respects one remembered mute setting.

export const SOUND_MUTE_KEY = 'stillpoint_sound_muted'
const SOUND_EVENT = 'stillpoint-sound-mute-changed'

let audioCtx = null

function getCtx() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) audioCtx = new Ctx()
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

export function isSoundMuted() {
  try {
    return localStorage.getItem(SOUND_MUTE_KEY) === '1'
  } catch {
    return false
  }
}

export function setSoundMuted(muted) {
  try {
    localStorage.setItem(SOUND_MUTE_KEY, muted ? '1' : '0')
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: muted }))
  }
  return muted
}

export function toggleSoundMuted() {
  return setSoundMuted(!isSoundMuted())
}

export function onSoundMuteChange(callback) {
  if (typeof window === 'undefined') return () => {}
  const handler = (event) => callback(Boolean(event.detail))
  window.addEventListener(SOUND_EVENT, handler)
  window.addEventListener('storage', handler)
  return () => {
    window.removeEventListener(SOUND_EVENT, handler)
    window.removeEventListener('storage', handler)
  }
}

function isBreathingNow() {
  if (typeof window === 'undefined') return false
  if (window.location.pathname.startsWith('/breathing')) return true
  return Boolean(document.querySelector('[data-breathing="true"]'))
}

function tone(ctx, freq, startOffset, duration, type = 'sine', peak = 0.1, endFreq = null) {
  const now = ctx.currentTime + startOffset
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration)
  }
  gain.gain.setValueAtTime(peak, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.01)
}

export function playSound(kind) {
  if (isSoundMuted() || isBreathingNow()) return
  const ctx = getCtx()
  if (!ctx) return

  if (kind === 'tap') {
    tone(ctx, 520, 0, 0.045, 'triangle', 0.06, 360)
  } else if (kind === 'correct') {
    tone(ctx, 660, 0, 0.07, 'sine', 0.065)
    tone(ctx, 880, 0.07, 0.07, 'triangle', 0.055)
    tone(ctx, 1320, 0.14, 0.07, 'sine', 0.045)
    tone(ctx, 1760, 0.21, 0.055, 'sine', 0.022)
  } else if (kind === 'wrong') {
    tone(ctx, 180, 0, 0.14, 'triangle', 0.055)
    tone(ctx, 130, 0.2, 0.14, 'triangle', 0.05)
  } else if (kind === 'win') {
    tone(ctx, 523.25, 0, 0.16, 'sine', 0.1)
    tone(ctx, 659.25, 0.08, 0.18, 'sine', 0.1)
    tone(ctx, 783.99, 0.16, 0.24, 'sine', 0.12)
    tone(ctx, 1046.5, 0.26, 0.34, 'sine', 0.12)
  }
}
