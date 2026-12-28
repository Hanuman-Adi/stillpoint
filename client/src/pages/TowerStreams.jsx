import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader'

function TowerStreams() {
  return (
    <main className="flex h-[100dvh] flex-col overflow-hidden bg-slate-950 px-5 py-4 text-slate-100 sm:py-6">
      <div className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col">
        <AppHeader researchId="tower-streams" />

        <div className="mt-3 flex items-center">
          <Link
            to="/home"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
          >
            <span aria-hidden="true">←</span> Back
          </Link>
        </div>

        <div className="mt-3 min-h-0 flex-1 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl">
          <iframe
            src="/tower/index.html?embed=1"
            title="Tower Streams"
            className="block h-full w-full border-0"
          />
        </div>
      </div>
    </main>
  )
}

export default TowerStreams
