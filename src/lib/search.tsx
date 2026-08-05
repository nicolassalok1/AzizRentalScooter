import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { daysBetween } from './format'

interface SearchState {
  startDate: string | null
  endDate: string | null
  /** Plage validée : les deux dates présentes et cohérentes */
  isActive: boolean
  days: number
  setRange: (start: string | null, end: string | null) => void
  clear: () => void
}

const SearchContext = createContext<SearchState | null>(null)

export function SearchProvider({ children }: { children: ReactNode }) {
  const [startDate, setStartDate] = useState<string | null>(null)
  const [endDate, setEndDate] = useState<string | null>(null)

  const value = useMemo<SearchState>(() => {
    const isActive = Boolean(startDate && endDate && endDate >= startDate)
    return {
      startDate,
      endDate,
      isActive,
      days: isActive ? daysBetween(startDate!, endDate!) : 0,
      setRange(start, end) {
        setStartDate(start)
        setEndDate(end)
      },
      clear() {
        setStartDate(null)
        setEndDate(null)
      },
    }
  }, [startDate, endDate])

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
}

export function useSearch(): SearchState {
  const ctx = useContext(SearchContext)
  if (!ctx) throw new Error('useSearch doit être utilisé dans un SearchProvider')
  return ctx
}
