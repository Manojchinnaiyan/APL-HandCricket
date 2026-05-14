function getBorderColor(picked, is6, is4) {
  if (picked) return 'var(--gold)'
  if (is6)    return '#FFD700'
  if (is4)    return '#3B82F6'
  return 'rgba(255,215,0,0.18)'
}

function getBackground(picked, is6, is4) {
  if (picked) return 'linear-gradient(135deg, #B8860B, #FFD700)'
  if (is6)    return 'rgba(255,215,0,0.10)'
  if (is4)    return 'rgba(59,130,246,0.10)'
  return 'rgba(255,255,255,0.04)'
}

function getBoxShadow(picked, is6, is4) {
  if (picked) return '0 0 22px rgba(255,215,0,0.50), inset 0 1px 0 rgba(255,255,255,0.20)'
  if (is6)    return '0 0 14px rgba(255,215,0,0.28)'
  if (is4)    return '0 0 14px rgba(59,130,246,0.28)'
  return 'none'
}

function NumberButton({ n, picked, disabled, onPick }) {
  const is6 = n === 6
  const is4 = n === 4

  return (
    <button
      onClick={() => !disabled && onPick(n)}
      disabled={disabled}
      style={{
        ...s.btn,
        borderColor: getBorderColor(picked, is6, is4),
        background:  getBackground(picked, is6, is4),
        boxShadow:   getBoxShadow(picked, is6, is4),
        opacity:     disabled && !picked ? 0.25 : 1,
        cursor:      disabled ? 'not-allowed' : 'pointer',
        transform:   picked ? 'scale(1.08)' : 'scale(1)',
      }}
    >
      <span style={{ ...s.num, color: picked ? '#04081A' : '#fff' }}>
        {n}
      </span>

      {is6 && !picked && (
        <span style={{ ...s.badge, background: '#FFD700', color: '#04081A' }}>
          MAX
        </span>
      )}
      {is4 && !picked && (
        <span style={{ ...s.badge, background: '#3B82F6', color: '#fff' }}>
          {'4'}
        </span>
      )}
    </button>
  )
}

export default function NumberGrid({ onPick, disabled, youPicked }) {
  return (
    <div style={s.grid}>
      {[1, 2, 3, 4, 5, 6].map(n => (
        <NumberButton
          key={n}
          n={n}
          picked={youPicked === n}
          disabled={disabled}
          onPick={onPick}
        />
      ))}
    </div>
  )
}

const s = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '14px',
    width: '100%',
    maxWidth: '330px',
  },
  btn: {
    position: 'relative',
    border: '2px solid',
    borderRadius: '50%',
    aspectRatio: '1 / 1',
    width: '100%',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease, border-color 0.15s ease, opacity 0.15s ease',
    padding: 0,
  },
  num: {
    fontSize: '34px',
    lineHeight: 1,
    userSelect: 'none',
    letterSpacing: '1px',
    fontFamily: '"Bebas Neue", cursive',
  },
  badge: {
    position: 'absolute',
    top: '6px',
    right: '6px',
    fontSize: '8px',
    fontWeight: '800',
    fontFamily: 'Poppins, sans-serif',
    borderRadius: '5px',
    padding: '2px 4px',
    lineHeight: 1,
    letterSpacing: '0.5px',
  },
}
