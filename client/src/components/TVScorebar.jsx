const BALLS_PER_OVER = 6
const TOTAL_OVERS    = 6

function ballStyle(ball) {
  if (!ball)                   return { bg: 'transparent',           border: 'rgba(255,255,255,0.18)', color: 'transparent',    glow: 'none', label: '' }
  if (ball.isWicket)           return { bg: '#EF4444',               border: '#EF4444',                color: '#fff',           glow: '0 0 8px #EF4444', label: 'W' }
  if (ball.runsScored === 6)   return { bg: '#FFD700',               border: '#FFD700',                color: '#04081A',        glow: '0 0 10px rgba(255,215,0,0.9)', label: '6' }
  if (ball.runsScored === 4)   return { bg: '#3B82F6',               border: '#3B82F6',                color: '#fff',           glow: '0 0 8px rgba(59,130,246,0.8)', label: '4' }
  if (ball.runsScored === 0)   return { bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.18)', color: 'rgba(255,255,255,0.35)', glow: 'none', label: '·' }
  return { bg: 'rgba(255,255,255,0.12)', border: 'rgba(255,255,255,0.28)', color: '#fff', glow: 'none', label: String(ball.runsScored) }
}

function groupIntoOvers(balls) {
  const overs = []
  balls.forEach(b => {
    const total = overs.reduce((s, o) => s + o.length, 0)
    const idx   = Math.floor(total / BALLS_PER_OVER)
    if (!overs[idx]) overs[idx] = []
    overs[idx].push(b)
  })
  return overs
}

export default function TVScorebar({
  player, opponent, myScore, opponentScore,
  myWickets, opponentWickets, isBatter,
  innings, ballsBowled, target, ballHistory,
}) {
  const inningsBalls  = ballHistory.filter(b => b.innings === innings)
  const overs         = groupIntoOvers(inningsBalls)
  const currentOver   = overs[overs.length - 1] ?? []
  const completedOvers= overs.slice(0, -1)

  // Pad current over to 6 slots
  const slots = [...currentOver]
  while (slots.length < BALLS_PER_OVER) slots.push(null)

  const overNum   = Math.floor(ballsBowled / BALLS_PER_OVER)
  const ballInOvr = ballsBowled % BALLS_PER_OVER
  const ovrStr    = `${overNum}.${ballInOvr}`
  const ballsLeft = TOTAL_OVERS * BALLS_PER_OVER - ballsBowled

  const batterScore  = isBatter ? myScore : opponentScore
  const need         = target !== null ? Math.max(0, target - batterScore) : null
  const rrq          = (innings === 2 && target !== null && ballsLeft > 0)
    ? ((need / ballsLeft) * BALLS_PER_OVER).toFixed(1)
    : null

  return (
    <div style={s.bar}>
      {/* Previous overs strip */}
      {completedOvers.length > 0 && (
        <div style={s.prevStrip}>
          {completedOvers.map((ovr, i) => {
            const runs = ovr.reduce((sum, b) => sum + (b.isWicket ? 0 : b.runsScored), 0)
            const wkts = ovr.filter(b => b.isWicket).length
            return (
              <div key={i} style={s.prevOver}>
                <span style={s.prevOvrLabel}>{`OV${i + 1}`}</span>
                <div style={s.prevBalls}>
                  {ovr.map((b, j) => {
                    const st = ballStyle(b)
                    return (
                      <div key={j} style={{ ...s.prevDot, background: st.bg, borderColor: st.border, color: st.color, boxShadow: st.glow }}>
                        {st.label}
                      </div>
                    )
                  })}
                </div>
                <span style={s.prevRuns}>{runs}{wkts > 0 ? <span style={s.prevWkt}>{` ${wkts}W`}</span> : ''}</span>
              </div>
            )
          })}
        </div>
      )}

      {/* Divider */}
      <div style={s.divider} />

      {/* Main scoreboard row */}
      <div style={s.main}>
        {/* You */}
        <div style={{ ...s.team, ...(isBatter ? s.teamActive : {}) }}>
          <div style={s.teamName}>{player?.name ?? 'You'}</div>
          <div style={s.teamScore}>
            <span style={{ ...s.scoreNum, color: isBatter ? '#FFD700' : '#fff' }}>{myScore}</span>
            <span style={s.wktBadge}>{'/'}{myWickets}{'W'}</span>
          </div>
          {!isBatter && <div style={s.roleTag}>{'🎯 BOWL'}</div>}
          {isBatter  && <div style={{ ...s.roleTag, color: '#FFD700' }}>{'🏏 BAT'}</div>}
        </div>

        {/* Centre: over counter + current over balls */}
        <div style={s.centre}>
          <div style={s.ovrCounter}>
            <span style={s.ovrNum}>{ovrStr}</span>
            <span style={s.ovrLabel}>{'OV'}</span>
          </div>

          <div style={s.currentBalls}>
            {slots.map((ball, i) => {
              const st = ballStyle(ball)
              return (
                <div key={i} style={{ ...s.dot, background: ball ? st.bg : 'transparent', borderColor: st.border, color: st.color, boxShadow: st.glow }}>
                  {st.label}
                </div>
              )
            })}
          </div>

          {innings === 2 && target !== null ? (
            <div style={s.targetBox}>
              <span style={s.targetLabel}>{'TARGET'}</span>
              <span style={s.targetNum}>{target}</span>
              {need !== null && (
                <span style={s.needText}>
                  {`NEED ${need}`}
                  {rrq && <span style={s.rrq}>{` · RRQ ${rrq}`}</span>}
                </span>
              )}
            </div>
          ) : (
            <div style={s.ballsLeftBox}>
              <span style={s.ballsLeftNum}>{ballsLeft}</span>
              <span style={s.ballsLeftLabel}>{'BALLS LEFT'}</span>
            </div>
          )}
        </div>

        {/* Opponent */}
        <div style={{ ...s.team, textAlign: 'right', ...(!isBatter ? s.teamActive : {}) }}>
          <div style={s.teamName}>{opponent?.name ?? 'Opponent'}</div>
          <div style={s.teamScore}>
            <span style={s.wktBadge}>{opponentWickets}{'W/'}</span>
            <span style={{ ...s.scoreNum, color: !isBatter ? '#FFD700' : '#fff' }}>{opponentScore}</span>
          </div>
          {isBatter   && <div style={s.roleTag}>{'🎯 BOWL'}</div>}
          {!isBatter  && <div style={{ ...s.roleTag, color: '#FFD700' }}>{'🏏 BAT'}</div>}
        </div>
      </div>
    </div>
  )
}

