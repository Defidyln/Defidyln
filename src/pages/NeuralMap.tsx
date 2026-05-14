import { useMemo, useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Network, Plus } from 'lucide-react'
import { useStore } from '../store'
import { Quest, Page } from '../types'

interface NodePos {
  x: number
  y: number
  quest: Quest
}

interface NeuralMapProps {
  store: ReturnType<typeof useStore>
  onNavigate: (page: Page) => void
}

function useContainerSize(ref: React.RefObject<HTMLDivElement>) {
  const [size, setSize] = useState({ width: 700, height: 480 })
  useEffect(() => {
    const update = () => {
      if (ref.current) {
        setSize({ width: ref.current.clientWidth, height: ref.current.clientHeight })
      }
    }
    update()
    const ro = new ResizeObserver(update)
    if (ref.current) ro.observe(ref.current)
    return () => ro.disconnect()
  }, [ref])
  return size
}

export default function NeuralMap({ store, onNavigate }: NeuralMapProps) {
  const { state } = store
  const containerRef = useRef<HTMLDivElement>(null)
  const { width, height } = useContainerSize(containerRef)
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)

  const { nodes, connections } = useMemo(() => {
    const quests = state.quests
    if (quests.length === 0) return { nodes: [], connections: [] }

    const mainQuests = quests.filter((q) => q.type === 'main')
    const sideQuests = quests.filter((q) => q.type === 'side')

    const cx = width / 2
    const cy = height / 2
    const innerR = Math.min(width, height) * 0.22
    const outerR = Math.min(width, height) * 0.38

    const nodeMap = new Map<string, NodePos>()

    // Central "core" node position (virtual)
    const corePos = { x: cx, y: cy }

    // Main quests in inner ring
    mainQuests.forEach((q, i) => {
      const angle = (i / Math.max(mainQuests.length, 1)) * Math.PI * 2 - Math.PI / 2
      nodeMap.set(q.id, {
        x: cx + innerR * Math.cos(angle),
        y: cy + innerR * Math.sin(angle),
        quest: q,
      })
    })

    // Side quests in outer ring
    sideQuests.forEach((q, i) => {
      const angle = (i / Math.max(sideQuests.length, 1)) * Math.PI * 2 - Math.PI / 4
      nodeMap.set(q.id, {
        x: cx + outerR * Math.cos(angle),
        y: cy + outerR * Math.sin(angle),
        quest: q,
      })
    })

    const nodes = Array.from(nodeMap.values())

    // Connections: main quests connect to center, side quests connect to nearest main quest
    const conns: Array<{ from: { x: number; y: number }; to: { x: number; y: number }; completed: boolean }> = []

    mainQuests.forEach((mq) => {
      const pos = nodeMap.get(mq.id)
      if (pos) {
        conns.push({ from: corePos, to: pos, completed: mq.completed })
      }
    })

    sideQuests.forEach((sq, i) => {
      const sqPos = nodeMap.get(sq.id)
      if (!sqPos || mainQuests.length === 0) return
      // Connect to main quest by rotating index
      const targetMain = mainQuests[i % mainQuests.length]
      const mPos = nodeMap.get(targetMain.id)
      if (mPos) {
        conns.push({ from: sqPos, to: mPos, completed: sq.completed && targetMain.completed })
      }
    })

    return { nodes, connections: conns }
  }, [state.quests, width, height])

  const hoveredQuest = hoveredNode ? state.quests.find((q) => q.id === hoveredNode) : null

  return (
    <div className="h-full flex flex-col p-6 gap-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between flex-shrink-0"
      >
        <div>
          <div className="label-cyber">Cognitive Architecture</div>
          <h1 className="text-2xl font-bold gradient-text flex items-center gap-2">
            <Network size={22} />
            Neural Map
          </h1>
          <p className="text-white/40 text-xs mt-1">
            {state.quests.length} nodes · {state.quests.filter((q) => q.completed).length} activated
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4 text-xs text-white/40">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: '#9b5de5', boxShadow: '0 0 6px #9b5de5' }} />
              Main Quest
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#00d4ff', boxShadow: '0 0 6px #00d4ff' }} />
              Side Quest
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#4ade80', boxShadow: '0 0 8px #4ade80' }} />
              Activated
            </div>
          </div>
          <button
            onClick={() => onNavigate('quest-log')}
            className="btn-cyber flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
            style={{
              background: 'rgba(0,212,255,0.1)',
              border: '1px solid rgba(0,212,255,0.3)',
              color: '#00d4ff',
            }}
          >
            <Plus size={12} /> Add Quest
          </button>
        </div>
      </motion.div>

      {/* Network canvas */}
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex-1 glass relative overflow-hidden rounded-2xl"
        style={{ minHeight: 300 }}
      >
        {state.quests.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <Network size={48} style={{ color: 'rgba(0,212,255,0.3)' }} />
            <div className="text-center">
              <p className="text-white/40 text-sm">Your neural map is empty</p>
              <p className="text-white/25 text-xs mt-1">Add quests to see your network grow</p>
            </div>
            <button
              onClick={() => onNavigate('quest-log')}
              className="btn-cyber px-4 py-2 rounded-lg text-sm"
              style={{
                background: 'rgba(0,212,255,0.1)',
                border: '1px solid rgba(0,212,255,0.3)',
                color: '#00d4ff',
              }}
            >
              Go to Quest Log
            </button>
          </div>
        ) : (
          <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
            <defs>
              <filter id="nodeGlow">
                <feGaussianBlur stdDeviation="4" result="glow" />
                <feMerge>
                  <feMergeNode in="glow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="nodeGlowStrong">
                <feGaussianBlur stdDeviation="8" result="glow" />
                <feMerge>
                  <feMergeNode in="glow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <radialGradient id="coreGradMap">
                <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#9b5de5" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9b5de5" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#00d4ff" stopOpacity="0.5" />
              </linearGradient>
              <linearGradient id="lineGradActive" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4ade80" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#00d4ff" stopOpacity="0.7" />
              </linearGradient>
            </defs>

            {/* Center pulse */}
            <motion.circle
              cx={width / 2}
              cy={height / 2}
              r="30"
              fill="url(#coreGradMap)"
              animate={{ r: [26, 34, 26] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
            <circle
              cx={width / 2}
              cy={height / 2}
              r="8"
              fill="none"
              stroke="rgba(0,212,255,0.5)"
              strokeWidth="1.5"
            />
            <circle
              cx={width / 2}
              cy={height / 2}
              r="4"
              fill="#00d4ff"
              filter="url(#nodeGlow)"
            />

            {/* Connection lines */}
            {connections.map((conn, i) => {
              const len = Math.sqrt(
                Math.pow(conn.to.x - conn.from.x, 2) + Math.pow(conn.to.y - conn.from.y, 2),
              )
              return (
                <motion.line
                  key={i}
                  x1={conn.from.x}
                  y1={conn.from.y}
                  x2={conn.to.x}
                  y2={conn.to.y}
                  stroke={conn.completed ? 'url(#lineGradActive)' : 'url(#lineGrad)'}
                  strokeWidth={conn.completed ? 1.5 : 1}
                  strokeDasharray={len}
                  initial={{ strokeDashoffset: len, opacity: 0 }}
                  animate={{ strokeDashoffset: 0, opacity: 1 }}
                  transition={{ duration: 1.2, delay: 0.3 + i * 0.1, ease: 'easeOut' }}
                />
              )
            })}

            {/* Nodes */}
            {nodes.map((node, i) => {
              const { quest, x, y } = node
              const isMain = quest.type === 'main'
              const isCompleted = quest.completed
              const isHovered = hoveredNode === quest.id
              const r = isMain ? 22 : 16

              const nodeColor = isCompleted ? '#4ade80' : isMain ? '#9b5de5' : '#00d4ff'
              const glowColor = isCompleted
                ? 'rgba(74,222,128,0.6)'
                : isMain
                ? 'rgba(155,93,229,0.6)'
                : 'rgba(0,212,255,0.5)'

              return (
                <motion.g
                  key={quest.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', delay: 0.4 + i * 0.08 }}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredNode(quest.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  {/* Outer pulse ring */}
                  <motion.circle
                    cx={x}
                    cy={y}
                    r={r + 6}
                    fill="none"
                    stroke={nodeColor}
                    strokeWidth="1"
                    strokeOpacity="0.3"
                    animate={{ r: [r + 4, r + 10, r + 4], strokeOpacity: [0.3, 0.1, 0.3] }}
                    transition={{ duration: 2.5 + i * 0.3, repeat: Infinity, ease: 'easeInOut' }}
                  />

                  {/* Node fill */}
                  <circle
                    cx={x}
                    cy={y}
                    r={r}
                    fill={isCompleted ? 'rgba(74,222,128,0.15)' : isMain ? 'rgba(155,93,229,0.15)' : 'rgba(0,212,255,0.1)'}
                    stroke={nodeColor}
                    strokeWidth={isHovered ? 2.5 : 1.5}
                    filter={isHovered || isCompleted ? 'url(#nodeGlowStrong)' : 'url(#nodeGlow)'}
                  />

                  {/* Center dot */}
                  <circle
                    cx={x}
                    cy={y}
                    r={isCompleted ? 5 : 3}
                    fill={nodeColor}
                    style={{ filter: `drop-shadow(0 0 4px ${glowColor})` }}
                  />

                  {/* Completed checkmark-like cross */}
                  {isCompleted && (
                    <>
                      <line x1={x - 5} y1={y} x2={x + 5} y2={y} stroke={nodeColor} strokeWidth="1.5" />
                      <line x1={x} y1={y - 5} x2={x} y2={y + 5} stroke={nodeColor} strokeWidth="1.5" />
                    </>
                  )}

                  {/* Label */}
                  <text
                    x={x}
                    y={y + r + 14}
                    textAnchor="middle"
                    fill={isHovered ? '#fff' : 'rgba(255,255,255,0.65)'}
                    fontSize={isMain ? 11 : 10}
                    fontFamily="Inter, system-ui, sans-serif"
                    fontWeight={isMain ? 600 : 400}
                    style={{ userSelect: 'none' }}
                  >
                    {quest.title.length > 18 ? quest.title.slice(0, 16) + '…' : quest.title}
                  </text>

                  {/* XP badge */}
                  <text
                    x={x + r}
                    y={y - r + 4}
                    textAnchor="middle"
                    fill={nodeColor}
                    fontSize="8"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    opacity="0.8"
                  >
                    +{quest.xpReward}
                  </text>
                </motion.g>
              )
            })}
          </svg>
        )}

        {/* Hover tooltip */}
        <AnimatePresence>
          {hoveredQuest && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 8 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-4 left-4 glass p-4 rounded-xl pointer-events-none"
              style={{
                maxWidth: 260,
                border: hoveredQuest.type === 'main'
                  ? '1px solid rgba(155,93,229,0.4)'
                  : '1px solid rgba(0,212,255,0.4)',
                boxShadow: hoveredQuest.type === 'main'
                  ? '0 0 20px rgba(155,93,229,0.15)'
                  : '0 0 20px rgba(0,212,255,0.15)',
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="text-xxs font-mono px-2 py-0.5 rounded"
                  style={{
                    background: hoveredQuest.type === 'main' ? 'rgba(155,93,229,0.2)' : 'rgba(0,212,255,0.15)',
                    color: hoveredQuest.type === 'main' ? '#9b5de5' : '#00d4ff',
                  }}
                >
                  {hoveredQuest.type === 'main' ? 'MAIN QUEST' : 'SIDE QUEST'}
                </span>
                {hoveredQuest.completed && (
                  <span className="text-xxs font-mono px-2 py-0.5 rounded" style={{ background: 'rgba(74,222,128,0.15)', color: '#4ade80' }}>
                    COMPLETE
                  </span>
                )}
              </div>
              <div className="font-semibold text-sm text-white mb-1">{hoveredQuest.title}</div>
              {hoveredQuest.description && (
                <p className="text-xs text-white/50">{hoveredQuest.description}</p>
              )}
              <div className="mt-2 font-mono text-xs" style={{ color: '#00d4ff' }}>
                ⚡ +{hoveredQuest.xpReward} XP
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
