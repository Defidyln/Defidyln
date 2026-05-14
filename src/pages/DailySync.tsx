import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RefreshCw, Zap, Check, ChevronRight } from 'lucide-react'
import { useStore } from '../store'

interface DailySyncProps {
  store: ReturnType<typeof useStore>
}

const moodLabels: Record<number, string> = {
  1: 'Offline', 2: 'Static', 3: 'Degraded', 4: 'Low Power',
  5: 'Nominal', 6: 'Calibrated', 7: 'Elevated', 8: 'Optimized',
  9: 'Peak State', 10: 'Maximum',
}

const energyLabels: Record<number, string> = {
  1: '10%', 2: '20%', 3: '30%', 4: '40%', 5: '50%',
  6: '60%', 7: '70%', 8: '80%', 9: '90%', 10: '100% ⚡',
}

const moodEmojis: Record<number, string> = {
  1: '💀', 2: '😶', 3: '😞', 4: '😑', 5: '😐',
  6: '🙂', 7: '😊', 8: '🔥', 9: '⚡', 10: '🚀',
}

const fields = [
  {
    key: 'mood' as const,
    label: 'Mood Signal',
    sublabel: 'Current emotional frequency',
    type: 'slider',
    icon: '🧠',
    color: '#9b5de5',
  },
  {
    key: 'energy' as const,
    label: 'Energy Level',
    sublabel: 'Power reserves available',
    type: 'slider',
    icon: '⚡',
    color: '#00d4ff',
  },
  {
    key: 'win' as const,
    label: "Today's Win",
    sublabel: 'Achievement logged to memory',
    type: 'textarea',
    icon: '🏆',
    color: '#f72585',
    placeholder: 'What did you accomplish today?',
  },
  {
    key: 'lesson' as const,
    label: 'Lesson Downloaded',
    sublabel: 'New data integrated',
    type: 'textarea',
    icon: '📥',
    color: '#4cc9f0',
    placeholder: 'What did you learn?',
  },
  {
    key: 'tomorrowAction' as const,
    label: "Tomorrow's 1% Protocol",
    sublabel: 'Next mission objective',
    type: 'input',
    icon: '🎯',
    color: '#00d4ff',
    placeholder: 'One action that moves the needle',
  },
]

type FormData = {
  mood: number
  energy: number
  win: string
  lesson: string
  tomorrowAction: string
}

