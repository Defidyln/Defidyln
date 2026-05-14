import { motion } from 'framer-motion'
import { Zap, Flame, Target, Brain, TrendingUp, ChevronRight, CheckCircle2, Circle } from 'lucide-react'
import { useStore } from '../store'
import { Page } from '../types'

interface CommandCenterProps {
  store: ReturnType<typeof useStore>
  onNavigate: (page: Page) => void
}

function GrowthCoreRing({ percentage }: { percentage: number }) {
  const radius = 70
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className="relative flex items-center justify-center" style={{ width: 180, height: 180 }}>
      {/* Outer glow ring */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)',
          animation: 'pulse 3s ease-in-out infinite',
        }}
      />
      <svg width="180" height="180" style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id="coreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00d4ff" />
            <stop offset="100%" stopColor="#9b5de5" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* Track */}
        <circle
          cx="90" cy="90" r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="6"
        />
        {/* Progress */}
        <motion.circle
          cx="90" cy="90" r={radius}
          fill="none"
          stroke="url(#coreGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.8, ease: 'easeOut', delay: 0.3 }}
          filter="url(#glow)"
        />
        {/* Inner dashes */}
        {[...Array(12)].map((_, i) => {
          const angle = (i / 12) * Math.PI * 2
          const x1 = 90 + (radius - 14) * Math.cos(angle)
          const y1 = 90 + (radius - 14) * Math.sin(angle)
          const x2 = 90 + (radius - 10) * Math.cos(angle)
          const y2 = 90 + (radius - 10) * Math.sin(angle)
          return (
            <line
              key={i}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="rgba(255,255,255,0.15)"
              strokeWidth="1"
            />
          )
        })}
      </svg>
      <div className="absolute text-center">
        <motion.div
          className="font-mono font-bold"
          style={{ fontSize: '2rem', lineHeight: 1, color: '#fff' }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: 'spring' }}
        >
          {percentage}
          <span className="text-base text-white/40">%</span>
        </motion.div>
        <div className="text-xxs font-mono uppercase tracking-widest mt-1" style={{ color: '#00d4ff', opacity: 0.8 }}>
          Growth Core
        </div>
      </div>
    </div>
  )
}

const stagger = {
  animate: { transition: { staggerChildren: 0.07 } },
}

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
}

