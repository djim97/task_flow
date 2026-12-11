import { use } from 'react'
import { ThemeContext, type ThemeContextValue } from './ThemeContext'

export function useTheme(): ThemeContextValue {
  const value = use(ThemeContext)
  if (value === null) {
    throw new Error('useTheme doit être utilisé dans un ThemeProvider.')
  }
  return value
}
