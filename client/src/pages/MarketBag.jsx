import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BreathingPause from '../components/BreathingPause'
import HowToPlay from '../components/HowToPlay'
import ReflectionQuestion from '../components/ReflectionQuestion'
import { saveGameResult } from '../gameSessions'
import { playSound } from '../sounds'
import { useLanguage } from '../LanguageContext'

const ITEMS = [
  { id: 'mango', icon: '🥭', en: 'Mango', mr: 'आंबा' },
  { id: 'book', icon: '📘', en: 'Book', mr: 'पुस्तक' },
  { id: 'key', icon: '🔑', en: 'Key', mr: 'किल्ली' },
  { id: 'lamp', icon: '🪔', en: 'Lamp', mr: 'दिवा' },
  { id: 'cup', icon: '☕', en: 'Cup', mr: 'कप' },
  { id: 'flower', icon: '🌸', en: 'Flower', mr: 'फूल' },
  { id: 'leaf', icon: '🍃', en: 'Leaf', mr: 'पान' },
  { id: 'bell', icon: '🔔', en: 'Bell', mr: 'घंटा' },
  { id: 'apple', icon: '🍎', en: 'Apple', mr: 'सफरचंद' },
  { id: 'bag', icon: '👜', en: 'Bag', mr: 'पिशवी' },
  { id: 'umbrella', icon: '☂️', en: 'Umbrella', mr: 'छत्री' },
  { id: 'star', icon: '⭐', en: 'Star', mr: 'तारा' },
]

const TOTAL_ROUNDS = 4

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildRound(roundNum) {
  const targetCount = Math.min(2 + roundNum, 6) // 3, 4, 5, 6 items
  const shelfCount = Math.min(targetCount * 2, ITEMS.length) // 6, 8, 10, 12
  const pool = shuffle(ITEMS)
  const targets = pool.slice(0, targetCount)
  const shelf = shuffle(pool.slice(0, shelfCount))
  return { targets, shelf, showSeconds: 4 + Math.floor(targetCount / 2) }
}