export default function DailySync({ store }: DailySyncProps) {
  const { state, addCheckIn } = store
  const [form, setForm] = useState<FormData>({
    mood: state.mood,
    energy: state.energy,
    win: '',
    lesson: '',
    tomorrowAction: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [scanning, setScanning] = useState(false)

  const todayStr = new Date().toDateString()
  const lastCheckInStr = state.lastCheckIn ? new Date(state.lastCheckIn).toDateString() : null
  const alreadySynced = lastCheckInStr === todayStr

  const handleSubmit = async () => {
    if (alreadySynced) return
    setScanning(true)
    await new Promise((r) => setTimeout(r, 1800))
    addCheckIn(form)
    setScanning(false)
    setSubmitted(true)
  }

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', {
      weekday: 'long', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    })

  return (
    <div className="h-full overflow-y-auto p-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto space-y-5"
      >
        {/* Header */}
        <div>
          <div className="label-cyber">System Check-In Protocol</div>
          <h1 className="text-2xl font-bold gradient-text flex items-center gap-2">
            <RefreshCw size={22} />
            Daily Sync
          </h1>
          <p className="text-white/40 text-xs mt-1">
            Last sync: {state.lastCheckIn ? formatDate(state.lastCheckIn) : 'Never'}
          </p>
        </div>

        {/* Streak display */}
        <motion.div
          className="glass p-4 flex items-center gap-4"
          style={{ border: '1px solid rgba(247,37,133,0.2)' }}
          whileHover={{ borderColor: 'rgba(247,37,133,0.4)' }}
        >
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
            style={{ background: 'rgba(247,37,133,0.1)', border: '1px solid rgba(247,37,133,0.2)' }}
          >
            🔥
          </div>
          <div className="flex-1">
            <div className="font-bold" style={{ color: '#f72585' }}>
              {state.streak} Day Streak
            </div>
            <div className="text-xs text-white/40">Consecutive daily syncs</div>
          </div>
          <div
            className="font-mono text-sm px-3 py-1 rounded-lg"
            style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.2)' }}
          >
            +150 XP
          </div>
        </motion.div>

        {/* Already synced today */}
        {alreadySynced && !submitted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass p-6 text-center"
            style={{ border: '1px solid rgba(74,222,128,0.3)', boxShadow: '0 0 20px rgba(74,222,128,0.1)' }}
          >
            <div className="text-3xl mb-2">✅</div>
            <div className="font-bold text-green-400 text-lg">System Synced Today</div>
            <p className="text-white/40 text-sm mt-2">You've already completed today's sync. Come back tomorrow!</p>
            {state.checkIns[0] && (
              <div className="mt-4 space-y-2 text-left">
                <div className="label-cyber text-center mb-3">Today's Data</div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="stat-card">
                    <div className="text-lg">{moodEmojis[state.checkIns[0].mood]}</div>
                    <div className="text-xs text-white/50">{moodLabels[state.checkIns[0].mood]}</div>
                  </div>
                  <div className="stat-card">
                    <div className="text-xs font-mono text-cyan-400">{energyLabels[state.checkIns[0].energy]}</div>
                    <div className="text-xs text-white/50">Energy</div>
                  </div>
                </div>
                {state.checkIns[0].win && (
                  <div className="glass p-3 rounded-xl">
                    <div className="label-cyber">Today's Win</div>
                    <p className="text-sm text-white/70">{state.checkIns[0].win}</p>
                  </div>
                )}
                {state.checkIns[0].tomorrowAction && (
                  <div className="glass p-3 rounded-xl">
                    <div className="label-cyber">Tomorrow's Protocol</div>
                    <p className="text-sm text-white/80 font-medium">{state.checkIns[0].tomorrowAction}</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* Success state */}
        <AnimatePresence>
          {submitted && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="glass p-8 text-center"
              style={{ border: '1px solid rgba(0,212,255,0.4)', boxShadow: '0 0 40px rgba(0,212,255,0.15)' }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="text-5xl mb-4"
              >
                ⚡
              </motion.div>
              <h2 className="text-xl font-bold neon-text-cyan mb-2">Sync Complete</h2>
              <p className="text-white/50 text-sm mb-4">
                System data uploaded. +150 XP earned. Streak extended.
              </p>
              <motion.div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full"
                style={{
                  background: 'rgba(0,212,255,0.1)',
                  border: '1px solid rgba(0,212,255,0.3)',
                  color: '#00d4ff',
                  fontSize: '0.875rem',
                  fontFamily: 'JetBrains Mono, monospace',
                }}
                animate={{ boxShadow: ['0 0 10px rgba(0,212,255,0.2)', '0 0 25px rgba(0,212,255,0.4)', '0 0 10px rgba(0,212,255,0.2)'] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Check size={14} /> +150 XP EARNED
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sync form */}
        {!alreadySynced && !submitted && (
          <>
            {/* Scanning overlay animation hint */}
            <AnimatePresence>
              {scanning && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 flex items-center justify-center"
                  style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
                >
                  <motion.div
                    className="text-center space-y-4"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                  >
                    <motion.div
                      className="w-20 h-20 rounded-full mx-auto flex items-center justify-center"
                      style={{
                        border: '2px solid rgba(0,212,255,0.5)',
                        boxShadow: '0 0 30px rgba(0,212,255,0.3)',
                      }}
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    >
                      <RefreshCw size={28} style={{ color: '#00d4ff' }} />
                    </motion.div>
                    <div>
                      <p className="font-mono text-cyan-400 text-sm">SYNCING SYSTEM DATA</p>
                      <p className="text-white/40 text-xs mt-1">Uploading to memory core…</p>
                    </div>
                    <div className="flex gap-1 justify-center">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <motion.div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full bg-cyan-400"
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                        />
                      ))}
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              className="glass p-6 space-y-6"
              style={{ border: '1px solid rgba(0,212,255,0.15)' }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)' }}
                >
                  <RefreshCw size={14} style={{ color: '#00d4ff' }} />
                </div>
                <div>
                  <div className="font-semibold text-sm">System Scan Protocol</div>
                  <div className="text-xxs text-white/40 font-mono">5 data points required</div>
                </div>
              </div>

              {fields.map((field, idx) => (
                <motion.div
                  key={field.key}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">{field.icon}</span>
                    <div>
                      <div className="font-medium text-sm text-white">{field.label}</div>
                      <div className="text-xxs text-white/35 font-mono">{field.sublabel}</div>
                    </div>
                    {field.type === 'slider' && (
                      <div
                        className="ml-auto font-mono text-sm font-bold px-2 py-0.5 rounded"
                        style={{ color: field.color, background: `${field.color}18` }}
                      >
                        {field.key === 'mood'
                          ? `${form.mood}/10 · ${moodLabels[form.mood]}`
                          : `${form.energy}/10 · ${energyLabels[form.energy]}`}
                      </div>
                    )}
                  </div>

                  {field.type === 'slider' && (
                    <div className="space-y-1">
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={form[field.key as 'mood' | 'energy']}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, [field.key]: Number(e.target.value) }))
                        }
                        className="slider-cyber"
                        style={{
                          background: `linear-gradient(to right, ${field.color} 0%, ${field.color} ${(form[field.key as 'mood' | 'energy'] / 10) * 100}%, rgba(255,255,255,0.1) ${(form[field.key as 'mood' | 'energy'] / 10) * 100}%)`,
                        }}
                      />
                      <div className="flex justify-between text-xxs text-white/20 font-mono">
                        <span>1</span>
                        {[2, 3, 4, 5, 6, 7, 8, 9].map((n) => <span key={n}>{n}</span>)}
                        <span>10</span>
                      </div>
                    </div>
                  )}

                  {field.type === 'textarea' && (
                    <textarea
                      className="input-cyber resize-none"
                      rows={2}
                      placeholder={field.placeholder}
                      value={form[field.key as 'win' | 'lesson']}
                      onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                    />
                  )}

                  {field.type === 'input' && (
                    <input
                      type="text"
                      className="input-cyber"
                      placeholder={field.placeholder}
                      value={form[field.key as 'tomorrowAction']}
                      onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                    />
                  )}
                </motion.div>
              ))}

              <motion.button
                onClick={handleSubmit}
                disabled={scanning}
                className="btn-cyber w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                style={{
                  background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(155,93,229,0.15))',
                  border: '1px solid rgba(0,212,255,0.4)',
                  color: '#fff',
                  boxShadow: '0 0 20px rgba(0,212,255,0.15)',
                }}
                whileHover={{
                  boxShadow: '0 0 30px rgba(0,212,255,0.3)',
                  borderColor: 'rgba(0,212,255,0.7)',
                }}
                whileTap={{ scale: 0.97 }}
              >
                <Zap size={16} style={{ color: '#00d4ff' }} />
                INITIATE SYNC
                <ChevronRight size={14} style={{ color: '#00d4ff' }} />
              </motion.button>
            </motion.div>
          </>
        )}

        {/* History */}
        {state.checkIns.length > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="glass p-5 space-y-3"
          >
            <div className="label-cyber">Sync History</div>
            {state.checkIns.slice(1, 6).map((ci) => (
              <div
                key={ci.id}
                className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0"
              >
                <div className="text-lg">{moodEmojis[ci.mood]}</div>
                <div className="flex-1">
                  <div className="text-xs text-white/60">
                    {new Date(ci.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </div>
                  {ci.win && <div className="text-xs text-white/40 truncate">{ci.win}</div>}
                </div>
                <div className="font-mono text-xxs" style={{ color: '#00d4ff' }}>
                  ⚡{ci.energy}/10
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
