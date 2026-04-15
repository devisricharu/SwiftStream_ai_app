import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import {
  generateGates,
  generateFoodStalls,
  generateAlerts,
  generateSections,
  shiftGateSeed,
  type Gate,
  type FoodStall,
  type Alert,
  type StadiumSection,
} from './simulation'

export type StadiumPhase = 'pre-match' | 'first-half' | 'halftime' | 'second-half' | 'post-match'

interface StadiumState {
  gates: Gate[]
  foodStalls: FoodStall[]
  alerts: Alert[]
  sections: StadiumSection[]
  lastRefresh: Date
  isRefreshing: boolean
  totalAttendance: number
  phase: StadiumPhase
  broadcastMessages: string[]
}

interface StadiumContextType extends StadiumState {
  refresh: () => void
  sendBroadcast: (message: string) => void
}

const StadiumContext = createContext<StadiumContextType | null>(null)

function getPhase(): StadiumPhase {
  const h = new Date().getHours()
  if (h < 17) return 'pre-match'
  if (h < 19) return 'first-half'
  if (h === 19) return 'halftime'
  if (h < 21) return 'second-half'
  return 'post-match'
}

const INITIAL_ATTENDANCE = 47832

export function StadiumProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<StadiumState, 'isRefreshing'>>(() => ({
    gates: generateGates(),
    foodStalls: generateFoodStalls(),
    alerts: generateAlerts(),
    sections: generateSections(),
    lastRefresh: new Date(),
    totalAttendance: INITIAL_ATTENDANCE,
    phase: getPhase(),
    broadcastMessages: [],
  }))
  const [isRefreshing, setIsRefreshing] = useState(false)

  const refresh = useCallback(() => {
    setIsRefreshing(true)
    setTimeout(() => {
      shiftGateSeed()
      setState(prev => ({
        gates: generateGates(),
        foodStalls: generateFoodStalls(),
        alerts: generateAlerts(),
        sections: generateSections(),
        lastRefresh: new Date(),
        totalAttendance: Math.max(0, prev.totalAttendance + Math.floor((Math.random() - 0.35) * 180)),
        phase: getPhase(),
        broadcastMessages: prev.broadcastMessages,
      }))
      setIsRefreshing(false)
    }, 750)
  }, [])

  const sendBroadcast = useCallback((message: string) => {
    const newAlert: Alert = {
      id: `bc_${Date.now()}`,
      message: `[BROADCAST] ${message}`,
      type: 'info',
      location: 'Stadium Wide',
      time: 'Just now',
      isNew: true,
    }
    setState(prev => ({
      ...prev,
      alerts: [newAlert, ...prev.alerts],
      broadcastMessages: [message, ...prev.broadcastMessages],
    }))
  }, [])

  return (
    <StadiumContext.Provider value={{ ...state, isRefreshing, refresh, sendBroadcast }}>
      {children}
    </StadiumContext.Provider>
  )
}

export function useStadium() {
  const ctx = useContext(StadiumContext)
  if (!ctx) throw new Error('useStadium must be used within StadiumProvider')
  return ctx
}
