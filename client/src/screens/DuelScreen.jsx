import { useEffect, useState, useRef, useCallback } from 'react'
import NumberGrid from '../components/NumberGrid'
import BallResultFlash from '../components/BallResultFlash'
import InningsSwitchFlash from '../components/InningsSwitchFlash'
import TimerBar from '../components/TimerBar'
import RunsBlast from '../components/RunsBlast'
import TVScorebar from '../components/TVScorebar'

const TIMER_MS = 5000

export default function DuelScreen({
  duelState, player, ballResult, inningsSwitchData,
  opponentPicked, youPicked, ballActive, ballHistory, onPick, onExit,
}) {
  const [timeLeft,  setTimeLeft]  = useState(TIMER_MS)
  const [runsBlast, setRunsBlast] = useState(null)
  const timerRef = useRef(null)

  const yourId     = duelState?.yourId
  const isBatter   = duelState?.batter === yourId
  const opponent   = yourId === duelState?.p1?.id ? duelState?.p2 : duelState?.p1
  const myScore    = duelState?.scores?.[yourId]       ?? 0
  const oppScore   = duelState?.scores?.[opponent?.id] ?? 0
  const myWickets  = duelState?.wickets?.[yourId]       ?? 0
  const oppWickets = duelState?.wickets?.[opponent?.id] ?? 0
  const ballsBowled = duelState?.ballsBowled ?? 0
  const target      = duelState?.target ?? null
  const innings     = duelState?.innings ?? 1

  useEffect(() => {
    if (ballActive) {
      setTimeLeft(TIMER_MS)
      clearInterval(timerRef.current)
      timerRef.current = setInterval(() => {
        setTimeLeft(t => Math.max(0, t - 100))
      }, 100)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [ballActive])

  useEffect(() => {
    if (
      ballResult &&
      !ballResult.isWicket &&
      ballResult.runsScored > 0 &&
      ballResult.batter === yourId
    ) {
      setRunsBlast(ballResult.runsScored)
    }
  }, [ballResult, yourId])

  const clearBlast = useCallback(() => setRunsBlast(null), [])

  const showResult  = ballResult && !inningsSwitchData && !ballActive
  const showSwitch  = inningsSwitchData && !ballActive && !ballResult
  const showPicking = !showResult && !showSwitch

  return (
    <div style={s.page}>
      <div style={s.floodLeft} />
      <div style={s.floodRight} />

      {runsBlast !== null && <RunsBlast runs={runsBlast} onDone={clearBlast} />}

      {/* Top bar */}
      <div style={s.topBar}>
        <div style={s.leftBar}>
          <div style={s.livePill}>
            <span style={s.liveDot} />{'LIVE'}
          </div>
          <div style={s.seasonTag}>{'TATA IPL · T20'}</div>
        </div>
        <button style={s.exitBtn} onClick={onExit}>{'✕ Exit'}</button>
      </div>

      {/* Main content */}
      {showResult && <BallResultFlash result={ballResult} yourId={yourId} />}
      {showSwitch && <InningsSwitchFlash data={inningsSwitchData} yourId={yourId} />}

      {showPicking && (
        <div style={s.pickArea}>
          <div style={isBatter ? s.roleBannerBatter : s.roleBannerBowler}>
            <span style={s.roleIcon}>{isBatter ? '🏏' : '🎯'}</span>
            <span style={s.roleText}>
              {isBatter ? 'YOU ARE BATTING' : 'YOU ARE BOWLING'}
            </span>
          </div>

          {innings === 2 && target !== null && isBatter && (
            <div style={s.chaseBanner}>
              <span style={s.chaseLabel}>{'TARGET '}</span>
              <span style={s.chaseNum}>{target}</span>
              <span style={s.chaseLabel}>{' — NEED '}</span>
              <span style={s.chaseRed}>{Math.max(0, target - myScore)}</span>
              <span style={s.chaseLabel}>{` off ${(6 * 6) - ballsBowled} balls`}</span>
            </div>
          )}

          <p style={s.hint}>
            {isBatter
              ? 'Pick any number — avoid matching their pick to stay in!'
              : 'Match their number to take the wicket!'}
          </p>

          <div style={s.oppStatus}>
            <span style={{
              ...s.statusDot,
              background: opponentPicked ? 'var(--green)' : '#374151',
              boxShadow: opponentPicked ? '0 0 8px var(--green)' : 'none',
            }} />
            <span style={s.statusText}>
              {opponentPicked
                ? `${opponent?.name ?? 'Opponent'} has locked in ✓`
                : `${opponent?.name ?? 'Opponent'} is thinking…`}
            </span>
          </div>

          {youPicked !== null && (
            <div style={s.pickedPill}>
              {'You picked '}
              <strong style={{ color: '#FFD700', fontSize: '16px' }}>{youPicked}</strong>
              {' — waiting for opponent…'}
            </div>
          )}

          <NumberGrid
            onPick={onPick}
            disabled={!ballActive || youPicked !== null}
            youPicked={youPicked}
          />

          {ballActive && <TimerBar timeLeft={timeLeft} total={TIMER_MS} />}
          {!ballActive && <p style={s.getReady}>{'⏳ Get ready — next ball incoming…'}</p>}
        </div>
      )}

      {/* TV-style bottom scoreboard */}
      <TVScorebar
        player={player}
        opponent={opponent}
        myScore={myScore}
        opponentScore={oppScore}
        myWickets={myWickets}
        opponentWickets={oppWickets}
        isBatter={isBatter}
        innings={innings}
        ballsBowled={ballsBowled}
        target={target}
        ballHistory={ballHistory}
      />
    </div>
  )
}

const s = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '14px',
    padding: '14px 16px 220px', // 220px bottom padding for TV bar
    background: '#04081A',
    position: 'relative',
    overflow: 'hidden',
  },

  floodLeft: {
    position: 'fixed', top: '-10%', left: '-10%',
    width: '60vw', height: '70vh',
    background: 'radial-gradient(ellipse at top left, rgba(255,215,0,0.09) 0%, rgba(255,107,0,0.05) 35%, transparent 70%)',
    pointerEvents: 'none',
    animation: 'floodlightSweep 5s ease-in-out infinite',
  },
  floodRight: {
    position: 'fixed', top: '-10%', right: '-10%',
    width: '60vw', height: '70vh',
    background: 'radial-gradient(ellipse at top right, rgba(255,215,0,0.09) 0%, rgba(255,107,0,0.05) 35%, transparent 70%)',
    pointerEvents: 'none',
    animation: 'floodlightSweep 5s ease-in-out infinite 2.5s',
  },

  topBar: {
    width: '100%', maxWidth: '480px',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    position: 'relative', zIndex: 2,
  },
  leftBar: { display: 'flex', alignItems: 'center', gap: '10px' },
  livePill: {
    display: 'flex', alignItems: 'center', gap: '6px',
    background: 'rgba(239,68,68,0.12)',
    boxShadow: '0 0 0 1px rgba(239,68,68,0.35), 0 0 12px rgba(239,68,68,0.15)',
    borderRadius: '20px',
    padding: '5px 14px',
    fontSize: '11px', fontWeight: '800', color: '#EF4444', letterSpacing: '1.5px',
  },
  liveDot: {
    width: '6px', height: '6px', borderRadius: '50%',
    background: '#EF4444', animation: 'pulse 1s infinite', display: 'inline-block',
  },
  seasonTag: {
    fontSize: '9px', fontWeight: '700',
    letterSpacing: '2px', color: 'rgba(255,215,0,0.5)', textTransform: 'uppercase',
  },
  exitBtn: {
    background: 'rgba(255,255,255,0.04)',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.15), inset 0 1px 0 rgba(255,255,255,0.05)',
    border: 'none', borderRadius: '10px',
    padding: '6px 14px', color: 'var(--muted)',
    fontSize: '12px', fontWeight: '600', cursor: 'pointer',
    fontFamily: 'Poppins, sans-serif', transition: 'all 0.15s',
  },

  pickArea: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', gap: '12px',
    width: '100%', maxWidth: '480px',
    position: 'relative', zIndex: 1,
  },

  roleBannerBatter: {
    display: 'flex', alignItems: 'center', gap: '10px',
    background: 'linear-gradient(135deg, rgba(255,215,0,0.12), rgba(255,107,0,0.08))',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.30), 0 0 20px rgba(255,215,0,0.10), inset 0 1px 0 rgba(255,255,255,0.06)',
    border: 'none', borderRadius: '12px', padding: '10px 22px',
  },
  roleBannerBowler: {
    display: 'flex', alignItems: 'center', gap: '10px',
    background: 'rgba(59,130,246,0.10)',
    boxShadow: '0 0 0 1px rgba(59,130,246,0.28), 0 0 16px rgba(59,130,246,0.08)',
    border: 'none', borderRadius: '12px', padding: '10px 22px',
  },
  roleIcon: { fontSize: '22px' },
  roleText: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '22px', letterSpacing: '2px', color: '#fff',
  },

  chaseBanner: {
    fontSize: '13px', fontWeight: '600',
    color: 'var(--muted)', textAlign: 'center',
  },
  chaseLabel: { color: 'var(--dim)' },
  chaseNum: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '20px', color: '#FFD700',
    textShadow: '0 0 12px rgba(255,215,0,0.5)',
  },
  chaseRed: {
    fontFamily: '"Bebas Neue", cursive',
    fontSize: '20px', color: '#EF4444',
  },

  hint: {
    color: 'var(--muted)', fontSize: '13px',
    textAlign: 'center', maxWidth: '290px', lineHeight: '1.55',
  },

  oppStatus: { display: 'flex', alignItems: 'center', gap: '8px' },
  statusDot: {
    width: '8px', height: '8px', borderRadius: '50%',
    display: 'inline-block', transition: 'background 0.3s, box-shadow 0.3s',
  },
  statusText: { color: 'var(--muted)', fontSize: '13px' },

  pickedPill: {
    background: 'rgba(255,215,0,0.07)',
    boxShadow: '0 0 0 1px rgba(255,215,0,0.22)',
    border: 'none', borderRadius: '10px',
    padding: '9px 20px', color: 'var(--muted)', fontSize: '13px', fontWeight: '500',
  },

  getReady: {
    color: 'var(--dim)', fontSize: '13px',
    fontStyle: 'italic', letterSpacing: '0.3px',
  },
}