const s = {
  bar: {
    position: 'fixed', bottom: 0, left: 0, right: 0,
    background: 'linear-gradient(180deg, rgba(4,8,26,0.96) 0%, rgba(4,8,26,0.99) 100%)',
    boxShadow: '0 -1px 0 rgba(255,215,0,0.20), 0 -4px 24px rgba(0,0,0,0.6)',
    borderTop: 'none',
    backdropFilter: 'blur(20px)',
    zIndex: 100,
    paddingBottom: 'env(safe-area-inset-bottom, 0px)',
  },

  prevStrip: {
    display: 'flex', gap: '0', overflowX: 'auto',
    padding: '6px 12px 0',
    scrollbarWidth: 'none',
  },
  prevOver: {
    display: 'flex', alignItems: 'center', gap: '4px',
    paddingRight: '12px',
    borderRight: '1px solid rgba(255,255,255,0.06)',
    marginRight: '12px',
    flexShrink: 0,
  },
  prevOvrLabel: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '10px', color: 'var(--dim)', letterSpacing: '0.5px', minWidth: '22px',
  },
  prevBalls: { display: 'flex', gap: '3px' },
  prevDot: {
    width: '18px', height: '18px', borderRadius: '50%',
    border: '1.5px solid', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '8px', fontWeight: '800', fontFamily: '"Bebas Neue", cursive', lineHeight: 1,
    flexShrink: 0,
  },
  prevRuns: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '13px', color: '#fff', letterSpacing: '0.5px', minWidth: '22px', textAlign: 'right',
  },
  prevWkt: { color: '#EF4444', fontSize: '10px' },

  divider: {
    height: '1px',
    background: 'linear-gradient(90deg, transparent, rgba(255,215,0,0.25), transparent)',
    margin: '6px 0 0',
  },

  main: {
    display: 'flex', alignItems: 'center',
    padding: '8px 12px 10px',
    gap: '8px',
  },

  team: {
    flex: '0 0 auto', minWidth: '70px', maxWidth: '90px',
  },
  teamActive: {},
  teamName: {
    fontSize: '10px', fontWeight: '700',
    color: 'var(--muted)', letterSpacing: '0.3px',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
    marginBottom: '2px',
  },
  teamScore: { display: 'flex', alignItems: 'baseline', gap: '2px', marginBottom: '2px' },
  scoreNum: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '30px', lineHeight: 1, letterSpacing: '1px',
    transition: 'color 0.3s',
  },
  wktBadge: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '13px', color: 'var(--dim)', lineHeight: 1,
  },
  roleTag: {
    fontSize: '8px', fontWeight: '800',
    letterSpacing: '0.8px', color: 'var(--dim)',
  },

  centre: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', gap: '5px',
  },
  ovrCounter: {
    display: 'flex', alignItems: 'baseline', gap: '3px',
  },
  ovrNum: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '18px', color: '#3B82F6', lineHeight: 1,
  },
  ovrLabel: {
    fontSize: '8px', fontWeight: '800',
    color: 'var(--dim)', letterSpacing: '1px',
  },
  currentBalls: { display: 'flex', gap: '4px' },
  dot: {
    width: '28px', height: '28px', borderRadius: '50%',
    border: '2px solid',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '12px', fontWeight: '800',
    fontFamily: '"Bebas Neue", cursive', lineHeight: 1,
    flexShrink: 0, transition: 'all 0.2s',
  },

  targetBox: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px',
  },
  targetLabel: {
    fontSize: '7px', fontWeight: '800',
    letterSpacing: '1.5px', color: 'var(--dim)',
  },
  targetNum: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '20px', color: '#FFD700', lineHeight: 1,
    textShadow: '0 0 12px rgba(255,215,0,0.5)',
  },
  needText: {
    fontSize: '8px', fontWeight: '700',
    color: '#EF4444', letterSpacing: '0.5px',
  },
  rrq: { color: 'var(--dim)' },

  ballsLeftBox: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px',
  },
  ballsLeftNum: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '20px', color: 'rgba(255,255,255,0.6)', lineHeight: 1,
  },
  ballsLeftLabel: {
    fontSize: '7px', fontWeight: '800',
    letterSpacing: '1px', color: 'var(--dim)',
  },
}
