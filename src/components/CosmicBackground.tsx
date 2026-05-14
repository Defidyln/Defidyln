import { motion } from 'framer-motion'

export default function CosmicBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      {/* Base dark background */}
      <div className="absolute inset-0" style={{ background: '#080810' }} />

      {/* Large purple orb — top left */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: '60vw',
          height: '60vw',
          top: '-20%',
          left: '-15%',
          background: 'radial-gradient(circle, rgba(155,93,229,0.12) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
        animate={{
          x: [0, '5%', 0],
          y: [0, '8%', 0],
          scale: [1, 1.08, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Cyan orb — bottom right */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: '50vw',
          height: '50vw',
          bottom: '-15%',
          right: '-10%',
          background: 'radial-gradient(circle, rgba(0,212,255,0.1) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
        animate={{
          x: [0, '-6%', 0],
          y: [0, '-5%', 0],
          scale: [1, 1.12, 1],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Small pink accent — center right */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: '25vw',
          height: '25vw',
          top: '40%',
          right: '10%',
          background: 'radial-gradient(circle, rgba(247,37,133,0.07) 0%, transparent 70%)',
          filter: 'blur(30px)',
        }}
        animate={{
          y: [0, '-10%', 0],
          opacity: [0.6, 1, 0.6],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Grid overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Subtle vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(4,4,10,0.7) 100%)',
        }}
      />
    </div>
  )
}
