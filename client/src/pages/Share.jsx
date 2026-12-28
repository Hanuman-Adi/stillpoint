import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import { useLanguage } from '../LanguageContext'
import { MOOD_OPTIONS } from '../moods'
import { classifyShareMessage } from '../shareLogic'

const REPLY_KEYS = {
  danger: 'share.reply.danger',
  negative: 'share.reply.negative',
  positive: 'share.reply.positive',
  unclear: 'share.reply.unclear',
}

const MOOD_CHIP_STYLES = {
  calm: 'border-[#B8D8C2] bg-[#E6F4EA] text-[#1E5631] hover:bg-[#D2EBD9]',
  okay: 'border-[#B9D5EE] bg-[#E8F2FC] text-[#1E4B78] hover:bg-[#D4E7FA]',
  frustrated: 'border-[#F2C1B8] bg-[#FCEAE6] text-[#8A3122] hover:bg-[#F9D6CE]',
}

const CONFETTI_BITS = [
  { color: '#7654DB', x: '17px', y: '-24px', rotate: '95deg' },
  { color: '#E26A00', x: '-8px', y: '-30px', rotate: '-55deg' },
  { color: '#3F7A52', x: '29px', y: '-7px', rotate: '135deg' },
  { color: '#CF1F6B', x: '-25px', y: '-16px', rotate: '70deg' },
  { color: '#1F64B0', x: '4px', y: '-38px', rotate: '-110deg' },
  { color: '#D95300', x: '-15px', y: '-37px', rotate: '145deg' },
]

