import { useEffect, useRef, useState } from 'react'

const ANIMALS = {
  monkey: { label: 'Monkey', action: 'somersault', src: '/animals/monkey.png' },
  crab: { label: 'Crab', action: 'scuttle backwards' },
  owl: { label: 'Owl', action: 'blink and tilt its head', src: '/animals/owl.png' },
  turtle: { label: 'Turtle', action: 'hide and peek out', src: '/animals/turtle.png' },
  peacock: { label: 'Peacock', action: 'open its feathers' },
  elephant: { label: 'Elephant', action: 'lift its trunk', src: '/animals/elephant.png' },
  chameleon: { label: 'Chameleon', action: 'change colour' },
  squirrel: { label: 'Squirrel', action: 'jump with an acorn', src: '/animals/squirrel.png' },
}

function CrabArt() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M18 33 8 25l2-7 9 2 7 9m20 4 10-8-2-7-9 2-7 9" fill="#F28C63" stroke="#9D4B42" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M17 43 9 50m12-5-3 9m29-11 8 7m-12-5 3 9" fill="none" stroke="#9D4B42" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="32" cy="38" rx="19" ry="15" fill="#F28C63" stroke="#9D4B42" strokeWidth="2.5" />
      <path d="M23 23v-7m18 7v-7" stroke="#9D4B42" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="23" cy="14" r="4" fill="#FFF8EC" stroke="#9D4B42" strokeWidth="2" />
      <circle cx="41" cy="14" r="4" fill="#FFF8EC" stroke="#9D4B42" strokeWidth="2" />
      <circle cx="24" cy="14" r="1.5" fill="#2F3033" />
      <circle cx="40" cy="14" r="1.5" fill="#2F3033" />
      <path d="M28 40q4 4 8 0" fill="none" stroke="#9D4B42" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function PeacockArt() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <g className="game-animal-peacock-fan">
        <path d="M32 43Q9 35 9 13q14 1 23 25Q30 12 32 7q8 17 1 31 12-24 23-25 1 22-22 30" fill="#3C9C86" stroke="#22766F" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="13" cy="16" r="3" fill="#E8C968" />
        <circle cx="32" cy="11" r="3" fill="#E8C968" />
        <circle cx="51" cy="16" r="3" fill="#E8C968" />
        <circle cx="22" cy="21" r="2.5" fill="#6F5B7E" />
        <circle cx="42" cy="21" r="2.5" fill="#6F5B7E" />
      </g>
      <path d="M32 39v9" stroke="#22766F" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="32" cy="48" rx="9" ry="11" fill="#287F7A" />
      <circle cx="32" cy="35" r="6" fill="#287F7A" />
      <path d="m37 35 7 2-7 2" fill="#E8C968" />
      <circle cx="34" cy="34" r="1.2" fill="#FFF8EC" />
      <path d="M29 56v4m7-4v4" stroke="#E8C968" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function ChameleonArt() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M19 38c-12 0-13 16-2 16 8 0 7-10 1-9-3 1-2 4 0 4" fill="none" stroke="#5B9B68" strokeWidth="5" strokeLinecap="round" />
      <path d="M20 31 15 24m14 7-1-9m14 10 5-7m-4 18 7 4" fill="none" stroke="#4D865C" strokeWidth="4" strokeLinecap="round" />
      <path d="M18 29q3-9 16-8 12 1 14 12l-3 12q-3 8-17 6-13-2-14-12 0-6 4-10Z" fill="#72B96F" stroke="#417D55" strokeWidth="2.5" />
      <path d="M18 32q-6 1-7 6 6 1 10-2" fill="#E99A64" stroke="#417D55" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="39" cy="29" r="7" fill="#FFF8EC" stroke="#417D55" strokeWidth="2" />
      <circle cx="41" cy="29" r="2.5" fill="#2F3033" />
      <path d="M23 43q10 6 18 1" fill="none" stroke="#417D55" strokeWidth="2" strokeLinecap="round" />
      <path d="m25 25 2-3m6 2 1-3m6 5 2-2" stroke="#FFF8EC" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function AnimalArt({ animal }) {
  if (animal === 'crab') return <CrabArt />
  if (animal === 'peacock') return <PeacockArt />
  if (animal === 'chameleon') return <ChameleonArt />

  const { label, src } = ANIMALS[animal]
  return <img src={src} alt="" draggable="false" loading="lazy" decoding="async" data-animal-label={label} />
}

export default function GameAnimal({ animal, paused = false }) {
  const [reacting, setReacting] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const timerRef = useRef(null)
  const frameRef = useRef(null)
  const config = ANIMALS[animal]

  if (!config) throw new Error(`Unknown game animal: ${animal}`)

  useEffect(() => {
    const updateDialogState = () => {
      setDialogOpen(Boolean(document.querySelector('[role="dialog"][aria-modal="true"], dialog[open]')))
    }

    updateDialogState()
    const observer = new MutationObserver(updateDialogState)
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-modal', 'open', 'role'],
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => () => {
    window.clearTimeout(timerRef.current)
    window.cancelAnimationFrame(frameRef.current)
  }, [])

  function react() {
    window.clearTimeout(timerRef.current)
    window.cancelAnimationFrame(frameRef.current)
    setReacting(false)
    frameRef.current = window.requestAnimationFrame(() => setReacting(true))
    timerRef.current = window.setTimeout(() => setReacting(false), 1100)
  }

  return (
    <button
      type="button"
      className={`game-animal${paused ? ' is-paused' : ''}${dialogOpen ? ' has-dialog' : ''}`}
      onClick={react}
      aria-label={`${config.label}; click to ${config.action}`}
    >
      <span className={`game-animal-art game-animal-art-${animal}${reacting ? ' is-reacting' : ''}`}>
        <AnimalArt animal={animal} />
        {animal === 'squirrel' && (
          <svg className="game-animal-acorn" viewBox="0 0 20 24" aria-hidden="true">
            <path d="M4 10q1-6 6-6t6 6q2 8-6 11-8-3-6-11Z" fill="#A8683D" stroke="#75472D" strokeWidth="1.5" />
            <path d="M3 9q1-4 7-4t7 4l-2 2H5Z" fill="#7E694A" stroke="#594B38" strokeWidth="1.5" />
            <path d="M10 4V2" stroke="#594B38" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}
      </span>
    </button>
  )
}
