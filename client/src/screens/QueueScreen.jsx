import { useEffect, useState } from 'react'

export default function QueueScreen({ player }) {
  const [dots, setDots] = useState(1)

  useEffect(() => {
    const t = setInterval(() => setDots(d => (d === 3 ? 1 : d + 1)), 500)
    return () => clearInterval(t)
  }, [])

  return (
    <div style={s.page}>
      <div style={s.floodLeft} />
      <div style={s.floodRight} />

      <div style={s.card}>
        {/* Loader ring */}
        <div style={s.loaderWrap}>
          <div style={s.ringOuter} />
          <div style={s.ringInner} />
          <span style={s.bat}>{'🏏'}</span>
        </div>

        <h2 style={s.title}>
          {'SEARCHING FOR OPPONENT'}
          {'.'.repeat(dots)}
        </h2>
        <p style={s.sub}>Getting your opponent from the nets{'.'.repeat(dots)}</p>

        {player && (
          <div style={s.playerChip}>
            <div style={s.chipAvatar}>
              {player.name.charAt(0).toUpperCase()}
            </div>
            <div style={s.chipInfo}>
              <span style={s.chipName}>{player.name}</span>
              <span style={s.chipCoins}>{'🪙'} {player.coins} coins</span>
            </div>
          </div>
        )}

        <div style={s.liveTag}>
          <span style={s.liveDot} />
          {'LIVE MATCHMAKING'}
        </div>
      </div>
    </div>
  )
}

const s = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#04081A',
    position: 'relative',
    overflow: 'hidden',
  },
  floodLeft: {
    position: 'fixed',
    top: '-10%',
    left: '-10%',
    width: '65vw',
    height: '80vh',
    background: 'radial-gradient(ellipse at top left, rgba(255,215,0,0.11) 0%, rgba(255,107,0,0.05) 35%, transparent 70%)',
    pointerEvents: 'none',
    animation: 'floodlightSweep 4s ease-in-out infinite',
  },
  floodRight: {
    position: 'fixed',
    top: '-10%',
    right: '-10%',
    width: '65vw',
    height: '80vh',
    background: 'radial-gradient(ellipse at top right, rgba(255,215,0,0.11) 0%, rgba(255,107,0,0.05) 35%, transparent 70%)',
    pointerEvents: 'none',
    animation: 'floodlightSweep 4s ease-in-out infinite 2s',
  },

  card: {
    textAlign: 'center',
    padding: '56px 40px',
    animation: 'fadeUp 0.4s ease',
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
  },

  loaderWrap: {
    width: '100px',
    height: '100px',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringOuter: {
    position: 'absolute',
    inset: 0,
    border: '3px solid rgba(255,215,0,0.12)',
    borderTopColor: '#FFD700',
    borderRadius: '50%',
    animation: 'spin 0.85s linear infinite',
  },
  ringInner: {
    position: 'absolute',
    inset: '12px',
    border: '2px solid rgba(255,107,0,0.12)',
    borderBottomColor: '#FF6B00',
    borderRadius: '50%',
    animation: 'spin 1.4s linear infinite reverse',
  },
  bat: {
    fontSize: '36px',
    position: 'relative',
    zIndex: 1,
    filter: 'drop-shadow(0 0 12px rgba(255,215,0,0.5))',
  },

  title: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '32px',
    letterSpacing: '3px',
    color: '#FFD700',
    lineHeight: 1.1,
    textShadow: '0 0 24px rgba(255,215,0,0.4)',
  },
  sub: {
    color: 'var(--muted)',
    fontSize: '14px',
    fontWeight: '500',
    letterSpacing: '0.2px',
  },

  playerChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '14px',
    background: 'linear-gradient(135deg, rgba(255,255,255,0.055), rgba(255,255,255,0.025))',
    border: '1px solid var(--border-up)',
    borderRadius: '60px',
    padding: '12px 24px 12px 12px',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.08)',
  },
  chipAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
    color: '#04081A',
    fontSize: '16px',
    fontWeight: '900',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  chipInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '2px',
  },
  chipName: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#fff',
    lineHeight: 1.2,
  },
  chipCoins: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#FFD700',
    lineHeight: 1.2,
  },

  liveTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    background: 'rgba(239,68,68,0.10)',
    border: '1px solid rgba(239,68,68,0.28)',
    borderRadius: '20px',
    padding: '6px 16px',
    fontSize: '10px',
    fontWeight: '800',
    color: '#EF4444',
    letterSpacing: '1.8px',
  },
  liveDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#EF4444',
    animation: 'pulse 1s infinite',
    display: 'inline-block',
  },
}