export default function CommandCenter({ store, onNavigate }: CommandCenterProps) {
  const { state } = store
  const completedQuests = state.quests.filter((q) => q.completed)
  const activeQuests = state.quests.filter((q) => !q.completed)
  const todayCheckIn = state.checkIns[0]
  const lastSync = state.lastCheckIn
    ? new Date(state.lastCheckIn).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    : 'Never'

  const xpInLevel = state.xp % 500
  const xpProgress = (xpInLevel / 500) * 100
  const moodEmoji = state.mood >= 8 ? '🔥' : state.mood >= 6 ? '⚡' : state.mood >= 4 ? '🌊' : '🌑'
  const energyColor = state.energy >= 8 ? '#00d4ff' : state.energy >= 5 ? '#9b5de5' : '#f72585'

  return (
    <div className="h-full overflow-y-auto p-6">
      <motion.div
        variants={stagger}
        initial="initial"
        animate="animate"
        className="max-w-5xl mx-auto space-y-5"
      >
        {/* Header */}
        <motion.div variants={fadeUp} className="flex items-start justify-between">
          <div>
            <div className="label-cyber mb-1">Personal Operating System</div>
            <h1 className="text-2xl font-bold gradient-text">Command Center</h1>
            <p className="text-white/40 text-sm mt-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <motion.div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{
              background: 'rgba(0,212,255,0.08)',
              border: '1px solid rgba(0,212,255,0.2)',
            }}
            animate={{ boxShadow: ['0 0 8px rgba(0,212,255,0.2)', '0 0 16px rgba(0,212,255,0.4)', '0 0 8px rgba(0,212,255,0.2)'] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          >
            <div className="w-2 h-2 rounded-full bg-green-400" style={{ boxShadow: '0 0 6px #4ade80' }} />
            <span className="text-xs font-mono text-white/60">SYSTEM ONLINE</span>
          </motion.div>
        </motion.div>

        {/* Main grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Growth Core */}
          <motion.div
            variants={fadeUp}
            className="glass glow-purple flex flex-col items-center justify-center py-6 px-4 col-span-1"
            style={{ minHeight: 240 }}
          >
            <GrowthCoreRing percentage={state.growthCore} />
            <div className="mt-4 text-center">
              <div className="text-white/60 text-xs">
                {completedQuests.length}/{state.quests.length} quests complete
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div variants={fadeUp} className="col-span-2 grid grid-cols-2 gap-3">
            {/* Level */}
            <div className="stat-card flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Brain size={14} style={{ color: '#9b5de5' }} />
                <span className="label-cyber" style={{ margin: 0 }}>Level</span>
              </div>
              <div className="font-mono text-3xl font-bold" style={{ color: '#9b5de5' }}>
                {state.level}
              </div>
              <div className="progress-bar-bg h-1">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #9b5de5, #f72585)' }}
                  animate={{ width: `${xpProgress}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
              <div className="text-xxs text-white/30 font-mono">{xpInLevel}/500 to next</div>
            </div>

            {/* XP */}
            <div className="stat-card flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Zap size={14} style={{ color: '#00d4ff' }} />
                <span className="label-cyber" style={{ margin: 0 }}>Total XP</span>
              </div>
              <div className="font-mono text-3xl font-bold neon-text-cyan">
                {state.xp.toLocaleString()}
              </div>
              <div className="text-xxs text-white/30">
                {completedQuests.length} quests done
              </div>
            </div>

            {/* Streak */}
            <div className="stat-card flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Flame size={14} style={{ color: '#f72585' }} />
                <span className="label-cyber" style={{ margin: 0 }}>Streak</span>
              </div>
              <div className="font-mono text-3xl font-bold" style={{ color: '#f72585' }}>
                {state.streak}
                <span className="text-sm text-white/40 ml-1">days</span>
              </div>
              <div className="text-xxs text-white/30">Last sync: {lastSync}</div>
            </div>

            {/* Energy + Mood */}
            <div className="stat-card flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp size={14} style={{ color: energyColor }} />
                <span className="label-cyber" style={{ margin: 0 }}>Energy / Mood</span>
              </div>
              <div className="flex items-end gap-3">
                <div
                  className="font-mono text-3xl font-bold"
                  style={{ color: energyColor }}
                >
                  {state.energy}
                </div>
                <div className="text-2xl mb-1">{moodEmoji}</div>
              </div>
              <div className="text-xxs text-white/30">Mood signal: {state.mood}/10</div>
            </div>
          </motion.div>
        </div>

        {/* Active Quests + Tomorrow's protocol */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Active Quests */}
          <motion.div variants={fadeUp} className="glass p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Target size={14} style={{ color: '#00d4ff' }} />
                <span className="font-semibold text-sm">Active Quests</span>
              </div>
              <button
                onClick={() => onNavigate('quest-log')}
                className="flex items-center gap-1 text-xxs font-mono text-white/30 hover:text-white/60 transition-colors"
              >
                View All <ChevronRight size={10} />
              </button>
            </div>
            <div className="space-y-2">
              {activeQuests.slice(0, 4).map((quest) => (
                <motion.div
                  key={quest.id}
                  className="flex items-center gap-3 py-2 px-3 rounded-lg"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
                  whileHover={{ borderColor: 'rgba(0,212,255,0.2)', background: 'rgba(0,212,255,0.04)' }}
                >
                  <Circle
                    size={14}
                    style={{ color: quest.type === 'main' ? '#9b5de5' : '#00d4ff', flexShrink: 0 }}
                  />
                  <span className="text-sm text-white/80 truncate">{quest.title}</span>
                  <span
                    className="ml-auto font-mono text-xxs px-1.5 py-0.5 rounded flex-shrink-0"
                    style={{
                      background: quest.type === 'main' ? 'rgba(155,93,229,0.15)' : 'rgba(0,212,255,0.1)',
                      color: quest.type === 'main' ? '#9b5de5' : '#00d4ff',
                    }}
                  >
                    +{quest.xpReward}
                  </span>
                </motion.div>
              ))}
              {activeQuests.length === 0 && (
                <div className="text-white/30 text-sm text-center py-4">
                  All quests complete. Add new ones!
                </div>
              )}
            </div>
          </motion.div>

          {/* Last Check-in + Tomorrow */}
          <motion.div variants={fadeUp} className="glass p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap size={14} style={{ color: '#9b5de5' }} />
                <span className="font-semibold text-sm">Last Sync Data</span>
              </div>
              <button
                onClick={() => onNavigate('daily-sync')}
                className="text-xxs font-mono px-3 py-1 rounded-full btn-cyber"
                style={{
                  background: 'rgba(0,212,255,0.1)',
                  border: '1px solid rgba(0,212,255,0.3)',
                  color: '#00d4ff',
                }}
              >
                Sync Now
              </button>
            </div>

            {todayCheckIn ? (
              <div className="space-y-3">
                <div>
                  <div className="label-cyber">Today's Win</div>
                  <p className="text-sm text-white/70">{todayCheckIn.win || '—'}</p>
                </div>
                <div>
                  <div className="label-cyber">Lesson Downloaded</div>
                  <p className="text-sm text-white/70">{todayCheckIn.lesson || '—'}</p>
                </div>
                <div>
                  <div className="label-cyber">Tomorrow's 1% Protocol</div>
                  <p className="text-sm text-white/80 font-medium">{todayCheckIn.tomorrowAction || '—'}</p>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 py-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{
                    background: 'rgba(0,212,255,0.08)',
                    border: '1px solid rgba(0,212,255,0.2)',
                  }}
                >
                  <Zap size={20} style={{ color: '#00d4ff' }} />
                </div>
                <p className="text-white/40 text-sm text-center">
                  No sync today yet.
                  <br />
                  Run your daily check-in!
                </p>
                <button
                  onClick={() => onNavigate('daily-sync')}
                  className="btn-cyber px-4 py-2 rounded-lg text-sm font-medium"
                  style={{
                    background: 'rgba(0,212,255,0.1)',
                    border: '1px solid rgba(0,212,255,0.3)',
                    color: '#00d4ff',
                  }}
                >
                  Start Daily Sync →
                </button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Completed quests */}
        {completedQuests.length > 0 && (
          <motion.div variants={fadeUp} className="glass p-5">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 size={14} style={{ color: '#4ade80' }} />
              <span className="font-semibold text-sm">Completed Quests</span>
              <span
                className="font-mono text-xxs px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80' }}
              >
                {completedQuests.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {completedQuests.map((q) => (
                <span
                  key={q.id}
                  className="text-xs px-3 py-1 rounded-full"
                  style={{
                    background: 'rgba(74,222,128,0.07)',
                    border: '1px solid rgba(74,222,128,0.2)',
                    color: 'rgba(74,222,128,0.7)',
                    textDecoration: 'line-through',
                  }}
                >
                  {q.title}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
