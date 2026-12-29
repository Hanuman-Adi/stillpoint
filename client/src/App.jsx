import { useState } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { getToken } from './api'
import { FloatingShapes } from './components/Accents'
import AppHeader from './components/AppHeader'
import ClickConfetti from './components/ClickConfetti'
import ReminderWatcher from './components/ReminderWatcher'
import GameHeaderContext from './GameHeaderContext'
import AfterTest from './pages/AfterTest'
import BeforeTest from './pages/BeforeTest'
import Breathing from './pages/Breathing'
import CalmMath from './pages/CalmMath'
import ChooseSkill from './pages/ChooseSkill'
import ColourFocus from './pages/ColourFocus'
import Dashboard from './pages/Dashboard'
import FrontPage from './pages/FrontPage'
import Home from './pages/Home'
import Login from './pages/Login'
import MarketBag from './pages/MarketBag'
import PatternRecall from './pages/PatternRecall'
import RedDisk from './pages/RedDisk'
import Register from './pages/Register'
import Research from './pages/Research'
import ReverseArrow from './pages/ReverseArrow'
import Share from './pages/Share'
import SteadyDiya from './pages/SteadyDiya'
import TowerStreams from './pages/TowerStreams'

function ProtectedRoute({ children, preserveDestination = false }) {
  const location = useLocation()
  if (!getToken()) {
    return (
      <Navigate
        to="/login"
        replace
        state={preserveDestination ? { from: location } : undefined}
      />
    )
  }

  return children
}

function AppLayout() {
  const location = useLocation()
  const isGame = location.pathname.startsWith('/games/')
  const [gameHeader, setGameHeader] = useState(null)
  const gameTheme = {
    '/games/red-disk': 'red-disk',
    '/games/reverse-arrow': 'reverse-arrow',
    '/games/calm-math': 'calm-math',
    '/games/steady-diya': 'steady-diya',
    '/games/pattern-recall': 'mirror-path',
    '/games/market-bag': 'market-bag',
    '/games/colour-focus': 'colour-focus',
    '/games/tower-streams': 'tower-streams',
  }[location.pathname]

  return (
    <GameHeaderContext.Provider value={{ gameHeader, setGameHeader }}>
      <div
        className="app-layout"
        data-game={isGame ? 'true' : 'false'}
        data-game-theme={gameTheme || ''}
      >
        <AppHeader gameHeader={gameHeader} />
        <div key={location.pathname} className="app-route-content">
          <Outlet />
        </div>
      </div>
    </GameHeaderContext.Provider>
  )
}

function App() {
  return (
    <BrowserRouter>
      <FloatingShapes />
      <ReminderWatcher />
      <ClickConfetti />
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<FrontPage />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/choose-skill"
            element={
              <ProtectedRoute>
                <ChooseSkill />
              </ProtectedRoute>
            }
          />
          <Route
            path="/before-test/:skill"
            element={
              <ProtectedRoute>
                <BeforeTest />
              </ProtectedRoute>
            }
          />
          <Route
            path="/after-test"
            element={
              <ProtectedRoute>
                <AfterTest />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games/red-disk"
            element={
              <ProtectedRoute>
                <RedDisk />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games/reverse-arrow"
            element={
              <ProtectedRoute>
                <ReverseArrow />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games/colour-focus"
            element={
              <ProtectedRoute>
                <ColourFocus />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games/tower-streams"
            element={
              <ProtectedRoute>
                <TowerStreams />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games/calm-math"
            element={
              <ProtectedRoute>
                <CalmMath />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games/steady-diya"
            element={
              <ProtectedRoute>
                <SteadyDiya />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games/pattern-recall"
            element={
              <ProtectedRoute>
                <PatternRecall />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games/market-bag"
            element={
              <ProtectedRoute>
                <MarketBag />
              </ProtectedRoute>
            }
          />
          <Route
            path="/breathing"
            element={
              <ProtectedRoute>
                <Breathing />
              </ProtectedRoute>
            }
          />
          <Route path="/research" element={<Research />} />
          <Route
            path="/share"
            element={
              <ProtectedRoute preserveDestination>
                <Share />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
