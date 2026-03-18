# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Start everything
```bash
docker compose up --build
```
- Frontend: http://localhost:3000
- Backend: http://localhost:8080

### Backend (Go)
```bash
cd backend
go run .                   # run dev server
go test ./...              # run all tests
go test ./game/...         # test game logic only
gofmt -w .                 # format
```

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev                # dev server (port 3000)
npm run build              # production build
npm run lint               # ESLint
```

## Architecture

### Data flow
1. User clicks a cell → `useGame.ts` calls `POST /api/game/:id/move`
2. Backend validates move, applies flip logic, advances turn
3. If AI's turn, frontend auto-calls `POST /api/game/:id/ai-move`
4. Backend runs minimax (depth 4), applies AI move, returns new state
5. UI re-renders via React state update

### Backend structure
- `main.go` — Gin server on :8080, CORS middleware, route registration
- `game/board.go` — pure functions: `GetValidMoves`, `ApplyMove`, `CalculateScore`
- `game/ai.go` — minimax with alpha-beta pruning, position weight table (corners=100)
- `game/state.go` — `GameStore` (in-memory `map[string]*GameState` with `sync.RWMutex`); `advanceTurn` handles pass/game-over detection
- `handler/game.go` — 4 HTTP handlers delegating to `GameStore`

Board encoding: `0`=empty, `1`=black, `2`=white. State stored in `[8][8]int`.

### Frontend structure
- `src/hooks/useGame.ts` — central game state; orchestrates API calls, handles AI auto-play
- `src/api/gameApi.ts` — typed fetch wrappers for all 4 endpoints
- `src/components/` — Board → Cell (rendering), ScoreBoard, ResultModal (game-over overlay)
- `src/App.tsx` — color selection start screen vs. active game view

Vite proxies `/api/*` to backend, so frontend uses relative URLs in production-like mode too.

### Key design decisions
- Game state lives entirely on the backend (in-memory, no DB)
- Game ID (UUID) stored in React state; no localStorage persistence
- AI always plays the opposite color from the player
- Pass turns are handled server-side in `advanceTurn` — frontend never needs to call pass explicitly
