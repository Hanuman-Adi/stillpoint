import { Link } from 'react-router-dom'
import { RESEARCH_DISCLAIMER, RESEARCH_SECTIONS } from '../researchContent'

function Research() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:py-12">
      <div className="mx-auto w-full max-w-2xl">
        <header className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="text-sm font-semibold uppercase tracking-[0.25em] text-teal-400"
          >
            Think Calm
          </Link>
          <Link
            to="/home"
            className="rounded-lg border border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
          >
            Back to home
          </Link>
        </header>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
            Research
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Background notes
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-300">
            Short notes on the background for each activity in Think Calm.
          </p>

          <p className="mt-6 rounded-xl border border-amber-400/25 bg-amber-400/10 p-4 text-sm leading-6 text-amber-100">
            {RESEARCH_DISCLAIMER}
          </p>

          <nav aria-label="Research sections" className="mt-5 flex flex-wrap gap-2">
            {RESEARCH_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-full border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:border-teal-400 hover:text-teal-200"
              >
                {section.title}
              </a>
            ))}
          </nav>

          <div className="mt-6 space-y-4">
            {RESEARCH_SECTIONS.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className="scroll-mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-5"
              >
                <h2 className="text-xl font-semibold text-teal-200">{section.title}</h2>
                <div className="mt-2 space-y-2 text-sm leading-6 text-slate-300">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

export default Research
