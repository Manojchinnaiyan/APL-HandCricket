function getHeadline(isWicket, runsScored) {
  if (isWicket)        return { text: 'OUT! BOWLED! 💥', color: 'var(--red)' }
  if (runsScored === 6) return { text: '+6 MAXIMUM! 🔥',  color: '#FFD700' }
  if (runsScored === 4) return { text: '+4 FOUR! ⚡',     color: '#3B82F6' }
  return { text: `+${runsScored} RUNS`, color: 'var(--green)' }
}

function getCommentary(isWicket, isBatter, runsScored) {
  if (isWicket && isBatter)        return 'Back to the pavilion!'
  if (isWicket)                    return 'Wicket! Well bowled!'
  if (isBatter && runsScored === 6) return 'Over the ropes! What a shot!'
  if (isBatter && runsScored === 4) return 'Racing to the boundary!'
  if (isBatter)                    return 'Good running between the wickets!'
  if (runsScored === 6)            return 'Conceded a maximum…'
  if (runsScored === 4)            return 'Conceded a boundary…'
  return 'Opponent scores!'
}

function getCardAccent(isWicket, runsScored) {
  if (isWicket)        return { border: 'rgba(239,68,68,0.30)',   glow: 'rgba(239,68,68,0.10)' }
  if (runsScored === 6) return { border: 'rgba(255,215,0,0.35)',   glow: 'rgba(255,215,0,0.08)' }
  if (runsScored === 4) return { border: 'rgba(59,130,246,0.35)',  glow: 'rgba(59,130,246,0.08)' }
  return { border: 'rgba(34,197,94,0.25)', glow: 'rgba(34,197,94,0.06)' }
}

function derivePicks(result, isBatter) {
  return {
    myAuto:    isBatter ? result.batterAuto : result.bowlerAuto,
    myPick:    isBatter ? result.batterPick : result.bowlerPick,
    theirPick: isBatter ? result.bowlerPick : result.batterPick,
  }
}

export default function BallResultFlash({ result, yourId }) {
  if (!result) return null

  const isBatter = result.batter === yourId
  const isWicket = result.isWicket
  const { myAuto, myPick, theirPick } = derivePicks(result, isBatter)

  const headline   = getHeadline(isWicket, result.runsScored)
  const commentary = getCommentary(isWicket, isBatter, result.runsScored)
  const accent     = getCardAccent(isWicket, result.runsScored)

  return (
    <div style={{
      ...s.card,
      borderColor: accent.border,
      boxShadow: `0 0 32px ${accent.glow}, 0 8px 32px rgba(0,0,0,0.5)`,
    }}>
      {myAuto && (
        <div style={s.timeout}>{'⏱ Timed out — auto picked'}</div>
      )}

      <div style={s.picks}>
        <PickBox label="You" value={myPick} />
        <div style={s.vsCol}>
          <div style={s.vsLine} />
          <span style={s.vsText}>VS</span>
          <div style={s.vsLine} />
        </div>
        <PickBox label="Them" value={theirPick} />
      </div>

      <div style={{ ...s.head, color: headline.color, textShadow: `0 0 24px ${headline.color}` }}>
        {headline.text}
      </div>

      <div style={s.commentary}>{commentary}</div>
    </div>
  )
}

function PickBox({ label, value }) {
  return (
    <div style={s.box}>
      <div style={s.boxLabel}>{label}</div>
      <div style={s.boxNum}>{value}</div>
    </div>
  )
}

const s = {
  card: {
    width: '100%',
    maxWidth: '480px',
    background: 'linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.025) 100%)',
    border: '1px solid',
    borderRadius: '24px',
    padding: '28px 20px',
    textAlign: 'center',
    backdropFilter: 'blur(20px)',
    animation: 'popIn 0.22s ease',
    position: 'relative',
    zIndex: 1,
  },
  timeout: {
    background: 'rgba(255,215,0,0.10)',
    border: '1px solid rgba(255,215,0,0.28)',
    borderRadius: '8px',
    padding: '5px 14px',
    color: '#FFD700',
    fontSize: '11px',
    fontWeight: '700',
    marginBottom: '18px',
    display: 'inline-block',
    letterSpacing: '0.3px',
  },
  picks: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '14px',
    marginBottom: '20px',
  },
  box: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,215,0,0.15)',
    borderRadius: '16px',
    padding: '14px 28px',
  },
  boxLabel: {
    color: 'var(--dim)',
    fontSize: '10px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1.2px',
    marginBottom: '6px',
  },
  boxNum: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '52px',
    color: '#fff',
    lineHeight: 1,
    letterSpacing: '1px',
  },
  vsCol: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '5px',
  },
  vsLine: {
    width: '1px',
    height: '18px',
    background: 'var(--border)',
  },
  vsText: {
    color: 'var(--dim)',
    fontSize: '11px',
    fontWeight: '800',
    letterSpacing: '1px',
  },
  head: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '40px',
    letterSpacing: '2px',
    lineHeight: 1,
    marginBottom: '8px',
  },
  commentary: {
    color: 'var(--muted)',
    fontSize: '13px',
    fontWeight: '500',
    fontStyle: 'italic',
    letterSpacing: '0.2px',
  },
}