function Share() {
  const { t } = useLanguage()
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [hasSafetyMessage, setHasSafetyMessage] = useState(false)
  const nextId = useRef(0)
  const conversationRef = useRef(null)

  useEffect(() => {
    const conversation = conversationRef.current
    if (conversation) conversation.scrollTop = conversation.scrollHeight
  }, [messages])

  function sendText(rawText) {
    const text = rawText.trim()
    if (!text) return

    const category = classifyShareMessage(text)
    if (category === 'danger') setHasSafetyMessage(true)
    setMessages((previous) => [
      ...previous,
      { id: nextId.current++, role: 'user', text },
      { id: nextId.current++, role: 'assistant', category, replyKey: REPLY_KEYS[category] },
    ])
    setDraft('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendText(draft)
  }

  function clearConversation() {
    setMessages([])
    setDraft('')
  }

  return (
    <main className="tc-home-background relative z-10 min-h-dvh px-4 pb-8 pt-1 text-[var(--tc-charcoal)] sm:px-6">
      <div className="mx-auto w-full max-w-[1140px]">
        <AppHeader />
        <section className="mx-auto mt-4 w-full max-w-3xl">
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#5B32C9]">{t('share.subtitle')}</p>
              <h1 className="mt-1 text-3xl font-extrabold text-[#3A2382] sm:text-4xl">
                {t('share.title')}
              </h1>
            </div>
            <button
              type="button"
              onClick={clearConversation}
              className="np-btn shrink-0 px-4 py-2 text-sm font-bold"
            >
              {t('share.clear')}
            </button>
          </header>

          <div className="sticky top-2 z-20 mt-4">
            <p className="rounded-2xl border border-[#D8CCFA] bg-[#F8F5FF] px-4 py-3 text-sm leading-relaxed text-[#3A2382]">
              {t('share.privacy')}
            </p>
            {hasSafetyMessage && (
              <aside
                role="alert"
                aria-live="assertive"
                className="mt-3 rounded-2xl border-2 border-[#B54B4B] bg-[#FFF9F7] p-4 text-[#512B2B] shadow-md sm:p-5"
              >
                <h2 className="text-base font-extrabold">{t('share.safety.title')}</h2>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <a
                    href="tel:14416"
                    className="rounded-xl border border-[#E6C9C1] bg-white px-3 py-3 text-sm font-bold leading-relaxed text-[#512B2B] underline decoration-[#B54B4B] underline-offset-2"
                  >
                    {t('share.safety.tele')}
                  </a>
                  <a
                    href="tel:112"
                    className="rounded-xl border border-[#E6C9C1] bg-white px-3 py-3 text-sm font-bold leading-relaxed text-[#512B2B] underline decoration-[#B54B4B] underline-offset-2"
                  >
                    {t('share.safety.emergency')}
                  </a>
                  <p className="rounded-xl border border-[#E6C9C1] bg-white px-3 py-3 text-sm font-bold leading-relaxed">
                    {t('share.safety.trusted')}
                  </p>
                </div>
              </aside>
            )}
          </div>

          <section className="np-card mt-4 p-3 sm:p-5">
            <div
              ref={conversationRef}
              role="log"
              aria-label={t('share.conversation')}
              aria-live="polite"
              className="min-h-[190px] max-h-[45dvh] space-y-3 overflow-y-auto rounded-2xl bg-[#FBF9FF] p-3 sm:p-4"
            >
              {messages.length === 0 && (
                <p className="max-w-[85%] rounded-2xl rounded-tl-md border border-[#E4D9FC] bg-white px-4 py-3 text-sm leading-relaxed text-[#50475D]">
                  {t('share.welcome')}
                </p>
              )}
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'user' ? (
                    <div className="max-w-[88%] rounded-2xl rounded-tr-md bg-[#EAE1FF] px-4 py-3 text-sm leading-relaxed text-[#3A2382]">
                      <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#6A52A7]">
                        {t('share.you')}
                      </p>
                      <p className="whitespace-pre-wrap break-words">{message.text}</p>
                    </div>
                  ) : (
                    <div className="share-reply-bubble relative max-w-[90%] rounded-2xl rounded-tl-md border border-[#E4D9FC] bg-white px-4 py-3 text-sm leading-relaxed text-[#40384B]">
                      <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#6A52A7]">
                        {t('share.assistant')}
                      </p>
                      <p>{t(message.replyKey)}</p>
                      {message.category === 'negative' && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Link
                            to="/breathing"
                            className="rounded-full border border-[#B8D8C2] bg-[#E6F4EA] px-3 py-1.5 text-xs font-bold text-[#1E5631] underline underline-offset-2"
                          >
                            {t('share.breathingLink')}
                          </Link>
                          <span className="rounded-full border border-[#D8CCFA] bg-[#F8F5FF] px-3 py-1.5 text-xs font-semibold text-[#3A2382]">
                            {t('share.trustedLink')}
                          </span>
                        </div>
                      )}
                      {message.category === 'positive' && !hasSafetyMessage && (
                        <div className="share-confetti" aria-hidden="true">
                          {CONFETTI_BITS.map((bit, index) => (
                            <span
                              key={`${message.id}-${index}`}
                              className="share-confetti-bit"
                              style={{
                                '--share-confetti-color': bit.color,
                                '--share-confetti-x': bit.x,
                                '--share-confetti-y': bit.y,
                                '--share-confetti-rotate': bit.rotate,
                                animationDelay: `${index * 35}ms`,
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {!hasSafetyMessage && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-bold text-[#625A6D]">{t('share.moodPrompt')}</p>
                <div className="grid grid-cols-3 gap-2">
                  {MOOD_OPTIONS.map((mood) => (
                    <button
                      key={mood.value}
                      type="button"
                      onClick={() => sendText(t('share.moodMessage', { mood: t(`mood.${mood.value}`) }))}
                      className={`inline-flex min-h-[42px] items-center justify-center gap-1 rounded-full border px-2 py-2 text-xs font-bold sm:text-sm ${MOOD_CHIP_STYLES[mood.tone]}`}
                    >
                      <span aria-hidden="true">{mood.emoji}</span>
                      <span>{t(`mood.${mood.value}`)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="share-compose mt-4 flex items-end gap-2">
              <label className="sr-only" htmlFor="share-message">{t('share.placeholder')}</label>
              <textarea
                id="share-message"
                rows="2"
                maxLength={2000}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={t('share.placeholder')}
                className="min-h-[52px] min-w-0 flex-1 resize-y rounded-2xl px-4 py-3 text-sm leading-relaxed"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="np-btn np-btn-primary min-h-[52px] shrink-0 px-4 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t('share.send')}
              </button>
            </form>
          </section>
          <style>{`
        @keyframes share-confetti-burst {
          0% { opacity: 0; transform: translate(0, 0) rotate(0) scale(.6); }
          15% { opacity: 1; }
          100% {
            opacity: 0;
            transform: translate(var(--share-confetti-x), var(--share-confetti-y)) rotate(var(--share-confetti-rotate)) scale(.85);
          }
        }
        .share-reply-bubble { overflow: visible; }
        .share-confetti { position: absolute; top: 0; right: 0; pointer-events: none; }
        .share-confetti-bit {
          position: absolute;
          top: 0;
          right: 0;
          width: 6px;
          height: 9px;
          border-radius: 2px;
          background: var(--share-confetti-color);
          animation: share-confetti-burst 850ms ease-out both;
        }
        @media (prefers-reduced-motion: reduce) {
          .share-confetti-bit { animation: none; display: none; }
        }
        @media (max-width: 640px) {
          .share-compose {
            position: sticky;
            bottom: 8px;
            z-index: 10;
            border: 1px solid rgba(228, 217, 252, 0.9);
            border-radius: 18px;
            background: rgba(255, 253, 249, 0.96);
            box-shadow: 0 8px 22px rgba(58, 35, 130, 0.1);
            padding: 8px;
            backdrop-filter: blur(10px);
          }
        }
      `}</style>
        </section>
      </div>
    </main>
  )
}

export default Share
