const BALLS_PER_OVER = 6

function getBallStyle(ball) {
  if (!ball) return { bg: 'transparent', border: 'rgba(255,255,255,0.12)', color: 'transparent', glow: 'none', label: '' }
  if (ball.isWicket)           return { bg: '#EF4444', border: '#EF4444', color: '#fff', glow: '0 0 8px #EF4444', label: 'W' }
  if (ball.runsScored === 6)   return { bg: '#FFD700', border: '#FFD700', color: '#04081A', glow: '0 0 12px rgba(255,215,0,0.8)', label: '6' }
  if (ball.runsScored === 4)   return { bg: '#3B82F6', border: '#3B82F6', color: '#fff', glow: '0 0 8px rgba(59,130,246,0.7)', label: '4' }
  if (ball.runsScored === 0)   return { bg: 'rgba(255,255,255,0.06)', border: 'rgba(255,255,255,0.15)', color: 'var(--dim)', glow: 'none', label: '·' }
  return { bg: 'rgba(255,255,255,0.10)', border: 'rgba(255,255,255,0.20)', color: '#fff', glow: 'none', label: String(ball.runsScored) }
}

function groupByOver(balls) {
  const overs = []
  balls.forEach(ball => {
    const idx = Math.floor(overs.reduce((s, o) => s + o.length, 0) / BALLS_PER_OVER)
    if (!overs[idx]) overs[idx] = []
    overs[idx].push(ball)
  })
  return overs
}

export default function OverHistory({ ballHistory, innings }) {
  const inningsBalls = ballHistory.filter(b => b.innings === innings)
  if (inningsBalls.length === 0) return null

  const overs = groupByOver(inningsBalls)

  return (
    <div style={s.wrap}>
      {/* Header */}
      <div style={s.header}>
        <div style={s.headerLine} />
        <span style={s.headerText}>{'OVER HISTORY'}</span>
        <div style={s.headerLine} />
      </div>

      <div style={s.overList}>
        {overs.map((overBalls, overIdx) => {
          const isCurrentOver = overIdx === overs.length - 1 && overBalls.length < BALLS_PER_OVER
          const overRuns = overBalls.reduce((s, b) => s + (b.isWicket ? 0 : b.runsScored), 0)
          const overWkts = overBalls.filter(b => b.isWicket).length

          // Pad current over with empty slots
          const slots = [...overBalls]
          if (isCurrentOver) {
            while (slots.length < BALLS_PER_OVER) slots.push(null)
          }

          return (
            <div key={overIdx} style={isCurrentOver ? s.currentRow : s.completedRow}>
              {/* Over label */}
              <div style={isCurrentOver ? s.ovrLabelCurrent : s.ovrLabel}>
                {`OV${overIdx + 1}`}
                {isCurrentOver && <span style={s.nowPip}>{'NOW'}</span>}
              </div>

              {/* Ball dots */}
              <div style={s.balls}>
                {slots.map((ball, ballIdx) => {
                  const st = getBallStyle(ball)
                  return (
                    <div
                      key={ballIdx}
                      style={{
                        ...(isCurrentOver ? s.dotLg : s.dotSm),
                        background:  ball ? st.bg : 'transparent',
                        borderColor: st.border,
                        color:       st.color,
                        boxShadow:   st.glow,
                      }}
                    >
                      {isCurrentOver ? st.label : (ball ? st.label : '')}
                    </div>
                  )
                })}
              </div>

              {/* Over summary (completed overs only) */}
              {!isCurrentOver && (
                <div style={s.summary}>
                  <span style={s.sumRuns}>{overRuns}</span>
                  {overWkts > 0 && <span style={s.sumWkt}>{`${overWkts}W`}</span>}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

const s = {
  wrap: {
    width: '100%', maxWidth: '480px',
    background: 'linear-gradient(160deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.015) 100%)',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.12)',
    border: 'none',
    borderRadius: '16px',
    padding: '12px 14px',
    backdropFilter: 'blur(12px)',
    position: 'relative', zIndex: 1,
  },

  header: {
    display: 'flex', alignItems: 'center', gap: '8px',
    marginBottom: '10px',
  },
  headerLine: {
    flex: 1, height: '1px',
    background: 'rgba(255,215,0,0.15)',
  },
  headerText: {
    fontSize: '8px', fontWeight: '800',
    letterSpacing: '2.5px', color: 'rgba(255,215,0,0.5)',
    whiteSpace: 'nowrap',
  },

  overList: {
    display: 'flex', flexDirection: 'column', gap: '6px',
  },

  completedRow: {
    display: 'flex', alignItems: 'center', gap: '8px',
  },
  currentRow: {
    display: 'flex', alignItems: 'center', gap: '8px',
    background: 'rgba(255,215,0,0.04)',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.18)',
    borderRadius: '10px',
    padding: '6px 8px',
  },

  ovrLabel: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '11px', color: 'var(--dim)',
    letterSpacing: '0.5px', minWidth: '28px',
    lineHeight: 1,
  },
  ovrLabelCurrent: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '11px', color: '#FFD700',
    letterSpacing: '0.5px', minWidth: '28px',
    lineHeight: 1,
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
  },
  nowPip: {
    fontSize: '7px', fontWeight: '800',
    letterSpacing: '1px', color: '#FF6B00',
  },

  balls: {
    display: 'flex', gap: '4px', flex: 1,
  },

  dotSm: {
    width: '22px', height: '22px',
    borderRadius: '50%',
    border: '1.5px solid',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '10px', fontWeight: '800',
    fontFamily: '"Bebas Neue", cursive',
    letterSpacing: 0, lineHeight: 1,
    flexShrink: 0,
  },
  dotLg: {
    width: '36px', height: '36px',
    borderRadius: '50%',
    border: '2px solid',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '15px', fontWeight: '800',
    fontFamily: '"Bebas Neue", cursive',
    letterSpacing: 0, lineHeight: 1,
    flexShrink: 0,
    transition: 'all 0.2s',
  },

  summary: {
    display: 'flex', alignItems: 'center', gap: '4px',
    minWidth: '36px', justifyContent: 'flex-end',
  },
  sumRuns: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '15px', color: '#fff', lineHeight: 1,
  },
  sumWkt: {
    fontSize: '9px', fontWeight: '800',
    color: '#EF4444', letterSpacing: '0.5px',
  },
}
