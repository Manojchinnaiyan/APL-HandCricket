import { useState } from 'react'

const TEAMS = ['MI', 'CSK', 'RCB', 'KKR', 'SRH', 'DC', 'PBKS', 'RR']

export default function JoinScreen({ onJoin }) {
  const [name, setName] = useState('')
  const [focused, setFocused] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (name.trim()) onJoin(name.trim())
  }

  return (
    <div style={s.page}>
      <div style={s.floodLeft} />
      <div style={s.floodRight} />
      <div style={s.pitchGlow} />

      {/* Floating team badges */}
      <div style={s.teamsRow}>
        {TEAMS.map(t => (
          <span key={t} style={s.teamBadge}>{t}</span>
        ))}
      </div>

      <div style={s.card}>
        {/* Season strip */}
        <div style={s.seasonStrip}>
          <div style={s.stripLine} />
          <span style={s.stripText}>TATA IPL · SEASON 18 · 2025</span>
          <div style={s.stripLine} />
        </div>

        {/* Icon */}
        <div style={s.iconWrap}>
          <span style={s.icon}>🏏</span>
          <div style={s.iconRing} />
          <div style={s.iconRingOuter} />
        </div>

        <h1 style={s.title}>HAND CRICKET</h1>

        <div style={s.iplBadge}>
          <span style={s.iplDot} />
          {'IPL ARENA'}
          <span style={s.iplDot} />
        </div>

        <div style={s.tagline}>Pick · Clash · Conquer</div>

        <form onSubmit={submit} style={s.form}>
          <div style={s.inputWrap}>
            <input
              style={{
                ...s.input,
                boxShadow: focused
                  ? '0 0 0 2px rgba(255,215,0,0.5), 0 0 24px rgba(255,215,0,0.15)'
                  : '0 0 0 1px rgba(255,255,255,0.08)',
              }}
              type="text"
              placeholder="Enter your player name…"
              value={name}
              onChange={e => setName(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              maxLength={20}
              autoFocus
            />
          </div>

          <button
            style={{
              ...s.btn,
              opacity: name.trim() ? 1 : 0.4,
              filter: name.trim() ? 'brightness(1)' : 'brightness(0.7)',
            }}
            type="submit"
            disabled={!name.trim()}
          >
            WALK TO THE CREASE →
          </button>
        </form>

        {/* Rules */}
        <div style={s.rules}>
          <div style={s.ruleHead}>
            <span style={s.ruleHeadLine} />
            {'THE RULES'}
            <span style={s.ruleHeadLine} />
          </div>

          <div style={s.ruleRow}>
            <span style={s.ruleDot} />
            <span style={s.ruleText}>Both players pick a number <strong style={{ color: '#fff' }}>1–6</strong> simultaneously</span>
          </div>
          <div style={s.ruleRow}>
            <span style={{ ...s.ruleDot, background: 'var(--red)' }} />
            <span style={s.ruleText}>Same number = <strong style={{ color: 'var(--red)' }}>WICKET — back to pavilion!</strong></span>
          </div>
          <div style={s.ruleRow}>
            <span style={{ ...s.ruleDot, background: 'var(--green)' }} />
            <span style={s.ruleText}>Different = batter scores <strong style={{ color: 'var(--green)' }}>that many runs</strong></span>
          </div>
          <div style={s.ruleRow}>
            <span style={{ ...s.ruleDot, background: 'var(--gold)' }} />
            <span style={s.ruleText}><strong style={{ color: 'var(--gold)' }}>2 wickets</strong> per innings · highest total wins the match</span>
          </div>
        </div>

        {/* Footer */}
        <div style={s.footer}>
          <span style={s.footerDot} />
          <span style={s.footerText}>50 🪙 on the line every match</span>
          <span style={s.footerDot} />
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
    padding: '20px',
    position: 'relative',
    overflow: 'hidden',
  },

  floodLeft: {
    position: 'fixed', top: '-10%', left: '-10%',
    width: '65vw', height: '80vh',
    background: 'radial-gradient(ellipse at top left, rgba(255,215,0,0.13) 0%, rgba(255,107,0,0.07) 35%, transparent 70%)',
    pointerEvents: 'none',
    animation: 'floodlightSweep 4s ease-in-out infinite',
  },
  floodRight: {
    position: 'fixed', top: '-10%', right: '-10%',
    width: '65vw', height: '80vh',
    background: 'radial-gradient(ellipse at top right, rgba(255,215,0,0.13) 0%, rgba(255,107,0,0.07) 35%, transparent 70%)',
    pointerEvents: 'none',
    animation: 'floodlightSweep 4s ease-in-out infinite 2s',
  },
  pitchGlow: {
    position: 'fixed', bottom: '-20%', left: '50%',
    transform: 'translateX(-50%)',
    width: '80vw', height: '50vh',
    background: 'radial-gradient(ellipse at bottom, rgba(34,197,94,0.06) 0%, transparent 70%)',
    pointerEvents: 'none',
  },

  teamsRow: {
    position: 'fixed', top: '16px',
    display: 'flex', gap: '8px',
    flexWrap: 'wrap', justifyContent: 'center',
    opacity: 0.35,
    pointerEvents: 'none',
    zIndex: 0,
  },
  teamBadge: {
    fontSize: '9px', fontWeight: '800',
    letterSpacing: '1.5px',
    color: '#FFD700',
    background: 'rgba(255,215,0,0.06)',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.18)',
    borderRadius: '6px',
    padding: '3px 8px',
  },

  card: {
    width: '100%', maxWidth: '440px',
    background: 'linear-gradient(160deg, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0.025) 100%)',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.22), 0 0 0 3px rgba(255,107,0,0.08), 0 0 60px rgba(255,215,0,0.06), 0 24px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.07)',
    border: 'none',
    borderRadius: '28px',
    padding: '36px 32px 28px',
    textAlign: 'center',
    animation: 'fadeUp 0.45s ease',
    backdropFilter: 'blur(24px)',
    position: 'relative',
    zIndex: 1,
    outline: '1px dashed rgba(255,215,0,0.10)',
    outlineOffset: '6px',
  },

  seasonStrip: {
    display: 'flex', alignItems: 'center', gap: '10px',
    marginBottom: '24px',
  },
  stripLine: {
    flex: 1, height: '1px',
    background: 'linear-gradient(90deg, transparent, rgba(255,215,0,0.3))',
  },
  stripText: {
    fontSize: '8px', fontWeight: '800',
    letterSpacing: '2.5px', color: 'rgba(255,215,0,0.55)',
    whiteSpace: 'nowrap',
  },

  iconWrap: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: '20px',
  },
  icon: {
    fontSize: '60px', display: 'block',
    filter: 'drop-shadow(0 0 18px rgba(255,215,0,0.5))',
    position: 'relative', zIndex: 1,
  },
  iconRing: {
    position: 'absolute', inset: '-8px',
    borderRadius: '50%',
    boxShadow: '0 0 0 1.5px rgba(255,215,0,0.3)',
    animation: 'borderGlow 2.5s ease-in-out infinite',
  },
  iconRingOuter: {
    position: 'absolute', inset: '-18px',
    borderRadius: '50%',
    boxShadow: '0 0 0 1px rgba(255,107,0,0.15)',
  },

  title: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '58px', letterSpacing: '4px', lineHeight: 1,
    background: 'linear-gradient(135deg, #FFD700 0%, #FF6B00 40%, #FFD700 60%, #FFF5C0 80%, #FFD700 100%)',
    backgroundSize: '200% auto',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    animation: 'shimmer 3s linear infinite',
    marginBottom: '8px',
    filter: 'drop-shadow(0 2px 8px rgba(255,107,0,0.4))',
  },

  iplBadge: {
    display: 'inline-flex', alignItems: 'center', gap: '10px',
    color: 'var(--muted)', fontSize: '11px', fontWeight: '700',
    letterSpacing: '3.5px', textTransform: 'uppercase',
    marginBottom: '6px',
  },
  iplDot: {
    width: '4px', height: '4px', borderRadius: '50%',
    background: 'var(--orange)', display: 'inline-block',
  },

  tagline: {
    fontSize: '11px', color: 'rgba(255,215,0,0.4)',
    letterSpacing: '2px', fontWeight: '600',
    marginBottom: '28px',
  },

  form: {
    display: 'flex', flexDirection: 'column',
    gap: '12px', marginBottom: '28px',
  },
  inputWrap: { position: 'relative' },
  input: {
    width: '100%',
    background: 'rgba(4,8,26,0.7)',
    border: 'none',
    borderRadius: '14px',
    padding: '15px 20px',
    color: '#fff', fontSize: '15px',
    fontFamily: 'Poppins, sans-serif', fontWeight: '500',
    outline: 'none', textAlign: 'center',
    transition: 'box-shadow 0.2s',
    letterSpacing: '0.3px',
    boxSizing: 'border-box',
  },
  btn: {
    background: 'linear-gradient(135deg, #B8860B 0%, #FFD700 40%, #FF6B00 70%, #FF8C00 100%)',
    border: 'none', borderRadius: '14px',
    padding: '16px', color: '#04081A',
    fontSize: '14px', fontFamily: '"Bebas Neue", cursive',
    letterSpacing: '2.5px',
    boxShadow: '0 4px 28px rgba(255,215,0,0.35), 0 2px 8px rgba(0,0,0,0.4)',
    transition: 'opacity 0.2s, transform 0.12s',
    cursor: 'pointer',
  },

  rules: {
    background: 'rgba(255,215,0,0.025)',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.12), inset 0 1px 0 rgba(255,255,255,0.04)',
    border: 'none',
    borderRadius: '18px',
    padding: '20px 18px',
    textAlign: 'left',
    display: 'flex', flexDirection: 'column', gap: '12px',
    marginBottom: '20px',
  },
  ruleHead: {
    display: 'flex', alignItems: 'center', gap: '10px',
    color: 'var(--dim)', fontSize: '10px', fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: '2px',
    marginBottom: '4px', justifyContent: 'center',
  },
  ruleHeadLine: {
    flex: 1, height: '1px', background: 'rgba(255,215,0,0.15)', display: 'block',
  },
  ruleRow: {
    display: 'flex', alignItems: 'flex-start', gap: '10px',
  },
  ruleDot: {
    width: '7px', height: '7px', borderRadius: '50%',
    background: 'var(--gold)', flexShrink: 0, marginTop: '5px',
  },
  ruleText: {
    color: 'var(--muted)', fontSize: '13px', lineHeight: '1.55',
  },

  footer: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
  },
  footerDot: {
    width: '3px', height: '3px', borderRadius: '50%',
    background: 'rgba(255,215,0,0.3)', display: 'inline-block',
  },
  footerText: {
    fontSize: '11px', color: 'rgba(255,215,0,0.4)', fontWeight: '600', letterSpacing: '0.5px',
  },
}
