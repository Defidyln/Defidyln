import { useState, useEffect, useCallback } from 'react'
import { AppState, Quest, Memory, CheckIn } from './types'

const STORAGE_KEY = 'onepercent_os_v2'

const now = new Date().toISOString()
const yesterday = new Date(Date.now() - 86400000).toISOString()

const defaultState: AppState = {
  xp: 450,
  level: 1,
  streak: 5,
  lastCheckIn: yesterday,
  growthCore: 25,
  energy: 8,
  mood: 7,
  quests: [
    {
      id: 'q1',
      title: 'Master System Design',
      description: 'Build production-grade distributed systems and scalable architectures',
      type: 'main',
      completed: false,
      xpReward: 500,
      createdAt: now,
      tags: ['engineering', 'career'],
    },
    {
      id: 'q2',
      title: 'Launch a SaaS Product',
      description: 'Ship a product that solves a real problem and generates revenue',
      type: 'main',
      completed: false,
      xpReward: 750,
      createdAt: now,
      tags: ['entrepreneurship', 'shipping'],
    },
    {
      id: 'q3',
      title: 'Build Deep Focus Habit',
      description: '90-minute distraction-free deep work sessions every day',
      type: 'main',
      completed: false,
      xpReward: 400,
      createdAt: now,
      tags: ['productivity', 'mindset'],
    },
    {
      id: 'q4',
      title: 'Read 30 min daily',
      description: 'Non-fiction books on systems, psychology, and craft',
      type: 'side',
      completed: false,
      xpReward: 75,
      createdAt: now,
      tags: ['learning'],
    },
    {
      id: 'q5',
      title: 'Cold exposure 3x/week',
      description: 'Cold plunge or cold shower for mental resilience',
      type: 'side',
      completed: false,
      xpReward: 100,
      createdAt: now,
      tags: ['health', 'discipline'],
    },
    {
      id: 'q6',
      title: 'Write 500 words daily',
      description: 'Build the writing muscle — essays, notes, reflections',
      type: 'side',
      completed: true,
      xpReward: 75,
      createdAt: now,
      completedAt: yesterday,
      tags: ['writing', 'creativity'],
    },
  ],
  memories: [
    {
      id: 'm1',
      title: 'The Decision to Level Up',
      content: 'Today I chose to stop operating on autopilot. I realized that every system — including myself — can be upgraded. This is where my 1% OS journey begins.',
      tags: ['origin', 'decision', 'clarity'],
      createdAt: yesterday,
    },
    {
      id: 'm2',
      title: 'Vision Unlocked: The Mission',
      content: 'My primary mission crystallized today. Not to chase success, but to become the kind of person for whom success is the natural output. Systems over goals.',
      tags: ['vision', 'mission', 'systems'],
      createdAt: now,
    },
  ],
  checkIns: [],
}

function calcLevel(xp: number): number {
  return Math.floor(xp / 500) + 1
}

function calcGrowthCore(quests: Quest[]): number {
  if (quests.length === 0) return 0
  const completed = quests.filter((q) => q.completed).length
  return Math.round((completed / quests.length) * 100)
}

export function useStore() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as AppState
        return parsed
      }
    } catch {}
    return defaultState
  })

  const [xpGain, setXpGain] = useState<{ amount: number; id: number } | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const triggerXpGain = useCallback((amount: number) => {
    setXpGain({ amount, id: Date.now() })
    setTimeout(() => setXpGain(null), 2500)
  }, [])

  const addXP = useCallback((amount: number) => {
    setState((prev) => {
      const newXP = prev.xp + amount
      const newLevel = calcLevel(newXP)
      return { ...prev, xp: newXP, level: newLevel }
    })
    triggerXpGain(amount)
  }, [triggerXpGain])

  const addQuest = useCallback((quest: Omit<Quest, 'id' | 'createdAt' | 'completed'>) => {
    const newQuest: Quest = {
      ...quest,
      id: `q_${Date.now()}`,
      createdAt: new Date().toISOString(),
      completed: false,
    }
    setState((prev) => ({
      ...prev,
      quests: [...prev.quests, newQuest],
    }))
  }, [])

  const completeQuest = useCallback((id: string) => {
    setState((prev) => {
      const quests = prev.quests.map((q) =>
        q.id === id ? { ...q, completed: true, completedAt: new Date().toISOString() } : q,
      )
      const growthCore = calcGrowthCore(quests)
      const completedQuest = prev.quests.find((q) => q.id === id)
      const xpReward = completedQuest?.xpReward ?? 0
      const newXP = prev.xp + xpReward
      const newLevel = calcLevel(newXP)
      return { ...prev, quests, growthCore, xp: newXP, level: newLevel }
    })
    const quest = state.quests.find((q) => q.id === id)
    if (quest) triggerXpGain(quest.xpReward)
  }, [state.quests, triggerXpGain])

  const deleteQuest = useCallback((id: string) => {
    setState((prev) => {
      const quests = prev.quests.filter((q) => q.id !== id)
      const growthCore = calcGrowthCore(quests)
      return { ...prev, quests, growthCore }
    })
  }, [])

  const addMemory = useCallback((memory: Omit<Memory, 'id' | 'createdAt'>) => {
    const newMemory: Memory = {
      ...memory,
      id: `m_${Date.now()}`,
      createdAt: new Date().toISOString(),
    }
    setState((prev) => ({
      ...prev,
      memories: [newMemory, ...prev.memories],
    }))
    addXP(50)
  }, [addXP])

  const deleteMemory = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== id),
    }))
  }, [])

  const addCheckIn = useCallback((checkIn: Omit<CheckIn, 'id' | 'date'>) => {
    const today = new Date().toDateString()
    const lastDate = state.lastCheckIn ? new Date(state.lastCheckIn).toDateString() : null
    const yesterday = new Date(Date.now() - 86400000).toDateString()

    const newCheckIn: CheckIn = {
      ...checkIn,
      id: `ci_${Date.now()}`,
      date: new Date().toISOString(),
    }

    setState((prev) => {
      const alreadyToday = prev.lastCheckIn
        ? new Date(prev.lastCheckIn).toDateString() === today
        : false

      const newStreak =
        lastDate === yesterday || lastDate === today
          ? alreadyToday
            ? prev.streak
            : prev.streak + 1
          : 1

      return {
        ...prev,
        checkIns: [newCheckIn, ...prev.checkIns],
        lastCheckIn: new Date().toISOString(),
        streak: newStreak,
        energy: checkIn.energy,
        mood: checkIn.mood,
      }
    })
    addXP(150)
  }, [state.lastCheckIn, addXP])

  const resetData = useCallback(() => {
    setState(defaultState)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  return {
    state,
    xpGain,
    addXP,
    addQuest,
    completeQuest,
    deleteQuest,
    addMemory,
    deleteMemory,
    addCheckIn,
    resetData,
  }
}
