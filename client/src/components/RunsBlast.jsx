import { useEffect } from 'react'

const CONFIG = {
  1: { color: '#06B6D4', glow: 'rgba(6,182,212,0.6)',   label: '1 RUN',      count: 10, tint: null },
  2: { color: '#22C55E', glow: 'rgba(34,197,94,0.6)',   label: '2 RUNS',     count: 12, tint: null },
  3: { color: '#A855F7', glow: 'rgba(168,85,247,0.6)',  label: '3 RUNS!',    count: 14, tint: null },
  4: { color: '#3B82F6', glow: 'rgba(59,130,246,0.65)', label: 'FOUR! ⚡',   count: 16, tint: null },
  5: { color: '#FF6B00', glow: 'rgba(255,107,0,0.65)',  label: 'FIVE! 🔥',   count: 16, tint: null },
  6: { color: '#FFD700', glow: 'rgba(255,215,0,0.65)',  label: 'MAXIMUM! 🔥', count: 20, tint: 'radial-gradient(ellipse at center, rgba(255,215,0,0.10) 0%, transparent 70%)' },
}

const PALETTES = {
  1: ['#06B6D4', '#0EA5E9'],
  2: ['#22C55E', '#4ADE80'],
  3: ['#A855F7', '#C084FC', '#8B5CF6'],
  4: ['#3B82F6', '#8B5CF6', '#22C55E', '#38BDF8'],
  5: ['#FF6B00', '#FBBF24', '#EF4444'],
  6: ['#FFD700', '#FCD34D', '#FF6B00', '#FBBF24'],
}

function buildParticles(runs) {
  const cfg = CONFIG[runs]
  const palette = PALETTES[runs]
  return Array.from({ length: cfg.count }, (_, i) => {
    const angle    = (i / cfg.count) * 2 * Math.PI
    const distance = 70 + Math.random() * (runs >= 4 ? 100 : 70)
    return {
      id:    `p-${i}`,
      tx:    Math.cos(angle) * distance,
      ty:    Math.sin(angle) * distance,
      color: palette[i % palette.length],
      size:  (runs >= 4 ? 5 : 4) + Math.random() * 7,
      delay: `${i * 0.018}s`,
    }
  })
}

export default function RunsBlast({ runs, onDone }) {
  useEffect(() => {
    const ms = runs >= 4 ? 1400 : 900
    const t = setTimeout(onDone, ms)
    return () => clearTimeout(t)
  }, [onDone, runs])

  const cfg       = CONFIG[runs] || CONFIG[1]
  const particles = buildParticles(runs)
  const duration   = runs >= 4 ? '1.4s' : '0.9s'
  let bgOpacity = '0.55'
  if (runs >= 4) bgOpacity = '0.65'
  if (runs === 6) bgOpacity = '0.75'
  const background = `rgba(4,8,26,${bgOpacity})`

  return (
    <div style={{ ...s.overlay, background }}>
      {cfg.tint && <div style={{ ...s.tint, background: cfg.tint }} />}

      <div style={{ ...s.ring, borderColor: cfg.glow }} />
      {runs === 6 && <div style={{ ...s.ring, width: '260px', height: '260px', opacity: 0.4, animationDelay: '0.15s' }} />}

      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            top: '50%', left: '50%',
            width: p.size, height: p.size,
            marginTop: -(p.size / 2), marginLeft: -(p.size / 2),
            borderRadius: '50%',
            background: p.color,
            boxShadow: `0 0 8px ${p.color}`,
            animation: `particleBlast 0.8s ease-out ${p.delay} forwards`,
            '--tx': `${p.tx}px`,
            '--ty': `${p.ty}px`,
          }}
        />
      ))}

      <div style={{
        ...s.num,
        color: cfg.color,
        textShadow: `0 0 40px ${cfg.glow}, 0 0 80px ${cfg.glow}`,
        fontSize: runs >= 4 ? '120px' : '90px',
        animation: `numBlast ${duration} ease-out forwards`,
      }}>
        {runs}
      </div>

      <div style={{
        ...s.label,
        color: cfg.color,
        textShadow: `0 0 20px ${cfg.glow}`,
        animation: `numBlast ${duration} ease-out 0.08s forwards`,
      }}>
        {cfg.label}
      </div>
    </div>
  )
}

const s = {
  overlay: {
    position: 'fixed', inset: 0,
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    zIndex: 200, pointerEvents: 'none',
    backdropFilter: 'blur(3px)',
  },
  tint: {
    position: 'absolute', inset: 0,
    pointerEvents: 'none',
  },
  ring: {
    position: 'absolute',
    width: '180px', height: '180px',
    borderRadius: '50%',
    border: '3px solid',
    animation: 'ringPulse 0.75s ease-out forwards',
  },
  num: {
    fontFamily: '"Bebas Neue", cursive',
    lineHeight: 1, letterSpacing: '4px',
    position: 'relative', zIndex: 1,
  },
  label: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '32px', letterSpacing: '3px',
    position: 'relative', zIndex: 1,
    marginTop: '6px',
  },
}