function MarketBag() {
  const navigate = useNavigate()
  const { lang, t } = useLanguage()
  const startTimeRef = useRef(Date.now())

  const [roundNum, setRoundNum] = useState(1)
  const [round, setRound] = useState(() => buildRound(1))
  const [phase, setPhase] = useState('intro') // intro | show | pick | feedback | pause | finish
  const [timeLeft, setTimeLeft] = useState(round.showSeconds)
  const [picked, setPicked] = useState([])
  const [scores, setScores] = useState([])
  const [roundResults, setRoundResults] = useState([])
  const [wrongStreak, setWrongStreak] = useState(0)
  const [pauses, setPauses] = useState(0)
  const [saveState, setSaveState] = useState('idle')
  const [sessionId, setSessionId] = useState(null)

  useEffect(() => {
    if (phase !== 'show') return undefined
    setTimeLeft(round.showSeconds)
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id)
          setPhase('pick')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [phase, round])

  const targetIds = new Set(round.targets.map((item) => item.id))

  function togglePick(id) {
    if (phase !== 'pick') return
    setPicked((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id)
      if (prev.length >= round.targets.length) return prev
      return [...prev, id]
    })
  }

  function checkAnswer() {
    const correct = picked.filter((id) => targetIds.has(id)).length
    const roundAcc = Math.round((correct / round.targets.length) * 100)
    const itemResults = [
      ...round.targets.map((item) => ({ item, correct: picked.includes(item.id) })),
      ...round.shelf
        .filter((item) => picked.includes(item.id) && !targetIds.has(item.id))
        .map((item) => ({ item, correct: false })),
    ]
    setRoundResults((previous) => [...previous, { round: roundNum, items: itemResults }])
    playSound(roundAcc === 100 ? 'correct' : 'wrong')
    const nextScores = [...scores, roundAcc]
    setScores(nextScores)

    if (roundAcc < 100 && wrongStreak + 1 >= 2 && roundNum < TOTAL_ROUNDS) {
      setWrongStreak(0)
      setPauses((p) => p + 1)
      setPhase('pause')
    } else {
      setWrongStreak(roundAcc < 100 ? wrongStreak + 1 : 0)
      setPhase('feedback')
    }
  }

  async function nextRound() {
    if (roundNum >= TOTAL_ROUNDS) {
      playSound('win')
      setPhase('finish')
      setSaveState('saving')
      const avg = Math.round(scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length))
      const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
      try {
        const saved = await saveGameResult({
          game: 'market-bag',
          accuracy: avg,
          bestLevel: Math.max(1, scores.filter((s) => s === 100).length || 1),
          durationSec,
          pauses,
        })
        setSessionId(saved?.session?.id ?? null)
        setSaveState('saved')
      } catch {
        setSaveState('error')
      }
      return
    }
    const nextNum = roundNum + 1
    setRoundNum(nextNum)
    setRound(buildRound(nextNum))
    setPicked([])
    setPhase('show')
  }

  const labelOf = (item) => (lang === 'mr' ? item.mr : item.en)
  const latestScore = scores[scores.length - 1] ?? 0
  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length))

  return (
    <main className="tc-game-screen tc-bg-market-bag min-h-dvh px-4 pb-4 pt-1 text-[#2F3033] sm:px-6 sm:pt-2">
      <div className="mx-auto w-full max-w-2xl">

        <section className="np-card tc-page-enter mt-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold">{t('market.title')}</h1>
              <p className="mt-1 text-sm text-[#56585D]">{t('market.subtitle')}</p>
            </div>
            <span className="np-badge">
              {t('common.roundOf', { current: roundNum, total: TOTAL_ROUNDS })}
            </span>
          </div>

          {phase === 'pause' && (
            <div className="mt-3">
              <BreathingPause seconds={20} recovery onDone={nextRound} />
            </div>
          )}

          {phase === 'intro' && (
            <HowToPlay
              area="memory"
              accent="#D94325"
              eyebrow={t('market.title')}
              titleKey="market.subtitle"
              stepKeys={[
                'market.subtitle',
                'market.readyNow',
                'market.check',
              ]}
              onStart={() => setPhase('show')}
              onClose={() => navigate('/home')}
            />
          )}

          {phase === 'show' && (
            <div className="mt-5 text-center">
              <p className="text-sm font-semibold text-[#6F5B7E]">
                {t('market.memorize', { seconds: timeLeft })}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {round.targets.map((item) => (
                  <div
                    key={item.id}
                    className="np-inset flex flex-col items-center justify-center p-4"
                  >
                    <span className="text-4xl" aria-hidden="true">{item.icon}</span>
                    <span className="mt-1 text-base font-semibold">{labelOf(item)}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setPhase('pick')}
                className="np-btn mt-5 px-5 py-2 text-sm"
              >
                {t('market.readyNow')}
              </button>
            </div>
          )}

          {phase === 'pick' && (
            <div className="mt-5">
              <p className="text-center text-sm font-semibold text-[#56585D]">
                {t('market.pickPrompt', {
                  count: round.targets.length,
                  picked: picked.length,
                })}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {round.shelf.map((item) => {
                  const selected = picked.includes(item.id)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => togglePick(item.id)}
                      className={`flex flex-col items-center justify-center rounded-xl border-2 p-3 transition ${
                        selected
                          ? 'border-[#6F5B7E] bg-[#EEE8F2]'
                          : 'border-[#E0DBD0] bg-white hover:border-[#6F5B7E]/50'
                      }`}
                    >
                      <span className="text-3xl" aria-hidden="true">{item.icon}</span>
                      <span className="mt-1 text-sm font-semibold">{labelOf(item)}</span>
                    </button>
                  )
                })}
              </div>
              <button
                type="button"
                disabled={picked.length !== round.targets.length}
                onClick={checkAnswer}
                className="np-btn np-btn-primary mt-5 w-full px-5 py-3 disabled:opacity-50"
              >
                {t('market.check')}
              </button>
            </div>
          )}

          {phase === 'feedback' && (
            <div className="mt-5 text-center">
              <p className="text-lg font-bold text-[#6F5B7E]">
                {latestScore === 100
                  ? t('market.perfect')
                  : t('market.roundScore', { score: latestScore })}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {round.targets.map((item) => {
                  const hit = picked.includes(item.id)
                  return (
                    <span
                      key={item.id}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${
                        hit ? 'bg-[#E6EEE7] text-[#2F3033]' : 'bg-[#FDF0F0] text-[#8B2E2E]'
                      }`}
                    >
                      {item.icon} {labelOf(item)} {hit ? '✓' : '×'}
                    </span>
                  )
                })}
              </div>
              <button
                type="button"
                onClick={nextRound}
                className="np-btn np-btn-primary mt-5 px-6 py-2.5"
              >
                {roundNum >= TOTAL_ROUNDS ? t('common.finish') : t('common.next')}
              </button>
            </div>
          )}

          {phase === 'finish' && (
            <div className="mt-5 rounded-3xl border border-[#D8C8E2] bg-white p-4 text-center shadow-sm sm:p-6">
              <p className="text-4xl" aria-hidden="true">🛍️</p>
              <h2 className="mt-1 text-3xl font-bold text-[#493B54]">{t('market.resultTitle')}</h2>
              <div className="mt-3 rounded-2xl bg-[#F1EAF5] px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6F5B7E]">
                  {t('common.accuracy')}
                </p>
                <p className="mt-1 text-6xl font-extrabold leading-none text-[#6F5B7E] sm:text-7xl">
                  {avgScore}<span className="text-3xl">%</span>
                </p>
              </div>
              <div className="mt-3 grid gap-2">
                <div className="np-inset p-2.5">
                  <p className="text-xs text-[#56585D]">{t('common.pauses')}</p>
                  <p className="text-lg font-bold text-[#2F3033]">{pauses}</p>
                </div>
              </div>
              <div className="mt-4 space-y-3 text-left">
                {roundResults.map((result) => (
                  <div key={result.round} className="rounded-2xl border border-[#E5DCEB] bg-[#FCFAFD] p-3">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#6F5B7E]">
                      {t('common.roundOf', { current: result.round, total: TOTAL_ROUNDS })}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {result.items.map(({ item, correct }) => (
                        <span
                          key={item.id}
                          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold sm:text-base ${
                            correct
                              ? 'border-[#B8D8C2] bg-[#E6F4EA] text-[#1E5631]'
                              : 'border-[#F2C1B8] bg-[#FCEAE6] text-[#8A3122]'
                          }`}
                        >
                          <span className="text-xl" aria-hidden="true">{item.icon}</span>
                          <span>{labelOf(item)}</span>
                          <span className={`text-lg font-black ${correct ? 'text-[#2E7D4F]' : 'text-[#C64738]'}`}>
                            {correct ? '✓' : '×'}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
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
              <ReflectionQuestion sessionId={sessionId} />
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={saveState === 'saving'}
                  onClick={() => {
                    setRoundNum(1)
                    setRound(buildRound(1))
                    setPicked([])
                    setScores([])
                    setRoundResults([])
                    setWrongStreak(0)
                    setPauses(0)
                    setSaveState('idle')
                    setSessionId(null)
                    startTimeRef.current = Date.now()
                    setPhase('show')
                  }}
                  className="np-btn px-5 py-3"
                >
                  {t('common.tryAgain')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/home')}
                  className="np-btn np-btn-primary min-h-14 px-5 py-3 text-lg"
                >
                  {t('common.finish')}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default MarketBag
