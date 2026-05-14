export type QuestType = 'main' | 'side'

export interface Quest {
  id: string
  title: string
  description?: string
  type: QuestType
  completed: boolean
  xpReward: number
  createdAt: string
  completedAt?: string
  tags?: string[]
}

export interface Memory {
  id: string
  title: string
  content: string
  tags: string[]
  createdAt: string
}

export interface CheckIn {
  id: string
  date: string
  mood: number
  energy: number
  win: string
  lesson: string
  tomorrowAction: string
}

export interface AppState {
  xp: number
  level: number
  streak: number
  lastCheckIn: string | null
  growthCore: number
  energy: number
  mood: number
  quests: Quest[]
  memories: Memory[]
  checkIns: CheckIn[]
}

export type Page = 'command-center' | 'neural-map' | 'daily-sync' | 'quest-log' | 'memory-archive'
