import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BreathingPause from '../components/BreathingPause'
import GameShell from '../components/GameShell'
import ReflectionQuestion from '../components/ReflectionQuestion'
import ProgressGraph from '../components/ProgressGraph'
import ResultCard from '../components/ResultCard'
import { TowerStreamsDemo } from '../components/GameDemos'
import HowToPlay from '../components/HowToPlay'
import { fetchGameSessions } from '../gameSessions'
import { isSoundMuted, onSoundMuteChange, playSound } from '../sounds'
import { useLanguage } from '../LanguageContext'
import { resetBreathingBreak } from '../gameBreathingBreaks'

const GAME_ID = 'tower-streams'

const TOWER_DIFFICULTIES = ['easy', 'medium', 'hard']

function difficultyFromHistory(sessions) {
  let level = 0
  let streak = ''
  let streakCount = 0

  for (const session of [...sessions].reverse()) {
    const outcome = session.accuracy === 100
      ? 'win'
      : session.accuracy === 0
        ? 'loss'
        : 'draw'

    if (outcome === 'draw') {
      streak = ''
      streakCount = 0
      continue
    }

    if (outcome !== streak) {
      streak = outcome
      streakCount = 0
    }
    streakCount += 1

    if (streakCount === 2) {
      level = Math.max(0, Math.min(TOWER_DIFFICULTIES.length - 1, level + (outcome === 'win' ? 1 : -1)))
      streakCount = 0
    }
  }

  return TOWER_DIFFICULTIES[level]
}

function TowerStreams() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [started, setStarted] = useState(false)
  const [pauseOpen, setPauseOpen] = useState(false)
  const [reflectionSessionId, setReflectionSessionId] = useState(null)
  const [startError, setStartError] = useState('')
  const [towerResult, setTowerResult] = useState(null)
  const frameRef = useRef(null)
  const initialStartRequestedRef = useRef(false)
  const startRequestPendingRef = useRef(false)

  async function sendNextMatch() {
    resetBreathingBreak(GAME_ID)
    const frame = frameRef.current?.contentWindow
    if (!frame || startRequestPendingRef.current) return

    startRequestPendingRef.current = true
    setTowerResult(null)
    setStartError('')
    try {
      const { sessions } = await fetchGameSessions('tower-streams')
      if (!Array.isArray(sessions)) throw new Error('Tower Streams history is unavailable.')
      if (frameRef.current?.contentWindow !== frame) return
      frame.postMessage({
        type: 'stillpoint:tower-start',
        level: difficultyFromHistory(sessions),
        muted: isSoundMuted(),
      }, window.location.origin)
    } catch (error) {
      setStartError(error.message || 'Could not load Tower Streams history. Please retry.')
    } finally {
      startRequestPendingRef.current = false
    }
  }

  useEffect(() => {
    function handleMessage(event) {
      if (event.origin !== window.location.origin || event.source !== frameRef.current?.contentWindow) return
      if (event.data?.type === 'stillpoint:tower-ready' && !initialStartRequestedRef.current) {
        initialStartRequestedRef.current = true
        void sendNextMatch()
      }
      if (event.data?.type === 'stillpoint:tower-play-again') void sendNextMatch()
      if (event.data?.type === 'stillpoint:tower-result-sound' && ['correct', 'wrong'].includes(event.data.sound)) {
        playSound(event.data.sound)
      }
      if (event.data?.type === 'stillpoint:tower-pause') setPauseOpen(true)
      if (event.data?.type === 'stillpoint:tower-reflection' && typeof event.data.sessionId === 'string') {
        setReflectionSessionId(event.data.sessionId)
      }
      if (event.data?.type === 'stillpoint:tower-reflection-reset') setReflectionSessionId(null)
      if (event.data?.type === 'stillpoint:tower-result') {
        setTowerResult({
          sessionId: event.data.sessionId,
          accuracy: event.data.accuracy,
          bestLevel: event.data.bestLevel,
          durationSec: event.data.durationSec,
          pauses: event.data.pauses,
        })
        setReflectionSessionId(event.data.sessionId)
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  useEffect(() => onSoundMuteChange(() => {
    frameRef.current?.contentWindow?.postMessage(
      { type: 'stillpoint:tower-sound', muted: isSoundMuted() },
      window.location.origin,
    )
  }), [])

  function resumeTower() {
    if (!frameRef.current?.contentWindow) return
    frameRef.current.contentWindow.postMessage(
      { type: 'stillpoint:tower-resume' },
      window.location.origin,
    )
    setPauseOpen(false)
  }

  return (
    <GameShell
      title="Tower Streams"
      round={started ? 'Live' : '—'}
      score="—"
      roundLabel={t('revArrow.trial')}
      scoreLabel={t('revArrow.score')}
      className="tc-bg-tower-streams px-4 text-[#2F3033] sm:px-5"
      animal="squirrel"
      animalPaused={started || pauseOpen}
    >
        {started ? (
          <div className="game-shell-content">
            {towerResult ? (
              <ResultCard
                gameId="tower-streams"
                score={towerResult.accuracy}
                level={towerResult.bestLevel}
                durationSec={towerResult.durationSec}
                pauses={towerResult.pauses}
                sessionId={towerResult.sessionId}
                saveStatus="saved"
                onPlayAgain={() => {
                  setTowerResult(null)
                  window.requestAnimationFrame(() => void sendNextMatch())
                }}
              />
            ) : (
              <iframe
                ref={frameRef}
                src="/tower/index.html?embed=1"
                title={t('tower.iframeTitle')}
                className="tower-streams-frame"
              />
            )}
            {startError && (
              <div role="alert" className="np-card mt-3 p-4 text-center text-sm text-[#8B2E2E]">
                <p>{startError}</p>
                <button type="button" onClick={() => void sendNextMatch()} className="np-btn mt-3 px-4 py-2">
                  Retry
                </button>
              </div>
            )}
          </div>
        ) : (
          <HowToPlay
            area="focus"
            accent="#087F59"
            eyebrow="Tower Streams"
            titleKey="tower.intro"
            stepKeys={['tower.how.1', 'tower.how.2', 'tower.how.3']}
            demo={<TowerStreamsDemo />}
            onStart={() => {
              resetBreathingBreak(GAME_ID)
              setStarted(true)
            }}
            onClose={() => navigate('/home')}
          />
        )}
      {pauseOpen && <BreathingPause seconds={20} recovery gameId={GAME_ID} onDone={resumeTower} />}
    </GameShell>
  )
}

export default TowerStreams
