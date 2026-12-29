import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BreathingPause from '../components/BreathingPause'
import ReflectionQuestion from '../components/ReflectionQuestion'
import { TowerStreamsDemo } from '../components/GameDemos'
import HowToPlay from '../components/HowToPlay'
import { playSound } from '../sounds'
import { useLanguage } from '../LanguageContext'

function TowerStreams() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [started, setStarted] = useState(false)
  const [pauseOpen, setPauseOpen] = useState(false)
  const [reflectionSessionId, setReflectionSessionId] = useState(null)
  const frameRef = useRef(null)

  useEffect(() => {
    function handleMessage(event) {
      if (event.origin !== window.location.origin || event.source !== frameRef.current?.contentWindow) return
      if (event.data?.type === 'stillpoint:tower-result-sound' && ['correct', 'wrong'].includes(event.data.sound)) {
        playSound(event.data.sound)
      }
      if (event.data?.type === 'stillpoint:tower-pause') setPauseOpen(true)
      if (event.data?.type === 'stillpoint:tower-reflection' && typeof event.data.sessionId === 'string') {
        setReflectionSessionId(event.data.sessionId)
      }
      if (event.data?.type === 'stillpoint:tower-reflection-reset') setReflectionSessionId(null)
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  function resumeTower() {
    if (!frameRef.current?.contentWindow) return
    frameRef.current.contentWindow.postMessage(
      { type: 'stillpoint:tower-resume' },
      window.location.origin,
    )
    setPauseOpen(false)
  }

  return (
    <main className="tc-game-screen tc-bg-tower-streams flex min-h-dvh flex-col px-4 pb-4 pt-1 text-[#2F3033] sm:px-5 sm:pt-2">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col lg:max-w-5xl">

        {started ? (
          <div className="flex flex-1 flex-col">
            <div className="np-card mt-3 h-[min(72dvh,760px)] min-h-[360px] flex-1 overflow-hidden">
              <iframe
                ref={frameRef}
                src="/tower/index.html?embed=1"
                title={t('tower.iframeTitle')}
                className="block h-full w-full border-0"
              />
            </div>
            {reflectionSessionId && (
              <ReflectionQuestion
                key={reflectionSessionId}
                sessionId={reflectionSessionId}
              />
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
            onStart={() => setStarted(true)}
            onClose={() => navigate('/home')}
          />
        )}
      </div>
      {pauseOpen && <BreathingPause seconds={20} recovery onDone={resumeTower} />}
    </main>
  )
}

export default TowerStreams
