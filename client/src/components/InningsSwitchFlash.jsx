export default function InningsSwitchFlash({ data, yourId }) {
  if (!data) return null

  const youBatNext = data.batter === yourId
  const firstBatter = data.bowler
  const firstScore  = data.scores?.[firstBatter] ?? 0

  return (
    <div style={s.card}>
      {/* Header */}
      <div style={s.header}>
        <div style={s.headerLine} />
        <span style={s.headerText}>INNINGS BREAK</span>
        <div style={s.headerLine} />
      </div>

      <div style={s.icon}>{'🏟️'}</div>

      <h2 style={s.title}>{'INNINGS OVER!'}</h2>

      {/* First innings total */}
      <div style={s.scoreBox}>
        <div style={s.scoreLabel}>{'FIRST INNINGS TOTAL'}</div>
        <div style={s.scoreNum}>{firstScore}</div>
        <div style={s.scoreUnit}>{'RUNS'}</div>
      </div>

      {/* Role for next innings */}
      <div style={youBatNext ? s.badgeBat : s.badgeBowl}>
        <span style={s.badgeIcon}>{youBatNext ? '🏏' : '🎯'}</span>
        <span style={s.badgeText}>
          {youBatNext
            ? 'YOUR TURN TO BAT — GO FOR IT!'
            : 'TIME TO BOWL — DEFEND THE TARGET!'}
        </span>
      </div>

      {youBatNext && (
        <p style={s.target}>
          {'Target: '}
          <strong style={{ color: '#FFD700' }}>{firstScore + 1}</strong>
          {' runs to win'}
        </p>
      )}
    </div>
  )
}

const s = {
  card: {
    width: '100%',
    maxWidth: '480px',
    background: 'linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.025) 100%)',
    border: '1px solid rgba(255,215,0,0.25)',
    borderRadius: '24px',
    padding: '32px 24px',
    textAlign: 'center',
    backdropFilter: 'blur(20px)',
    animation: 'popIn 0.25s ease',
    position: 'relative',
    zIndex: 1,
    boxShadow: '0 0 32px rgba(255,215,0,0.08), 0 8px 32px rgba(0,0,0,0.5)',
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '20px',
  },
  headerLine: {
    flex: 1,
    height: '1px',
    background: 'rgba(255,215,0,0.25)',
  },
  headerText: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '13px',
    letterSpacing: '3px',
    color: '#FFD700',
    whiteSpace: 'nowrap',
  },

  icon: {
    fontSize: '48px',
    marginBottom: '10px',
    filter: 'drop-shadow(0 0 16px rgba(255,215,0,0.4))',
  },

  title: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '38px',
    letterSpacing: '3px',
    color: '#fff',
    marginBottom: '22px',
    textShadow: '0 0 20px rgba(255,215,0,0.25)',
  },

  scoreBox: {
    background: 'rgba(255,215,0,0.07)',
    border: '1px solid rgba(255,215,0,0.25)',
    borderRadius: '16px',
    padding: '18px 24px',
    marginBottom: '20px',
    display: 'inline-block',
    minWidth: '160px',
  },
  scoreLabel: {
    fontSize: '9px',
    fontWeight: '700',
    letterSpacing: '2px',
    color: 'var(--dim)',
    textTransform: 'uppercase',
    marginBottom: '6px',
  },
  scoreNum: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '64px',
    color: '#FFD700',
    lineHeight: 1,
    textShadow: '0 0 24px rgba(255,215,0,0.5)',
    letterSpacing: '2px',
  },
  scoreUnit: {
    fontSize: '10px',
    fontWeight: '700',
    letterSpacing: '2px',
    color: 'var(--muted)',
    marginTop: '4px',
  },

  badgeBat: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    background: 'rgba(255,215,0,0.10)',
    border: '1px solid rgba(255,215,0,0.30)',
    borderRadius: '12px',
    padding: '12px 22px',
    marginBottom: '14px',
    boxShadow: '0 0 16px rgba(255,215,0,0.10)',
  },
  badgeBowl: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    background: 'rgba(59,130,246,0.10)',
    border: '1px solid rgba(59,130,246,0.30)',
    borderRadius: '12px',
    padding: '12px 22px',
    marginBottom: '14px',
  },
  badgeIcon: { fontSize: '20px' },
  badgeText: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '16px',
    letterSpacing: '1.5px',
    color: '#fff',
  },

  target: {
    color: 'var(--muted)',
    fontSize: '13px',
    fontWeight: '500',
  },
}
