const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname, '../client/dist')));
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: { origin: '*' }
});

// socketId -> player object
const players = {};
// name -> { coins } — persists coins across reconnects
const coinsByName = {};
// waiting socketIds
const queue = [];
// duelId -> duel state
const duels = {};

const WICKETS_PER_INNINGS = 2;
const OVERS_PER_INNINGS   = 6;
const BALLS_PER_INNINGS   = OVERS_PER_INNINGS * 6;
const BALL_TIMEOUT_MS = 5000;
const STAKE = 50;
const MAX_CONSECUTIVE_TIMEOUTS = 3;
const STARTING_COINS = 500;

function getCoins(name) {
  if (!coinsByName[name]) coinsByName[name] = STARTING_COINS;
  return coinsByName[name];
}

function createDuel(p1Id, p2Id) {
  const duelId = uuidv4();
  duels[duelId] = {
    id: duelId,
    p1: p1Id,
    p2: p2Id,
    batter: p1Id,
    bowler: p2Id,
    innings: 1,
    scores: { [p1Id]: 0, [p2Id]: 0 },
    wickets: { [p1Id]: 0, [p2Id]: 0 },
    picks: {},
    target: null,
    ballsBowled: 0,
    timer: null,
    consecutiveTimeouts: { [p1Id]: 0, [p2Id]: 0 },
    status: 'active'
  };
  return duels[duelId];
}

function startBallTimer(duelId) {
  const duel = duels[duelId];
  if (!duel) return;
  clearTimeout(duel.timer);
  duel.timer = setTimeout(() => {
    const d = duels[duelId];
    if (!d) return;
    [d.p1, d.p2].forEach(pid => {
      if (d.picks[pid]) {
        d.consecutiveTimeouts[pid] = 0;
      } else {
        d.picks[pid] = { value: Math.floor(Math.random() * 6) + 1, auto: true };
        d.consecutiveTimeouts[pid]++;
      }
    });

    // Forfeit if either player hit consecutive timeout limit
    const forfeiter = [d.p1, d.p2].find(
      pid => d.consecutiveTimeouts[pid] >= MAX_CONSECUTIVE_TIMEOUTS
    );
    if (forfeiter) {
      const winnerId = forfeiter === d.p1 ? d.p2 : d.p1;
      endDuel(duelId, winnerId, 'timeout_forfeit');
      return;
    }

    resolveBall(duelId);
  }, BALL_TIMEOUT_MS);
}

function resolveBall(duelId) {
  const duel = duels[duelId];
  if (!duel || duel.status !== 'active') return;
  clearTimeout(duel.timer);

  const batterPick = duel.picks[duel.batter];
  const bowlerPick = duel.picks[duel.bowler];
  if (!batterPick || !bowlerPick) return;

  // Reset consecutive timeouts for players who picked manually
  if (!batterPick.auto) duel.consecutiveTimeouts[duel.batter] = 0;
  if (!bowlerPick.auto) duel.consecutiveTimeouts[duel.bowler] = 0;

  duel.ballsBowled++;

  const isWicket = batterPick.value === bowlerPick.value;
  let runsScored = 0;

  if (isWicket) {
    duel.wickets[duel.batter]++;
  } else {
    runsScored = batterPick.value;
    duel.scores[duel.batter] += runsScored;
  }

  const ballResult = {
    batterPick: batterPick.value,
    bowlerPick: bowlerPick.value,
    isWicket,
    runsScored,
    batterAuto: batterPick.auto || false,
    bowlerAuto: bowlerPick.auto || false,
    scores: { ...duel.scores },
    wickets: { ...duel.wickets },
    batter: duel.batter,
    bowler: duel.bowler,
    innings: duel.innings,
    ballsBowled: duel.ballsBowled,
  };

  io.to(duel.p1).emit('ball_result', ballResult);
  io.to(duel.p2).emit('ball_result', ballResult);
  duel.picks = {};

  // In innings 2, declare winner immediately if batter passes the target
  if (duel.innings === 2 && !isWicket && duel.scores[duel.batter] > duel.scores[duel.bowler]) {
    setTimeout(() => endDuel(duelId, duel.batter, 'normal'), 1500);
    return;
  }

  const batterWickets = duel.wickets[duel.batter];
  const oversUp       = duel.ballsBowled >= BALLS_PER_INNINGS;

  if (batterWickets >= WICKETS_PER_INNINGS || oversUp) {
    if (duel.innings === 1) {
      setTimeout(() => switchInnings(duelId), 1500);
    } else {
      const p1Score = duel.scores[duel.p1];
      const p2Score = duel.scores[duel.p2];
      const winnerId = p1Score >= p2Score ? duel.p1 : duel.p2;
      setTimeout(() => endDuel(duelId, winnerId, 'normal'), 1500);
    }
  } else {
    setTimeout(() => {
      if (duels[duelId]) {
        io.to(duel.p1).emit('next_ball', { duelId });
        io.to(duel.p2).emit('next_ball', { duelId });
        startBallTimer(duelId);
      }
    }, 1200);
  }
}

function switchInnings(duelId) {
  const duel = duels[duelId];
  if (!duel) return;

  duel.innings = 2;
  const prevBatter = duel.batter;
  duel.batter = duel.bowler;
  duel.bowler = prevBatter;
  duel.picks = {};
  duel.ballsBowled = 0;
  duel.consecutiveTimeouts[duel.p1] = 0;
  duel.consecutiveTimeouts[duel.p2] = 0;

  const target = duel.scores[duel.bowler] + 1; // bowler batted first

  const switchData = {
    batter: duel.batter,
    bowler: duel.bowler,
    scores: { ...duel.scores },
    wickets: { ...duel.wickets },
    innings: 2,
    target,
    ballsBowled: 0,
  };

  io.to(duel.p1).emit('innings_switch', switchData);
  io.to(duel.p2).emit('innings_switch', switchData);

  setTimeout(() => {
    if (duels[duelId]) {
      io.to(duel.p1).emit('next_ball', { duelId });
      io.to(duel.p2).emit('next_ball', { duelId });
      startBallTimer(duelId);
    }
  }, 2500);
}

