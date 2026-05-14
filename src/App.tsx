import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import CosmicBackground from './components/CosmicBackground'
import ParticleField from './components/ParticleField'
import Navigation from './components/Navigation'
import XPToast from './components/XPToast'
import CommandCenter from './pages/CommandCenter'
import NeuralMap from './pages/NeuralMap'
import DailySync from './pages/DailySync'
import QuestLog from './pages/QuestLog'
import MemoryArchive from './pages/MemoryArchive'
import { useStore } from './store'
import { Page } from './types'

const pageVariants = {
  initial: { opacity: 0, y: 12, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -8, filter: 'blur(4px)' },
}

const pageTransition = { duration: 0.25, ease: 'easeOut' }

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('command-center')
  const [navCollapsed, setNavCollapsed] = useState(false)
  const store = useStore()

  const renderPage = () => {
    switch (currentPage) {
      case 'command-center':
        return <CommandCenter store={store} onNavigate={setCurrentPage} />
      case 'neural-map':
        return <NeuralMap store={store} onNavigate={setCurrentPage} />
      case 'daily-sync':
        return <DailySync store={store} />
      case 'quest-log':
        return <QuestLog store={store} />
      case 'memory-archive':
        return <MemoryArchive store={store} />
      default:
        return <CommandCenter store={store} onNavigate={setCurrentPage} />
    }
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ position: 'relative' }}>
      {/* Layered backgrounds */}
      <CosmicBackground />
      <ParticleField />

      {/* Navigation sidebar */}
      <Navigation
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        xp={store.state.xp}
        level={store.state.level}
        streak={store.state.streak}
        collapsed={navCollapsed}
        onToggleCollapse={() => setNavCollapsed((v) => !v)}
      />

      {/* Main content */}
      <main
        className="flex-1 overflow-hidden relative"
        style={{ zIndex: 10 }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={pageTransition}
            className="h-full"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* XP toast */}
      <XPToast xpGain={store.xpGain} />
    </div>
  )
}
