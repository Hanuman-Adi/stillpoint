import { Link, useNavigate } from 'react-router-dom'
import { clearToken } from '../api'
import ResearchInfoButton from './ResearchInfoButton'

function AppHeader({ researchId, onInfoOpenChange }) {
  const navigate = useNavigate()

  function handleLogout() {
    clearToken()
    navigate('/', { replace: true })
  }

  return (
    <header className="flex items-center justify-between gap-4">
      <Link
        to="/home"
        className="text-sm font-semibold uppercase tracking-[0.25em] text-teal-400"
      >
        Think Calm
      </Link>
      <div className="flex items-center gap-2">
        {researchId && (
          <ResearchInfoButton sectionId={researchId} onOpenChange={onInfoOpenChange} />
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
        >
          Log out
        </button>
      </div>
    </header>
  )
}

export default AppHeader
