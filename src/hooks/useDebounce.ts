import { useEffect, useState } from 'react'

/**
 * Renvoie `value` après `delay` millisecondes sans changement.
 * La recherche ne filtre donc qu'une fois la frappe calmée.
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    // À chaque frappe, on reprogramme le minuteur...
    const timer = setTimeout(() => setDebouncedValue(value), delay)

    // ...et le nettoyage annule le précédent : seul le dernier survit.
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
