import { useEffect, useMemo, useState } from 'react'
import ThemeContext from './ThemeContextValue'

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('glamora-theme') || 'light')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('glamora-theme', theme)
  }, [theme])

  const value = useMemo(() => ({
    theme,
    toggleTheme: () => setTheme((current) => current === 'light' ? 'dark' : 'light'),
  }), [theme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
