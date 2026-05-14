const WICKET_TOTAL    = 2
const BALLS_PER_OVER  = 6
const TOTAL_OVERS     = 6

function oversDisplay(ballsBowled) {
  const overs = Math.floor(ballsBowled / BALLS_PER_OVER)
  const balls = ballsBowled % BALLS_PER_OVER
  return `${overs}.${balls}`
}

function runRate(score, ballsBowled) {
  if (ballsBowled === 0) return '0.00'
  return ((score / ballsBowled) * BALLS_PER_OVER).toFixed(2)
}

export default function ScoreBoard({
  player, opponent, myScore, opponentScore,
  myWickets, opponentWickets, isBatter, innings,
  ballsBowled, target,
}) {
  const ovr         = oversDisplay(ballsBowled)
  const ballsLeft   = TOTAL_OVERS * BALLS_PER_OVER - ballsBowled
  const batterScore = isBatter ? myScore : opponentScore
  const rr          = runRate(batterScore, ballsBowled)

  return (
    <div style={s.wrap}>
      {/* Main scoreboard row */}
      <div style={s.board}>
        <Panel
          name={player?.name ?? 'You'}
          score={myScore}
          wickets={myWickets}
          isBatter={isBatter}
          coins={player?.coins}
          isYou
        />

        {/* Centre column */}
        <div style={s.mid}>
          <div style={s.innPill}>
            <span style={s.innLabel}>{'INN'}</span>
            <span style={s.innNum}>{innings}</span>
          </div>
          <div style={s.vs}>{'VS'}</div>
          <div style={s.ovrPill}>
            <span style={s.ovrLabel}>{'OVR'}</span>
            <span style={s.ovrNum}>{ovr}</span>
          </div>
        </div>

        <Panel
          name={opponent?.name ?? 'Opponent'}
          score={opponentScore}
          wickets={opponentWickets}
          isBatter={!isBatter}
        />
      </div>

      {/* Stats bar */}
      <div style={s.statsBar}>
        <Stat label="BALLS LEFT" value={ballsLeft} />
        <div style={s.statDiv} />
        <Stat label="RUN RATE" value={rr} />
        <div style={s.statDiv} />
        {innings === 2 && target !== null
          ? <Stat label="TARGET" value={target} highlight />
          : <Stat label="OVERS" value={`${TOTAL_OVERS} OV`} />
        }
        {innings === 2 && target !== null && (
          <>
            <div style={s.statDiv} />
            <Stat
              label="NEED"
              value={Math.max(0, target - batterScore)}
              highlight={target - batterScore > 0}
            />
          </>
        )}
      </div>
    </div>
  )
}

function Panel({ name, score, wickets, isBatter, coins, isYou }) {
  return (
    <div style={{ ...s.panel, ...(isBatter ? s.panelActive : {}) }}>
      <div style={{
        ...s.roleBadge,
        background: isBatter ? 'rgba(255,215,0,0.12)' : 'rgba(255,255,255,0.05)',
        boxShadow:  isBatter ? '0 0 0 1px rgba(255,215,0,0.30)' : '0 0 0 1px rgba(255,255,255,0.08)',
        color:      isBatter ? '#FFD700' : 'var(--muted)',
      }}>
        {isBatter ? '🏏 BAT' : '🎯 BOWL'}
      </div>

      <div style={s.name}>
        {name}
        {isYou && coins != null && <span style={s.coins}>{' 🪙'}{coins}</span>}
      </div>

      <div style={{
        ...s.score,
        color:      isBatter ? '#FFD700' : '#fff',
        textShadow: isBatter ? '0 0 20px rgba(255,215,0,0.45)' : 'none',
      }}>
        {score}
      </div>

      <div style={s.dots}>
        {Array.from({ length: WICKET_TOTAL }, (_, i) => (
          <span key={i} style={{
            ...s.dot,
            background: i < wickets ? 'var(--red)' : 'rgba(255,255,255,0.12)',
            boxShadow:  i < wickets ? '0 0 8px var(--red), 0 0 16px rgba(239,68,68,0.4)' : 'none',
          }} />
        ))}
      </div>
    </div>
  )
}

