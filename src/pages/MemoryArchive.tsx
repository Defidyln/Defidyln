import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Archive, Plus, Trash2, X, Search, Tag } from 'lucide-react'
import { useStore } from '../store'
import { Memory } from '../types'

interface MemoryArchiveProps {
  store: ReturnType<typeof useStore>
}

function MemoryCard({
  memory,
  onDelete,
}: {
  memory: Memory
  onDelete: (id: string) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const isLong = memory.content.length > 150

  const relativeDate = (iso: string) => {
    const now = Date.now()
    const then = new Date(iso).getTime()
    const diff = now - then
    const days = Math.floor(diff / 86400000)
    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days}d ago`
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ borderColor: 'rgba(155,93,229,0.3)', y: -1 }}
      className="glass rounded-xl p-5 cursor-pointer transition-all relative overflow-hidden"
      style={{ border: '1px solid rgba(255,255,255,0.06)' }}
      onClick={() => isLong && setExpanded((v) => !v)}
    >
      {/* Purple glow accent */}
      <div
        className="absolute top-0 left-0 right-0 h-px rounded-t-xl"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(155,93,229,0.4), transparent)' }}
      />

      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-white/90 mb-1 leading-snug">
            {memory.title}
          </div>
          <div className="font-mono text-xxs text-white/30">{relativeDate(memory.createdAt)}</div>
        </div>
        <motion.button
          onClick={(e) => { e.stopPropagation(); onDelete(memory.id) }}
          className="p-1.5 rounded-lg flex-shrink-0"
          style={{ color: 'rgba(255,255,255,0.2)' }}
          whileHover={{ color: '#f87171', background: 'rgba(248,113,113,0.1)' }}
          whileTap={{ scale: 0.9 }}
        >
          <Trash2 size={13} />
        </motion.button>
      </div>

      <p
        className="text-sm text-white/55 leading-relaxed"
        style={{
          display: '-webkit-box',
          WebkitLineClamp: expanded ? undefined : 3,
          WebkitBoxOrient: 'vertical',
          overflow: expanded ? 'visible' : 'hidden',
        }}
      >
        {memory.content}
      </p>

      {isLong && (
        <button
          className="mt-1 text-xxs font-mono text-white/25 hover:text-white/50 transition-colors"
          onClick={(e) => { e.stopPropagation(); setExpanded((v) => !v) }}
        >
          {expanded ? '↑ Collapse' : '↓ Read more'}
        </button>
      )}

      {memory.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {memory.tags.map((tag) => (
            <span key={tag} className="tag-pill">{tag}</span>
          ))}
        </div>
      )}
    </motion.div>
  )
}

function AddMemoryModal({ onAdd, onClose }: { onAdd: (data: { title: string; content: string; tags: string[] }) => void; onClose: () => void }) {
  const [form, setForm] = useState({ title: '', content: '', tags: '' })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) return
    const tags = form.tags.split(',').map((t) => t.trim()).filter(Boolean)
    onAdd({ title: form.title, content: form.content, tags })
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
        className="glass p-6 w-full max-w-lg rounded-2xl"
        style={{ border: '1px solid rgba(155,93,229,0.25)', boxShadow: '0 0 40px rgba(155,93,229,0.1)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-bold gradient-text-warm">New Memory</h2>
            <div className="text-xxs text-white/30 font-mono mt-0.5">Storing to Memory Archive · +50 XP</div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white/70 transition-colors">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-cyber">Memory Title</label>
            <input
              type="text"
              className="input-cyber"
              placeholder="Name this memory..."
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
              autoFocus
            />
          </div>

          <div>
            <label className="label-cyber">Content</label>
            <textarea
              className="input-cyber resize-none"
              rows={5}
              placeholder="What do you want to remember? Insights, reflections, breakthroughs..."
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              required
            />
          </div>

          <div>
            <label className="label-cyber">Memory Signals (tags)</label>
            <input
              type="text"
              className="input-cyber"
              placeholder="insight, breakthrough, vision"
              value={form.tags}
              onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
            />
          </div>

          <motion.button
            type="submit"
            className="btn-cyber w-full py-3 rounded-xl font-bold text-sm"
            style={{
              background: 'linear-gradient(135deg, rgba(247,37,133,0.15), rgba(155,93,229,0.15))',
              border: '1px solid rgba(155,93,229,0.4)',
              color: '#fff',
            }}
            whileHover={{ boxShadow: '0 0 20px rgba(155,93,229,0.3)' }}
            whileTap={{ scale: 0.97 }}
          >
            Store Memory → +50 XP
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default function MemoryArchive({ store }: MemoryArchiveProps) {
  const { state, addMemory, deleteMemory } = store
  const [showAddModal, setShowAddModal] = useState(false)
  const [search, setSearch] = useState('')
  const [activeTag, setActiveTag] = useState<string | null>(null)

  const allTags = useMemo(() => {
    const tagSet = new Set<string>()
    state.memories.forEach((m) => m.tags.forEach((t) => tagSet.add(t)))
    return Array.from(tagSet)
  }, [state.memories])

  const filteredMemories = useMemo(() => {
    return state.memories.filter((m: Memory) => {
      const matchesSearch =
        !search ||
        m.title.toLowerCase().includes(search.toLowerCase()) ||
        m.content.toLowerCase().includes(search.toLowerCase()) ||
        m.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
      const matchesTag = !activeTag || m.tags.includes(activeTag)
      return matchesSearch && matchesTag
    })
  }, [state.memories, search, activeTag])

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
            <div className="label-cyber">Personal Knowledge Base</div>
            <h1 className="text-2xl font-bold gradient-text-warm flex items-center gap-2">
              <Archive size={22} />
              Memory Archive
            </h1>
            <p className="text-white/40 text-xs mt-1">
              {state.memories.length} memories stored · {allTags.length} signals
            </p>
          </div>
          <motion.button
            onClick={() => setShowAddModal(true)}
            className="btn-cyber flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm"
            style={{
              background: 'linear-gradient(135deg, rgba(247,37,133,0.15), rgba(155,93,229,0.1))',
              border: '1px solid rgba(155,93,229,0.35)',
              color: '#9b5de5',
            }}
            whileHover={{ boxShadow: '0 0 20px rgba(155,93,229,0.25)' }}
            whileTap={{ scale: 0.95 }}
          >
            <Plus size={16} /> New Memory
          </motion.button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            className="input-cyber pl-9"
            placeholder="Search memories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Tag filter */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2 items-center">
            <Tag size={12} className="text-white/30" />
            <button
              onClick={() => setActiveTag(null)}
              className={`tag-pill ${!activeTag ? 'active' : ''}`}
            >
              all
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                className={`tag-pill ${activeTag === tag ? 'active' : ''}`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* Memory grid */}
        {filteredMemories.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass p-10 text-center rounded-2xl"
            style={{ border: '1px dashed rgba(155,93,229,0.2)' }}
          >
            <Archive size={36} style={{ color: 'rgba(155,93,229,0.3)', margin: '0 auto 12px' }} />
            <p className="text-white/30 text-sm">
              {state.memories.length === 0
                ? 'Your memory archive is empty. Store your first insight.'
                : 'No memories match your filters.'}
            </p>
            {state.memories.length === 0 && (
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-4 btn-cyber px-4 py-2 rounded-lg text-sm"
                style={{
                  background: 'rgba(155,93,229,0.1)',
                  border: '1px solid rgba(155,93,229,0.3)',
                  color: '#9b5de5',
                }}
              >
                Store First Memory
              </button>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredMemories.map((memory) => (
                <MemoryCard key={memory.id} memory={memory} onDelete={deleteMemory} />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Stats footer */}
        {state.memories.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="glass p-4 flex items-center justify-between"
            style={{ border: '1px solid rgba(155,93,229,0.1)' }}
          >
            <div className="flex items-center gap-2 text-white/40 text-xs">
              <Archive size={12} />
              {state.memories.length} memories stored
            </div>
            <div className="font-mono text-xs" style={{ color: '#9b5de5' }}>
              +{state.memories.length * 50} XP from memories
            </div>
          </motion.div>
        )}
      </motion.div>

      <AnimatePresence>
        {showAddModal && (
          <AddMemoryModal onAdd={addMemory} onClose={() => setShowAddModal(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}
