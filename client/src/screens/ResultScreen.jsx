function winSubtitle(reason) {
  if (reason === 'disconnect')      return 'Opponent disconnected from the match'
  if (reason === 'timeout_forfeit') return 'Opponent timed out three times'
  if (reason === 'forfeit')         return 'Opponent forfeited the match'
  return null
}

export default function ResultScreen({ resultData, player, duelState, onPlayAgain, onExit }) {
  const won = resultData?.winnerId === player?.id

  const myScore       = duelState?.scores?.[player?.id] ?? 0
  const opponentId    = won ? resultData?.loserId : resultData?.winnerId
  const opponentScore = duelState?.scores?.[opponentId] ?? 0
  const newCoins      = resultData?.coins?.[player?.id] ?? player?.coins
  const coinDelta     = won ? '+50' : '-50'
  const sub           = won ? winSubtitle(resultData?.reason) : null

  return (
    <div style={s.page}>
      <div style={s.floodLeft} />
      <div style={s.floodRight} />

      <div style={s.card}>
        {/* Trophy / skull */}
        <div style={s.trophyWrap}>
          <span style={s.trophy}>{won ? '🏆' : '💀'}</span>
          {won && <div style={s.trophyRing} />}
        </div>

        {/* Result label */}
        <div style={s.resultLabel}>
          {'MATCH RESULT'}
        </div>

        <h1 style={{ ...s.title, color: won ? 'var(--gold)' : 'var(--red)' }}>
          {won ? 'VICTORY!' : 'OUT!'}
        </h1>
        <p style={{ ...s.titleSub, color: won ? 'var(--gold)' : 'var(--red)' }}>
          {won ? 'Well batted, champion!' : 'Back to pavilion…'}
        </p>

        {sub && <p style={s.sub}>{sub}</p>}

        {/* Score comparison */}
        <div style={s.scores}>
          <ScoreBox label="Your Score" value={myScore} highlight={won} />
          <div style={s.vsWrap}>
            <div style={s.vsLine} />
            <span style={s.vs}>VS</span>
            <div style={s.vsLine} />
          </div>
          <ScoreBox label="Their Score" value={opponentScore} highlight={!won} />
        </div>

        {/* Coin change */}
        <div style={{ ...s.delta, color: won ? 'var(--gold)' : 'var(--red)' }}>
          {coinDelta}
          {' 🪙'}
        </div>
        <div style={s.total}>
          {'Total coins: '}
          <strong style={{ color: 'var(--gold)' }}>{'🪙 '}{newCoins}</strong>
        </div>

        {/* Action buttons */}
        <div style={s.actions}>
          <button style={s.btnPlay} onClick={onPlayAgain}>
            {'🏏 PLAY AGAIN'}
          </button>
          <button style={s.btnExit} onClick={onExit}>
            {'✕ EXIT'}
          </button>
        </div>
      </div>
    </div>
  )
}

function scoreColor(highlight, label) {
  if (!highlight) return '#fff'
  return label === 'Your Score' ? 'var(--gold)' : 'var(--red)'
}

