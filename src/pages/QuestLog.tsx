import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Crosshair, Plus, CheckCircle2, Trash2, X, Zap, Shield, Swords } from 'lucide-react'
import { useStore } from '../store'
import { Quest, QuestType } from '../types'

interface QuestLogProps {
  store: ReturnType<typeof useStore>
}

interface AddQuestForm {
  title: string
  description: string
  type: QuestType
  xpReward: number
  tags: string
}

function QuestCard({
  quest,
  onComplete,
  onDelete,
}: {
  quest: Quest
  onComplete: (id: string) => void
  onDelete: (id: string) => void
}) {
  const isMain = quest.type === 'main'
  const nodeColor = quest.completed ? '#4ade80' : isMain ? '#9b5de5' : '#00d4ff'
  const bgColor = quest.completed
    ? 'rgba(74,222,128,0.06)'
    : isMain
    ? 'rgba(155,93,229,0.06)'
    : 'rgba(0,212,255,0.04)'
  const borderColor = quest.completed
    ? 'rgba(74,222,128,0.2)'
    : isMain
    ? 'rgba(155,93,229,0.2)'
    : 'rgba(0,212,255,0.15)'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, y: -5 }}
      whileHover={{ borderColor: nodeColor, y: -1 }}
      className="relative rounded-xl p-4 transition-all"
      style={{ background: bgColor, border: `1px solid ${borderColor}` }}
    >
      {/* Glow accent line */}
      <div
        className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full"
        style={{ background: nodeColor, boxShadow: `0 0 6px ${nodeColor}` }}
      />

      <div className="pl-3">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xxs font-mono px-2 py-0.5 rounded"
              style={{ background: `${nodeColor}20`, color: nodeColor }}
            >
              {isMain ? 'MAIN QUEST' : 'SIDE QUEST'}
            </span>
            {quest.completed && (
              <span className="text-xxs font-mono px-2 py-0.5 rounded" style={{ background: 'rgba(74,222,128,0.12)', color: '#4ade80' }}>
                COMPLETE
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            {!quest.completed && (
              <motion.button
                onClick={() => onComplete(quest.id)}
                className="p-1.5 rounded-lg hover:bg-green-400/10 transition-colors"
                style={{ color: '#4ade80' }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                title="Complete quest"
              >
                <CheckCircle2 size={16} />
              </motion.button>
            )}
            <motion.button
              onClick={() => onDelete(quest.id)}
              className="p-1.5 rounded-lg hover:bg-red-400/10 transition-colors"
              style={{ color: 'rgba(255,255,255,0.25)' }}
              whileHover={{ scale: 1.1, color: '#f87171' }}
              whileTap={{ scale: 0.9 }}
              title="Delete quest"
            >
              <Trash2 size={14} />
            </motion.button>
          </div>
        </div>

        <h3
          className="font-semibold text-sm mb-1"
          style={{
            color: quest.completed ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.9)',
            textDecoration: quest.completed ? 'line-through' : 'none',
          }}
        >
          {quest.title}
        </h3>

        {quest.description && (
          <p className="text-xs text-white/40 mb-2">{quest.description}</p>
        )}

        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-1">
            {quest.tags?.map((tag) => (
              <span key={tag} className="tag-pill">{tag}</span>
            ))}
          </div>
          <div
            className="font-mono text-xs px-2 py-0.5 rounded flex-shrink-0"
            style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff' }}
          >
            ⚡ +{quest.xpReward} XP
          </div>
        </div>

        {quest.completedAt && (
          <div className="mt-2 text-xxs text-white/25 font-mono">
            Completed {new Date(quest.completedAt).toLocaleDateString()}
          </div>
        )}
      </div>
    </motion.div>
  )
}

