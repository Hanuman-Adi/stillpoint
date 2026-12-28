import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getLanguage, saveLanguage, translate } from './translations'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => getLanguage())

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLanguage = useCallback((next) => {
    const normalized = saveLanguage(next)
    setLangState(normalized)
  }, [])

  const t = useCallback((key, params) => translate(lang, key, params), [lang])

  const value = useMemo(() => ({ lang, setLanguage, t }), [lang, setLanguage, t])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  return useContext(LanguageContext)
}
