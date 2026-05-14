import { useState, useEffect, useRef, useCallback } from 'react'
import { io } from 'socket.io-client'
import JoinScreen from './screens/JoinScreen'
import QueueScreen from './screens/QueueScreen'
import DuelScreen from './screens/DuelScreen'
import ResultScreen from './screens/ResultScreen'

const SOCKET_URL = import.meta.env.VITE_SERVER_URL || globalThis.location.origin

export default function App() {
  const socketRef   = useRef(null)
  const nameRef     = useRef(null)
  const forfeitRef  = useRef(false)

  const [screen,           setScreen]           = useState('join')
  const [player,           setPlayer]           = useState(null)
  const [duelState,        setDuelState]        = useState(null)
  const [resultData,       setResultData]       = useState(null)
  const [ballResult,       setBallResult]       = useState(null)
  const [inningsSwitchData,setInningsSwitchData]= useState(null)
  const [opponentPicked,   setOpponentPicked]   = useState(false)
  const [youPicked,        setYouPicked]        = useState(null)
  const [ballActive,       setBallActive]       = useState(false)
  const [connected,        setConnected]        = useState(true)
  const [ballHistory,      setBallHistory]      = useState([])

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    })
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      if (nameRef.current) socket.emit('join', { name: nameRef.current })
    })
    socket.on('disconnect',    () => setConnected(false))
    socket.on('connect_error', () => setConnected(false))

    socket.on('joined', ({ player }) => {
      setPlayer(player)
      setScreen('queue')
    })

    socket.on('in_queue', () => setScreen('queue'))

    socket.on('match_found', (data) => {
      forfeitRef.current = false
      setDuelState({
        duelId:      data.duelId,
        yourId:      data.yourId,
        p1:          data.opponent.p1,
        p2:          data.opponent.p2,
        batter:      data.batter,
        bowler:      data.bowler,
        innings:     1,
        ballsBowled: 0,
        target:      null,
        scores:      { [data.opponent.p1.id]: 0, [data.opponent.p2.id]: 0 },
        wickets:     { [data.opponent.p1.id]: 0, [data.opponent.p2.id]: 0 },
      })
      setBallResult(null)
      setInningsSwitchData(null)
      setOpponentPicked(false)
      setYouPicked(null)
      setBallActive(false)
      setBallHistory([])
      setScreen('duel')
    })

    socket.on('next_ball', () => {
      setBallResult(null)
      setInningsSwitchData(null)
      setOpponentPicked(false)
      setYouPicked(null)
      setBallActive(true)
    })

    socket.on('opponent_picked', () => setOpponentPicked(true))
    socket.on('you_picked', ({ value }) => setYouPicked(value))

    socket.on('ball_result', (data) => {
      setBallActive(false)
      setOpponentPicked(false)
      setYouPicked(null)
      setBallResult(data)
      setBallHistory(prev => [...prev, { runsScored: data.runsScored, isWicket: data.isWicket, innings: data.innings }])
      setDuelState(prev => prev ? {
        ...prev,
        scores:      data.scores,
        wickets:     data.wickets,
        batter:      data.batter,
        bowler:      data.bowler,
        innings:     data.innings,
        ballsBowled: data.ballsBowled,
      } : prev)
    })

    socket.on('innings_switch', (data) => {
      setInningsSwitchData(data)
      setBallResult(null)
      setDuelState(prev => prev ? {
        ...prev,
        batter:      data.batter,
        bowler:      data.bowler,
        innings:     2,
        scores:      data.scores,
        wickets:     data.wickets,
        ballsBowled: 0,
        target:      data.target,
      } : prev)
    })

    socket.on('duel_over', (data) => {
      if (forfeitRef.current) { forfeitRef.current = false; return }
      setBallActive(false)
      setResultData(data)
      setPlayer(prev => prev ? { ...prev, coins: data.coins[prev.id] } : prev)
      setScreen('result')
    })

    return () => socket.disconnect()
  }, [])

  const handleJoin = useCallback((name) => {
    nameRef.current = name
    socketRef.current?.emit('join', { name })
  }, [])

  const handlePick = useCallback((value) => {
    if (!duelState || !ballActive || youPicked !== null) return
    socketRef.current?.emit('pick', { duelId: duelState.duelId, value })
  }, [duelState, ballActive, youPicked])

  const handleExit = useCallback(() => {
    forfeitRef.current = true
    if (duelState) socketRef.current?.emit('forfeit', { duelId: duelState.duelId })
    setDuelState(null)
    setBallResult(null)
    setInningsSwitchData(null)
    setBallActive(false)
    setScreen('join')
  }, [duelState])

  const handlePlayAgain = useCallback(() => {
    socketRef.current?.emit('find_match')
    setScreen('queue')
  }, [])

  const handleExitResult = useCallback(() => {
    setResultData(null)
    setDuelState(null)
    setScreen('join')
  }, [])

  return (
    <div style={{ minHeight: '100vh' }}>
      {!connected && <div style={banner}>Reconnecting...</div>}

      {screen === 'join'   && <JoinScreen onJoin={handleJoin} />}
      {screen === 'queue'  && <QueueScreen player={player} />}
      {screen === 'duel'   && duelState && (
        <DuelScreen
          duelState={duelState}
          player={player}
          ballResult={ballResult}
          inningsSwitchData={inningsSwitchData}
          opponentPicked={opponentPicked}
          youPicked={youPicked}
          ballActive={ballActive}
          ballHistory={ballHistory}
          onPick={handlePick}
          onExit={handleExit}
        />
      )}
      {screen === 'result' && (
        <ResultScreen
          resultData={resultData}
          player={player}
          duelState={duelState}
          onPlayAgain={handlePlayAgain}
          onExit={handleExitResult}
        />
      )}
    </div>
  )
}

const banner = {
  position: 'fixed', top: 0, left: 0, right: 0,
  background: 'linear-gradient(90deg, #B8860B, #FF6B00)',
  color: '#04081A',
  textAlign: 'center', padding: '8px',
  fontSize: '13px', fontWeight: '700',
  fontFamily: 'Poppins, sans-serif',
  letterSpacing: '0.5px',
  zIndex: 9999,
}