function ScoreBox({ label, value, highlight }) {
  return (
    <div style={{
      ...s.box,
      ...(highlight ? s.boxWin : {}),
    }}>
      <div style={s.boxLabel}>{label}</div>
      <div style={{
        ...s.boxVal,
        fontFamily: '"Bebas Neue", cursive',
        color: scoreColor(highlight, label),
      }}>
        {value}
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
    padding: '20px',
    position: 'relative',
    overflow: 'hidden',
  },
  floodLeft: {
    position: 'fixed',
    top: '-10%',
    left: '-10%',
    width: '65vw',
    height: '80vh',
    background: 'radial-gradient(ellipse at top left, rgba(255,215,0,0.10) 0%, rgba(255,107,0,0.05) 35%, transparent 70%)',
    pointerEvents: 'none',
    animation: 'floodlightSweep 4s ease-in-out infinite',
  },
  floodRight: {
    position: 'fixed',
    top: '-10%',
    right: '-10%',
    width: '65vw',
    height: '80vh',
    background: 'radial-gradient(ellipse at top right, rgba(255,215,0,0.10) 0%, rgba(255,107,0,0.05) 35%, transparent 70%)',
    pointerEvents: 'none',
    animation: 'floodlightSweep 4s ease-in-out infinite 2s',
  },

  card: {
    width: '100%',
    maxWidth: '400px',
    background: 'linear-gradient(160deg, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0.022) 100%)',
    border: '1px solid var(--border-up)',
    borderRadius: '28px',
    padding: '44px 32px',
    textAlign: 'center',
    animation: 'popIn 0.35s ease',
    backdropFilter: 'blur(24px)',
    position: 'relative',
    zIndex: 1,
    boxShadow: '0 0 0 1px rgba(255,215,0,0.07), 0 24px 80px rgba(0,0,0,0.6)',
  },

  trophyWrap: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  trophy: {
    fontSize: '72px',
    display: 'block',
    filter: 'drop-shadow(0 0 24px rgba(255,215,0,0.55))',
    position: 'relative',
    zIndex: 1,
    animation: 'popIn 0.45s ease',
  },
  trophyRing: {
    position: 'absolute',
    inset: '-8px',
    borderRadius: '50%',
    border: '1.5px solid rgba(255,215,0,0.30)',
    animation: 'borderGlow 2s ease-in-out infinite',
  },

  resultLabel: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '12px',
    letterSpacing: '4px',
    color: 'var(--dim)',
    marginBottom: '6px',
  },
  title: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '64px',
    letterSpacing: '4px',
    lineHeight: 1,
    marginBottom: '4px',
    textShadow: '0 0 30px currentColor',
  },
  titleSub: {
    fontSize: '13px',
    fontWeight: '600',
    letterSpacing: '0.3px',
    marginBottom: '8px',
    opacity: 0.8,
  },
  sub: {
    color: 'var(--muted)',
    fontSize: '12px',
    marginBottom: '20px',
    fontStyle: 'italic',
  },

  scores: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    marginBottom: '24px',
    marginTop: '20px',
  },
  box: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border)',
    borderRadius: '18px',
    padding: '18px 22px',
    flex: 1,
  },
  boxWin: {
    background: 'rgba(255,215,0,0.07)',
    border: '1px solid rgba(255,215,0,0.28)',
    boxShadow: '0 0 20px rgba(255,215,0,0.08)',
  },
  boxLabel: {
    color: 'var(--muted)',
    fontSize: '10px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '8px',
  },
  boxVal: {
    fontSize: '52px',
    letterSpacing: '1px',
    lineHeight: 1,
  },
  vsWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
    minWidth: '32px',
  },
  vsLine: {
    width: '1px',
    height: '20px',
    background: 'var(--border)',
  },
  vs: {
    color: 'var(--dim)',
    fontSize: '11px',
    fontWeight: '800',
    letterSpacing: '1px',
  },

  delta: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '44px',
    letterSpacing: '2px',
    lineHeight: 1,
    marginBottom: '6px',
    textShadow: '0 0 20px currentColor',
  },
  total: {
    color: 'var(--muted)',
    fontSize: '14px',
    marginBottom: '28px',
    fontWeight: '500',
  },

  actions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  btnPlay: {
    background: 'linear-gradient(135deg, #B8860B 0%, #FFD700 40%, #FF6B00 70%, #FF8C00 100%)',
    border: 'none',
    borderRadius: '14px',
    padding: '16px',
    color: '#04081A',
    fontSize: '15px',
    fontFamily: '"Bebas Neue", cursive',
    letterSpacing: '2.5px',
    boxShadow: '0 4px 28px rgba(255,215,0,0.35)',
    cursor: 'pointer',
    transition: 'transform 0.12s, box-shadow 0.2s',
  },
  btnExit: {
    background: 'rgba(255,255,255,0.04)',
    boxShadow: '0 0 0 1px rgba(255,255,255,0.10)',
    border: 'none',
    borderRadius: '14px',
    padding: '13px',
    color: 'var(--muted)',
    fontSize: '13px',
    fontFamily: 'Poppins, sans-serif',
    fontWeight: '600',
    letterSpacing: '1px',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
}
