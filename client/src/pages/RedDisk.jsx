import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import { saveGameResult } from '../gameSessions'
import { useLanguage } from '../LanguageContext'

const TOTAL_TRIALS = 25
const SHOW_MS = 900
const GAP_MS = 350

const DISKS = [
  { id: 'red', hex: '#EF4444', ring: '#FCA5A5', isGo: true },
  { id: 'blue', hex: '#2563EB', ring: '#93C5FD', isGo: false },
  { id: 'green', hex: '#22C55E', ring: '#86EFAC', isGo: false },
  { id: 'yellow', hex: '#EAB308', ring: '#FDE047', isGo: false },
  { id: 'purple', hex: '#9333EA', ring: '#D8B4FE', isGo: false },
]

function buildTrials() {
  // ~45% red Go targets, ~55% non-red No-Go distractors
  const trials = []
  for (let i = 0; i < TOTAL_TRIALS; i += 1) {
    const isGo = Math.random() < 0.45
    const disk = isGo
      ? DISKS[0]
      : DISKS[1 + Math.floor(Math.random() * (DISKS.length - 1))]
    trials.push({ ...disk, index: i })
  }
  return trials
}

function RedDisk() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const startTimeRef = useRef(0)
  const reactedRef = useRef(false)
  const timerRef = useRef(null)

  const [phase, setPhase] = useState('intro') // intro | play | gap | pause | finish
  const [trials, setTrials] = useState(() => buildTrials())
  const [index, setIndex] = useState(0)
  const [hits, setHits] = useState(0) // correctly fired on red
  const [correctHolds, setCorrectHolds] = useState(0) // correctly did NOT fire on non-red
  const [mistakes, setMistakes] = useState(0)
  const [wrongStreak, setWrongStreak] = useState(0)
  const [pauses, setPauses] = useState(0)
  const [feedback, setFeedback] = useState(null) // hit | hold | miss | false
  const [muzzleFlash, setMuzzleFlash] = useState(false)
  const [saveState, setSaveState] = useState('idle')

  const current = trials[index]

  const finishGame = useCallback(
    async (finalHits, finalHolds, finalPauses) => {
      setPhase('finish')
      setSaveState('saving')
      const accuracy = Math.round(((finalHits + finalHolds) / TOTAL_TRIALS) * 100)
      const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
      try {
        await saveGameResult({
          game: 'red-disk',
          accuracy,
          bestLevel: accuracy >= 80 ? 3 : accuracy >= 55 ? 2 : 1,
          durationSec,
          pauses: finalPauses,
        })
        setSaveState('saved')
      } catch {
        setSaveState('error')
      }
    },
    [],
  )

  const advance = useCallback(
    (nextHits, nextHolds, nextMistakes, nextWrongStreak, nextPauses) => {
      if (index + 1 >= TOTAL_TRIALS) {
        finishGame(nextHits, nextHolds, nextPauses)
        return
      }
      if (nextWrongStreak >= 3) {
        setWrongStreak(0)
        setPauses(nextPauses + 1)
        setPhase('pause')
        return
      }
      setPhase('gap')
      timerRef.current = setTimeout(() => {
        setFeedback(null)
        setIndex((prev) => prev + 1)
        reactedRef.current = false
        setPhase('play')
      }, GAP_MS)
    },
    [finishGame, index],
  )

  useEffect(() => {
    if (phase !== 'play' || !current) return undefined
    timerRef.current = setTimeout(() => {
      if (reactedRef.current) return
      reactedRef.current = true
      if (current.isGo) {
        // Missed a red target
        const nextMistakes = mistakes + 1
        const nextStreak = wrongStreak + 1
        setMistakes(nextMistakes)
        setWrongStreak(nextStreak)
        setFeedback('miss')
        advance(hits, correctHolds, nextMistakes, nextStreak, pauses)
      } else {
        // Correctly held fire on non-red
        const nextHolds = correctHolds + 1
        setCorrectHolds(nextHolds)
        setWrongStreak(0)
        setFeedback('hold')
        advance(hits, nextHolds, mistakes, 0, pauses)
      }
    }, SHOW_MS)
    return () => clearTimeout(timerRef.current)
  }, [phase, current, hits, correctHolds, mistakes, wrongStreak, pauses, advance])

  const fire = useCallback(() => {
    if (phase !== 'play' || reactedRef.current || !current) return
    reactedRef.current = true
    clearTimeout(timerRef.current)
    setMuzzleFlash(true)
    setTimeout(() => setMuzzleFlash(false), 160)

    if (current.isGo) {
      const nextHits = hits + 1
      setHits(nextHits)
      setWrongStreak(0)
      setFeedback('hit')
      advance(nextHits, correctHolds, mistakes, 0, pauses)
    } else {
      const nextMistakes = mistakes + 1
      const nextStreak = wrongStreak + 1
      setMistakes(nextMistakes)
      setWrongStreak(nextStreak)
      setFeedback('false')
      advance(hits, correctHolds, nextMistakes, nextStreak, pauses)
    }
  }, [phase, current, hits, correctHolds, mistakes, wrongStreak, pauses, advance])

  useEffect(() => {
    const onKey = (event) => {
      if (event.code === 'Space') {
        event.preventDefault()
        fire()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fire])

  function start() {
    startTimeRef.current = Date.now()
    reactedRef.current = false
    setTrials(buildTrials())
    setIndex(0)
    setHits(0)
    setCorrectHolds(0)
    setMistakes(0)
    setWrongStreak(0)
    setPauses(0)
    setFeedback(null)
    setSaveState('idle')
    setPhase('play')
  }

  const accuracy = Math.round(((hits + correctHolds) / TOTAL_TRIALS) * 100)

  return (
    <main className="min-h-dvh px-4 pb-12 pt-2 text-[#2F3033] sm:px-8">
      <div className="mx-auto w-full max-w-2xl">
        <AppHeader />

        <section className="np-card tc-page-enter mt-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold text-[#5E725F]">{t('redDisk.title')}</h1>
              <p className="mt-1 text-sm text-[#56585D]">{t('redDisk.subtitle')}</p>
            </div>
            {(phase === 'play' || phase === 'gap') && (
              <span className="np-badge">
                {t('common.roundOf', { current: index + 1, total: TOTAL_TRIALS })}
              </span>
            )}
          </div>

          {phase === 'intro' && (
            <div className="mt-5 space-y-4">
              <div className="np-inset space-y-2 p-4 text-sm text-[#2F3033]">
                <p>🎯 <strong>{t('redDisk.rule1')}</strong></p>
                <p>✋ <strong>{t('redDisk.rule2')}</strong></p>
                <p>⚡ <strong>{t('redDisk.rule3')}</strong></p>
              </div>
              <button type="button" onClick={start} className="np-btn np-btn-primary w-full py-3.5 text-lg">
                {t('game.start')}
              </button>
            </div>
          )}

          {phase === 'pause' && (
            <div className="mt-5">
              <BreathingPause
                seconds={20}
                onDone={() => {
                  setFeedback(null)
                  setIndex((prev) => prev + 1)
                  reactedRef.current = false
                  setPhase('play')
                }}
              />
            </div>
          )}

          {(phase === 'play' || phase === 'gap') && (
            <div className="mt-5 flex flex-col items-center">
              <div className="relative flex h-60 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#E0DBD0] bg-gradient-to-b from-[#FAF8F2] to-[#EFECE5]">
                {/* Subtle crosshair lines */}
                <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-[#6F5B7E]/15" />
                <div aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-[#6F5B7E]/15" />

                {phase === 'play' && current && (
                  <button
                    type="button"
                    aria-label="Disk target"
                    onClick={fire}
                    className="h-28 w-28 rounded-full border-4 shadow-xl transition-transform active:scale-90 sm:h-32 sm:w-32"
                    style={{
                      backgroundColor: current.hex,
                      borderColor: current.ring,
                      boxShadow: `0 0 28px ${current.hex}55`,
                    }}
                  />
                )}

                {muzzleFlash && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-10 h-10 w-10 rounded-full bg-[#FDE047]/80 blur-sm"
                  />
                )}

                {/* Minimal calm launcher silhouette at bottom */}
                <div
                  aria-hidden="true"
                  className={`absolute bottom-2 h-8 w-5 rounded-t-md bg-[#4C3D59] transition-transform ${
                    muzzleFlash ? 'translate-y-1.5' : ''
                  }`}
                />
              </div>

              <div className="mt-2 h-7 text-center text-sm font-bold">
                {feedback === 'hit' && <span className="text-[#1F8A64]">✓ {t('redDisk.hit')}</span>}
                {feedback === 'hold' && <span className="text-[#5E725F]">✓ {t('redDisk.hold')}</span>}
                {feedback === 'miss' && <span className="text-[#B54B4B]">{t('redDisk.miss')}</span>}
                {feedback === 'false' && <span className="text-[#B54B4B]">{t('redDisk.falseFire')}</span>}
              </div>

              <button
                type="button"
                onClick={fire}
                className="np-btn np-btn-primary mt-2 w-full max-w-xs py-4 text-lg tracking-wide active:scale-95"
              >
                🎯 {t('redDisk.fire')}
              </button>
              <p className="mt-2 text-xs text-[#56585D]">{t('redDisk.spaceHint')}</p>
            </div>
          )}

          {phase === 'finish' && (
            <div className="mt-6 text-center">
              <p className="text-4xl" aria-hidden="true">🎯</p>
              <h2 className="mt-2 text-2xl font-bold">{t('redDisk.finishTitle')}</h2>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="np-inset p-3">
                  <p className="text-xs text-[#56585D]">{t('common.accuracy')}</p>
                  <p className="text-xl font-bold text-[#5E725F]">{accuracy}%</p>
                </div>
                <div className="np-inset p-3">
                  <p className="text-xs text-[#56585D]">{t('redDisk.hits')}</p>
                  <p className="text-xl font-bold text-[#6F5B7E]">{hits}</p>
                </div>
                <div className="np-inset p-3">
                  <p className="text-xs text-[#56585D]">{t('redDisk.holds')}</p>
                  <p className="text-xl font-bold text-[#2F3033]">{correctHolds}</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-[#56585D]">
                {saveState === 'saving'
                  ? t('common.savingResult')
                  : saveState === 'saved'
                    ? t('common.resultSaved')
                    : saveState === 'error'
                      ? t('common.couldNotSave')
                      : ''}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={start} className="np-btn np-btn-primary px-5 py-2.5">
                  {t('common.tryAgain')}
                </button>
                <button type="button" onClick={() => navigate('/home')} className="np-btn px-5 py-2.5">
                  {t('common.backToHome')}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default RedDisk