function AddQuestModal({ onAdd, onClose }: { onAdd: (data: AddQuestForm) => void; onClose: () => void }) {
  const [form, setForm] = useState<AddQuestForm>({
    title: '',
    description: '',
    type: 'side',
    xpReward: 75,
    tags: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
    onAdd(form)
    onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="glass p-6 w-full max-w-md rounded-2xl"
        style={{ border: '1px solid rgba(0,212,255,0.2)', boxShadow: '0 0 40px rgba(0,212,255,0.1)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold gradient-text">New Quest</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white/70 transition-colors">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Quest type */}
          <div>
            <label className="label-cyber">Quest Type</label>
            <div className="grid grid-cols-2 gap-2">
              {(['main', 'side'] as QuestType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, type: t, xpReward: t === 'main' ? 300 : 75 }))}
                  className="py-3 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2"
                  style={{
                    background: form.type === t
                      ? t === 'main' ? 'rgba(155,93,229,0.2)' : 'rgba(0,212,255,0.15)'
                      : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${form.type === t ? (t === 'main' ? 'rgba(155,93,229,0.5)' : 'rgba(0,212,255,0.4)') : 'rgba(255,255,255,0.08)'}`,
                    color: form.type === t ? (t === 'main' ? '#9b5de5' : '#00d4ff') : 'rgba(255,255,255,0.4)',
                  }}
                >
                  {t === 'main' ? <Shield size={14} /> : <Swords size={14} />}
                  {t === 'main' ? 'Main Quest' : 'Side Quest'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label-cyber">Quest Title</label>
            <input
              type="text"
              className="input-cyber"
              placeholder="What is your quest?"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
              autoFocus
            />
          </div>

          <div>
            <label className="label-cyber">Description (optional)</label>
            <textarea
              className="input-cyber resize-none"
              rows={2}
              placeholder="Describe the objective..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div>
            <label className="label-cyber">Tags (comma separated)</label>
            <input
              type="text"
              className="input-cyber"
              placeholder="health, career, learning"
              value={form.tags}
              onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
            />
          </div>

          <div>
            <label className="label-cyber">XP Reward: {form.xpReward}</label>
            <input
              type="range"
              min="25"
              max="1000"
              step="25"
              value={form.xpReward}
              onChange={(e) => setForm((f) => ({ ...f, xpReward: Number(e.target.value) }))}
              className="slider-cyber"
              style={{
                background: `linear-gradient(to right, #9b5de5 0%, #9b5de5 ${((form.xpReward - 25) / 975) * 100}%, rgba(255,255,255,0.1) ${((form.xpReward - 25) / 975) * 100}%)`,
              }}
            />
          </div>

          <motion.button
            type="submit"
            className="btn-cyber w-full py-3 rounded-xl font-bold text-sm"
            style={{
              background: 'linear-gradient(135deg, rgba(155,93,229,0.2), rgba(0,212,255,0.15))',
              border: '1px solid rgba(155,93,229,0.4)',
              color: '#fff',
            }}
            whileHover={{ boxShadow: '0 0 20px rgba(155,93,229,0.3)' }}
            whileTap={{ scale: 0.97 }}
          >
            + Add to Quest Log
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default function QuestLog({ store }: QuestLogProps) {
  const { state, addQuest, completeQuest, deleteQuest } = store
  const [showAddModal, setShowAddModal] = useState(false)
  const [filter, setFilter] = useState<'all' | 'active' | 'complete'>('all')

  const mainQuests = state.quests.filter((q) => q.type === 'main')
  const sideQuests = state.quests.filter((q) => q.type === 'side')

  const filterQuests = (quests: Quest[]) => {
    if (filter === 'active') return quests.filter((q) => !q.completed)
    if (filter === 'complete') return quests.filter((q) => q.completed)
    return quests
  }

  const handleAddQuest = (data: AddQuestForm) => {
    const tags = data.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
    addQuest({
      title: data.title,
      description: data.description,
      type: data.type,
      xpReward: data.xpReward,
      tags,
    })
  }

  const totalXPEarned = state.quests
    .filter((q) => q.completed)
    .reduce((sum, q) => sum + q.xpReward, 0)

  return (
    <div className="h-full overflow-y-auto p-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto space-y-5"
      >
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="label-cyber">Objectives & Missions</div>
            <h1 className="text-2xl font-bold gradient-text flex items-center gap-2">
              <Crosshair size={22} />
              Quest Log
            </h1>
            <p className="text-white/40 text-xs mt-1">
              {state.quests.filter((q) => !q.completed).length} active ·{' '}
              {state.quests.filter((q) => q.completed).length} complete
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Total XP earned */}
            <div
              className="px-3 py-2 rounded-xl text-center"
              style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)' }}
            >
              <div className="font-mono text-sm font-bold neon-text-cyan">{totalXPEarned.toLocaleString()}</div>
              <div className="text-xxs text-white/30">XP Earned</div>
            </div>
            <motion.button
              onClick={() => setShowAddModal(true)}
              className="btn-cyber flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm"
              style={{
                background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(155,93,229,0.1))',
                border: '1px solid rgba(0,212,255,0.35)',
                color: '#00d4ff',
              }}
              whileHover={{ boxShadow: '0 0 20px rgba(0,212,255,0.25)' }}
              whileTap={{ scale: 0.95 }}
            >
              <Plus size={16} /> New Quest
            </motion.button>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2">
          {(['all', 'active', 'complete'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-lg text-xs font-mono capitalize transition-all"
              style={{
                background: filter === f ? 'rgba(0,212,255,0.12)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${filter === f ? 'rgba(0,212,255,0.35)' : 'rgba(255,255,255,0.06)'}`,
                color: filter === f ? '#00d4ff' : 'rgba(255,255,255,0.35)',
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Main Quests */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Shield size={14} style={{ color: '#9b5de5' }} />
            <span className="font-semibold text-sm" style={{ color: '#9b5de5' }}>Main Quests</span>
            <span
              className="font-mono text-xxs px-2 py-0.5 rounded"
              style={{ background: 'rgba(155,93,229,0.1)', color: '#9b5de5' }}
            >
              {filterQuests(mainQuests).length}
            </span>
          </div>

          <AnimatePresence mode="popLayout">
            {filterQuests(mainQuests).length > 0 ? (
              filterQuests(mainQuests).map((quest) => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  onComplete={completeQuest}
                  onDelete={deleteQuest}
                />
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass p-6 text-center rounded-xl"
                style={{ border: '1px dashed rgba(155,93,229,0.2)' }}
              >
                <Shield size={24} style={{ color: 'rgba(155,93,229,0.3)', margin: '0 auto 8px' }} />
                <p className="text-white/30 text-sm">No main quests. Add your primary objectives.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Side Quests */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Swords size={14} style={{ color: '#00d4ff' }} />
            <span className="font-semibold text-sm" style={{ color: '#00d4ff' }}>Side Quests</span>
            <span
              className="font-mono text-xxs px-2 py-0.5 rounded"
              style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff' }}
            >
              {filterQuests(sideQuests).length}
            </span>
          </div>

          <AnimatePresence mode="popLayout">
            {filterQuests(sideQuests).length > 0 ? (
              filterQuests(sideQuests).map((quest) => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  onComplete={completeQuest}
                  onDelete={deleteQuest}
                />
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass p-6 text-center rounded-xl"
                style={{ border: '1px dashed rgba(0,212,255,0.15)' }}
              >
                <Swords size={24} style={{ color: 'rgba(0,212,255,0.3)', margin: '0 auto 8px' }} />
                <p className="text-white/30 text-sm">No side quests. Break down your goals into smaller actions.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* XP Summary */}
        {state.quests.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="glass p-4 flex items-center justify-between"
            style={{ border: '1px solid rgba(0,212,255,0.1)' }}
          >
            <div className="flex items-center gap-2">
              <Zap size={14} style={{ color: '#00d4ff' }} />
              <span className="text-sm text-white/60">
                {state.quests.filter((q) => !q.completed).length} quests remaining
              </span>
            </div>
            <div className="font-mono text-sm" style={{ color: '#00d4ff' }}>
              Potential: +{state.quests.filter((q) => !q.completed).reduce((s, q) => s + q.xpReward, 0).toLocaleString()} XP
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Add Quest Modal */}
      <AnimatePresence>
        {showAddModal && (
          <AddQuestModal onAdd={handleAddQuest} onClose={() => setShowAddModal(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}
