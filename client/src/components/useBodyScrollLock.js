import { useEffect } from 'react'

let lockCount = 0
let previousBodyOverflow = ''
let previousBodyPaddingRight = ''
let previousRootOverflow = ''

export default function useBodyScrollLock(enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined

    const body = document.body
    const root = document.documentElement

    if (lockCount === 0) {
      previousBodyOverflow = body.style.overflow
      previousBodyPaddingRight = body.style.paddingRight
      previousRootOverflow = root.style.overflow
      const scrollbarWidth = window.innerWidth - root.clientWidth
      if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`
      body.style.overflow = 'hidden'
      root.style.overflow = 'hidden'
    }

    lockCount += 1
    return () => {
      lockCount -= 1
      if (lockCount === 0) {
        body.style.overflow = previousBodyOverflow
        body.style.paddingRight = previousBodyPaddingRight
        root.style.overflow = previousRootOverflow
      }
    }
  }, [enabled])
}
