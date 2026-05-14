import { motion } from 'framer-motion'
import {
  Cpu,
  Network,
  RefreshCw,
  Crosshair,
  Archive,
  ChevronRight,
} from 'lucide-react'
import { Page } from '../types'

interface NavItem {
  id: Page
  label: string
  icon: React.ReactNode
  sublabel: string
}

const navItems: NavItem[] = [
  { id: 'command-center', label: 'Command Center', sublabel: 'Dashboard', icon: <Cpu size={18} /> },
  { id: 'neural-map', label: 'Neural Map', sublabel: 'Goal Network', icon: <Network size={18} /> },
  { id: 'daily-sync', label: 'Daily Sync', sublabel: 'Check-In', icon: <RefreshCw size={18} /> },
  { id: 'quest-log', label: 'Quest Log', sublabel: 'Goals & Tasks', icon: <Crosshair size={18} /> },
  { id: 'memory-archive', label: 'Memory Archive', sublabel: 'Journal', icon: <Archive size={18} /> },
]

interface NavigationProps {
  currentPage: Page
  onNavigate: (page: Page) => void
  xp: number
  level: number
  streak: number
  collapsed: boolean
  onToggleCollapse: () => void
}

export default function Navigation({
  currentPage,
  onNavigate,
  xp,
  level,
  streak,
  collapsed,
  onToggleCollapse,
}: NavigationProps) {
  const xpInLevel = xp % 500
  const xpProgress = (xpInLevel / 500) * 100

  return (
    <motion.aside
      className="flex flex-col h-full relative"
      style={{
        background: 'rgba(8,8,16,0.8)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
        zIndex: 20,
      }}
      animate={{ width: collapsed ? 64 : 220 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 p-4 border-b"
        style={{ borderColor: 'rgba(255,255,255,0.06)', minHeight: 64 }}
      >
        <div
          className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(155,93,229,0.2))',
            border: '1px solid rgba(0,212,255,0.3)',
            boxShadow: '0 0 15px rgba(0,212,255,0.2)',
          }}
        >
          <span className="font-mono font-bold text-xs gradient-text">OS</span>
        </div>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="font-bold text-sm gradient-text whitespace-nowrap">1% OS</div>
            <div className="text-xxs text-white/30 font-mono uppercase tracking-wider whitespace-nowrap">
              Personal OS
            </div>
          </motion.div>
        )}
      </div>

      {/* Level + XP bar */}
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="px-4 py-3 border-b"
          style={{ borderColor: 'rgba(255,255,255,0.06)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span
                className="font-mono text-xs font-bold px-2 py-0.5 rounded"
                style={{
                  background: 'rgba(155,93,229,0.15)',
                  border: '1px solid rgba(155,93,229,0.3)',
                  color: '#9b5de5',
                }}
              >
                LVL {level}
              </span>
            </div>
            <span className="font-mono text-xs text-white/40">{xp.toLocaleString()} XP</span>
          </div>
          <div className="progress-bar-bg h-1.5">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: 'linear-gradient(90deg, #00d4ff, #9b5de5)',
                boxShadow: '0 0 6px rgba(0,212,255,0.5)',
              }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
          <div className="text-xxs text-white/25 mt-1 font-mono">
            {xpInLevel} / 500 to Level {level + 1}
          </div>
        </motion.div>
      )}

      {/* Nav items */}
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <motion.button
            key={item.id}
            className={`nav-item w-full text-left ${currentPage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.97 }}
            title={collapsed ? item.label : undefined}
            style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
          >
            <span className="flex-shrink-0">{item.icon}</span>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="overflow-hidden"
              >
                {item.label}
              </motion.span>
            )}
          </motion.button>
        ))}
      </nav>

      {/* Streak indicator */}
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="px-4 py-3 border-t"
          style={{ borderColor: 'rgba(255,255,255,0.06)' }}
        >
          <div className="flex items-center gap-2">
            <span className="text-sm">🔥</span>
            <div>
              <div className="font-mono text-sm font-bold" style={{ color: '#f72585' }}>
                {streak} day streak
              </div>
              <div className="text-xxs text-white/30">Keep the chain alive</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={onToggleCollapse}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center"
        style={{
          background: 'rgba(8,8,16,0.9)',
          border: '1px solid rgba(0,212,255,0.3)',
          color: 'rgba(0,212,255,0.7)',
          boxShadow: '0 0 8px rgba(0,212,255,0.2)',
          zIndex: 30,
        }}
      >
        <motion.span
          animate={{ rotate: collapsed ? 0 : 180 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronRight size={12} />
        </motion.span>
      </button>
    </motion.aside>
  )
}