function Stat({ label, value, highlight }) {
  return (
    <div style={s.stat}>
      <div style={s.statLabel}>{label}</div>
      <div style={{ ...s.statValue, color: highlight ? '#FFD700' : '#fff' }}>{value}</div>
    </div>
  )
}

const s = {
  wrap: {
    width: '100%', maxWidth: '480px',
    display: 'flex', flexDirection: 'column', gap: '6px',
    position: 'relative', zIndex: 1,
  },

  board: {
    display: 'flex', alignItems: 'center', gap: '8px',
    background: 'linear-gradient(160deg, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0.022) 100%)',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.18), 0 0 0 3px rgba(255,107,0,0.06), 0 8px 32px rgba(0,0,0,0.4)',
    border: 'none',
    borderRadius: '22px 22px 10px 10px',
    padding: '14px 12px',
    backdropFilter: 'blur(16px)',
  },

  panel: {
    flex: 1, textAlign: 'center',
    padding: '8px 6px', borderRadius: '14px',
    transition: 'background 0.3s',
  },
  panelActive: {
    background: 'rgba(255,215,0,0.06)',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.18), 0 0 20px rgba(255,215,0,0.08)',
  },

  roleBadge: {
    display: 'inline-flex', alignItems: 'center', gap: '4px',
    fontSize: '9px', fontWeight: '700', letterSpacing: '0.8px',
    border: 'none', borderRadius: '6px',
    padding: '3px 8px', marginBottom: '4px',
  },
  name: {
    fontSize: '11px', fontWeight: '700', color: 'var(--text)',
    marginBottom: '2px',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  coins: { color: '#FFD700', fontWeight: '600', fontSize: '10px' },
  score: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '48px', lineHeight: 1,
    marginBottom: '6px', letterSpacing: '1px',
    transition: 'color 0.3s, text-shadow 0.3s',
  },
  dots: { display: 'flex', justifyContent: 'center', gap: '6px' },
  dot: {
    width: '9px', height: '9px', borderRadius: '50%',
    display: 'inline-block',
    transition: 'background 0.25s, box-shadow 0.25s',
  },

  mid: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', gap: '5px', minWidth: '44px',
  },
  innPill: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    background: 'rgba(255,215,0,0.08)',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.20)',
    border: 'none', borderRadius: '8px', padding: '3px 8px',
  },
  innLabel: {
    fontSize: '7px', fontWeight: '700',
    color: 'var(--dim)', letterSpacing: '1px', lineHeight: 1,
  },
  innNum: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '16px', color: '#FFD700', lineHeight: 1,
  },
  vs: { fontSize: '9px', fontWeight: '800', color: 'var(--dim)', letterSpacing: '1px' },
  ovrPill: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    background: 'rgba(59,130,246,0.08)',
    boxShadow: '0 0 0 1px rgba(59,130,246,0.20)',
    border: 'none', borderRadius: '8px', padding: '3px 8px',
  },
  ovrLabel: {
    fontSize: '7px', fontWeight: '700',
    color: 'var(--dim)', letterSpacing: '1px', lineHeight: 1,
  },
  ovrNum: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '16px', color: '#3B82F6', lineHeight: 1,
  },

  /* Stats bar */
  statsBar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-around',
    background: 'rgba(255,255,255,0.03)',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.10)',
    border: 'none',
    borderRadius: '10px 10px 18px 18px',
    padding: '8px 16px',
    backdropFilter: 'blur(10px)',
  },
  stat: { textAlign: 'center', flex: 1 },
  statLabel: {
    fontSize: '7px', fontWeight: '700',
    letterSpacing: '1.2px', color: 'var(--dim)',
    marginBottom: '2px',
  },
  statValue: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '16px', lineHeight: 1, letterSpacing: '0.5px',
  },
  statDiv: {
    width: '1px', height: '24px',
    background: 'rgba(255,255,255,0.08)',
    flexShrink: 0,
  },
}
