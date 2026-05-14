import { AnimatePresence, motion } from 'framer-motion'

interface XPToastProps {
  xpGain: { amount: number; id: number } | null
}

export default function XPToast({ xpGain }: XPToastProps) {
  return (
    <AnimatePresence>
      {xpGain && (
        <motion.div
          key={xpGain.id}
          className="fixed z-50 pointer-events-none flex items-center gap-2"
          style={{
            bottom: '5rem',
            right: '1.5rem',
          }}
          initial={{ opacity: 0, y: 20, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30, scale: 1.1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          <div
            className="glass px-4 py-2 flex items-center gap-2 rounded-full"
            style={{
              border: '1px solid rgba(0,212,255,0.4)',
              boxShadow: '0 0 20px rgba(0,212,255,0.3), 0 4px 20px rgba(0,0,0,0.5)',
            }}
          >
            <span style={{ fontSize: '1rem' }}>⚡</span>
            <span
              className="font-mono font-bold text-sm"
              style={{ color: '#00d4ff', textShadow: '0 0 10px rgba(0,212,255,0.8)' }}
            >
              +{xpGain.amount} XP
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
