import { createContext, useContext, useEffect, useState } from 'react'
import { trackEvent } from './utils/analytics.js'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('mysamvidhan-language') === 'mr' ? 'mr' : 'en' }
    catch { return 'en' }
  })

  useEffect(() => {
    document.documentElement.lang = language === 'mr' ? 'mr' : 'en'
    try { localStorage.setItem('mysamvidhan-language', language) } catch { /* Storage can be unavailable in private browsing. */ }
  }, [language])

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const value = useContext(LanguageContext)
  if (!value) throw new Error('useLanguage must be used inside LanguageProvider')
  return value
}

export function LanguageSwitch() {
  const { language, setLanguage } = useLanguage()
  function chooseLanguage(nextLanguage) {
    if (nextLanguage === language) return
    trackEvent('language_switch', { from_language: language, to_language: nextLanguage })
    setLanguage(nextLanguage)
  }
  return <div className="language-switch" role="group" aria-label="Choose website language">
    <button type="button" onClick={() => chooseLanguage('en')} aria-pressed={language === 'en'}>EN</button>
    <span aria-hidden="true">|</span>
    <button type="button" onClick={() => chooseLanguage('mr')} aria-pressed={language === 'mr'}>मराठी</button>
  </div>
}

