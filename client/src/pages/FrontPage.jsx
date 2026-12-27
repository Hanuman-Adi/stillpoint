import { Link } from 'react-router-dom'
import { getToken } from '../api'

const primaryButton =
  'block w-full flex-1 rounded-xl bg-teal-500 px-4 py-3 text-center font-semibold text-slate-950 transition hover:bg-teal-400'
const secondaryButton =
  'block w-full flex-1 rounded-xl border border-slate-700 px-4 py-3 text-center font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900'

function FrontPage() {
  const loggedIn = Boolean(getToken())

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12 text-slate-100">
      <section className="w-full max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-teal-400">
          Think Calm
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          Find a little calm in your day.
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-base leading-7 text-slate-400">
          Take a pause, slow down, and make space for a quieter mind.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {loggedIn ? (
            <Link to="/home" className={primaryButton}>
              Go to home
            </Link>
          ) : (
            <>
              <Link to="/register" className={primaryButton}>
                Get started
              </Link>
              <Link to="/login" className={secondaryButton}>
                Log in
              </Link>
            </>
          )}
        </div>
      </section>
    </main>
  )
}

export default FrontPage