function endDuel(duelId, winnerId, reason) {
  const duel = duels[duelId];
  if (!duel || duel.status !== 'active') return;

  duel.status = 'ended';
  clearTimeout(duel.timer);

  const loserId = winnerId === duel.p1 ? duel.p2 : duel.p1;
  const winnerName = players[winnerId]?.name;
  const loserName = players[loserId]?.name;

  if (winnerName) {
    coinsByName[winnerName] = (coinsByName[winnerName] || STARTING_COINS) + STAKE;
    const wp = players[winnerId];
    if (wp) wp.coins = coinsByName[winnerName];
  }
  if (loserName) {
    coinsByName[loserName] = Math.max(0, (coinsByName[loserName] || STARTING_COINS) - STAKE);
    const lp = players[loserId];
    if (lp) lp.coins = coinsByName[loserName];
  }

  const resultData = {
    winnerId,
    loserId,
    reason,   // 'normal' | 'disconnect' | 'timeout_forfeit'
    scores: { ...duel.scores },
    wickets: { ...duel.wickets },
    coins: {
      [winnerId]: players[winnerId]?.coins ?? 0,
      [loserId]: players[loserId]?.coins ?? 0
    }
  };

  io.to(duel.p1).emit('duel_over', resultData);
  io.to(duel.p2).emit('duel_over', resultData);

  setTimeout(() => {
    delete duels[duelId];
  }, 3000);
}

function addToQueue(socketId) {
  if (queue.includes(socketId)) return;
  // Don't queue if player is in an active duel
  const inDuel = Object.values(duels).some(
    d => d.status === 'active' && (d.p1 === socketId || d.p2 === socketId)
  );
  if (inDuel) return;
  queue.push(socketId);
  io.to(socketId).emit('in_queue', { position: queue.length });
  tryMatch();
}

function tryMatch() {
  while (queue.length >= 2) {
    const p1 = queue.shift();
    const p2 = queue.shift();

    if (!players[p1] || !players[p2]) {
      if (players[p1]) queue.unshift(p1);
      if (players[p2]) queue.unshift(p2);
      continue;
    }

    const duel = createDuel(p1, p2);
    const matchData = {
      duelId: duel.id,
      opponent: {
        p1: { id: p1, name: players[p1].name, coins: players[p1].coins },
        p2: { id: p2, name: players[p2].name, coins: players[p2].coins }
      },
      batter: duel.batter,
      bowler: duel.bowler
    };

    io.to(p1).emit('match_found', { ...matchData, yourId: p1 });
    io.to(p2).emit('match_found', { ...matchData, yourId: p2 });

    setTimeout(() => {
      if (duels[duel.id]) {
        io.to(p1).emit('next_ball', { duelId: duel.id });
        io.to(p2).emit('next_ball', { duelId: duel.id });
        startBallTimer(duel.id);
      }
    }, 2000);
  }
}

io.on('connection', (socket) => {
  console.log('connected:', socket.id);

  socket.on('join', ({ name }) => {
    if (!name || typeof name !== 'string') return;
    const cleanName = name.trim().slice(0, 20);

    // Already registered on this socket — ignore duplicate join
    if (players[socket.id]) return;

    const coins = getCoins(cleanName);
    players[socket.id] = { id: socket.id, name: cleanName, coins, socketId: socket.id };
    socket.emit('joined', { player: players[socket.id] });
    addToQueue(socket.id);
  });

  socket.on('pick', ({ duelId, value }) => {
    const duel = duels[duelId];
    if (!duel || duel.status !== 'active') return;
    if (duel.p1 !== socket.id && duel.p2 !== socket.id) return;
    if (duel.picks[socket.id]) return;
    if (!Number.isInteger(value) || value < 1 || value > 6) return;

    duel.picks[socket.id] = { value, auto: false };

    const opponentId = duel.p1 === socket.id ? duel.p2 : duel.p1;
    io.to(opponentId).emit('opponent_picked');
    socket.emit('you_picked', { value });

    if (duel.picks[duel.p1] && duel.picks[duel.p2]) {
      resolveBall(duelId);
    }
  });

  socket.on('find_match', () => {
    if (!players[socket.id]) return;
    addToQueue(socket.id);
  });

  socket.on('forfeit', ({ duelId }) => {
    const duel = duels[duelId];
    if (!duel || duel.status !== 'active') return;
    if (duel.p1 !== socket.id && duel.p2 !== socket.id) return;
    const winnerId = duel.p1 === socket.id ? duel.p2 : duel.p1;
    endDuel(duelId, winnerId, 'forfeit');
  });

  socket.on('disconnect', () => {
    const idx = queue.indexOf(socket.id);
    if (idx !== -1) queue.splice(idx, 1);

    for (const duelId in duels) {
      const duel = duels[duelId];
      if ((duel.p1 === socket.id || duel.p2 === socket.id) && duel.status === 'active') {
        const winnerId = duel.p1 === socket.id ? duel.p2 : duel.p1;
        endDuel(duelId, winnerId, 'disconnect');
      }
    }

    delete players[socket.id];
    console.log('disconnected:', socket.id);
  });
});

app.get('/stats', (req, res) => {
  res.json({
    online: Object.keys(players).length,
    inQueue: queue.length,
    activeDuels: Object.keys(duels).length,
    coinTable: coinsByName
  });
});

// Serve React app for all other routes
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));
