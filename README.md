# Hand Cricket — IPL Arena

A real-time multiplayer Hand Cricket game built for live event engagement. Players are matched instantly, play a full 6-over game, and compete for coins.

**Live:** [hand-cricket-406816938729.asia-south1.run.app](https://hand-cricket-406816938729.asia-south1.run.app)

---

## How to Play

### The Rules

- Both players **simultaneously** pick a number from **1 to 6**
- If the numbers are **different** → the batter scores that many runs
- If the numbers are the **same** → it's a **WICKET** — the batter is out

### Match Format

- Each match has **2 innings** — one per player
- **Innings 1:** Player A bats, Player B bowls
- **Innings 2:** Roles switch — Player B bats, Player A bowls
- Each innings lasts up to **6 overs (36 balls)** or until **2 wickets** fall, whichever comes first
- In innings 2, if the batter **passes the target before overs are up**, the game ends immediately — they win

### Winning

- The player who scores **more runs** across their single batting innings wins
- **50 coins** are at stake every match — winner takes from the loser

### Timeout

- Each ball has a **5-second timer**
- If you don't pick in time, a random number is **auto-picked** for you
- 3 consecutive timeouts = automatic forfeit loss

---

## Scoreboard (TV Style)

During the match, a bottom bar shows everything like an IPL broadcast:

| Section | What it shows |
| --- | --- |
| **Left** | Your name, score, wickets, batting/bowling role |
| **Centre top** | Current over (e.g. `3.2` = 3 overs 2 balls) |
| **Centre middle** | This over's balls — colour coded: 🟡 6, 🔵 4, 🔴 W, ⚪ others |
| **Centre bottom** | Balls left (innings 1) or Target / Need / RRQ (innings 2) |
| **Right** | Opponent name, score, wickets, role |
| **Top strip** | All completed overs with ball-by-ball dots and run totals |

### Ball Colours

| Colour | Meaning |
| --- | --- |
| 🟡 Gold | Six (6 runs) |
| 🔵 Blue | Four (4 runs) |
| 🔴 Red / W | Wicket |
| ⚪ White | 1, 2, 3 or 5 runs |
| ⬛ Dim dot | Dot ball (0 runs) |

---

## Animations

Every run you score as a batter triggers a full-screen blast:

| Runs | Colour | Label |
| --- | --- | --- |
| 1 | Teal | 1 RUN |
| 2 | Green | 2 RUNS |
| 3 | Purple | 3 RUNS! |
| 4 | Blue | FOUR! ⚡ |
| 5 | Orange | FIVE! 🔥 |
| 6 | Gold | MAXIMUM! 🔥 |

---

## Coins

- Every player starts with **500 coins**
- Each match stakes **50 coins**
- Win → **+50 coins**, Lose → **−50 coins** (floor: 0)
- Coins are saved by player name and persist across reconnects

---

## After a Match

At the result screen you can choose:

- **🏏 PLAY AGAIN** — immediately queue for the next opponent
- **✕ EXIT** — return to the join screen

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React (Vite), inline styles, Bebas Neue + Poppins fonts |
| Backend | Node.js, Express, Socket.io |
| Realtime | WebSocket (no polling) |
| Hosting | Google Cloud Run (asia-south1) |
| State | In-memory (single instance — `--min-instances 1 --max-instances 1`) |

---

## Local Development

```bash
# Install dependencies
cd server && npm install
cd ../client && npm install

# Start server (port 3001)
cd server && node index.js

# Start client dev server
cd client && npm run dev
```

---

## Deploy to Cloud Run

```bash
gcloud run deploy hand-cricket \
  --source . \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --min-instances 1 \
  --max-instances 1 \
  --port 8080 \
  --project YOUR_PROJECT_ID
```

> **Important:** Always deploy with `--min-instances 1 --max-instances 1`. The game uses in-memory state — scaling to multiple instances would split players across separate queues.
