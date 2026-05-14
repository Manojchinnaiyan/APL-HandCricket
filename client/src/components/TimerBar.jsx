function barColor(pct) {
  if (pct > 55) return '#FFD700'
  if (pct > 28) return '#FF6B00'
  return '#EF4444'
}

export default function TimerBar({ timeLeft, total }) {
  const pct  = (timeLeft / total) * 100
  const secs = Math.ceil(timeLeft / 1000)
  const color = barColor(pct)

  return (
    <div style={s.wrap}>
      <div style={s.track}>
        <div style={{
          ...s.fill,
          width: `${pct}%`,
          background: color,
          boxShadow: `0 0 10px ${color}, 0 0 20px ${color}55`,
        }} />
      </div>
      <div style={{ ...s.label, color }}>{secs}s</div>
    </div>
  )
}

const s = {
  wrap: {
    width: '100%',
    maxWidth: '330px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  track: {
    flex: 1,
    height: '6px',
    background: 'rgba(255,255,255,0.08)',
    borderRadius: '99px',
    overflow: 'hidden',
    border: '1px solid rgba(255,215,0,0.10)',
  },
  fill: {
    height: '100%',
    borderRadius: '99px',
    transition: 'width 0.1s linear, background 0.3s, box-shadow 0.3s',
  },
  label: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '20px',
    letterSpacing: '1px',
    minWidth: '28px',
    textAlign: 'right',
    transition: 'color 0.3s',
    lineHeight: 1,
  },
}
