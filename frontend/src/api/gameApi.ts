export interface GameState {
  game_id: string
  board: number[][]
  turn: 'black' | 'white'
  score: { black: number; white: number }
  valid_moves: [number, number][]
  game_over: boolean
  winner: 'black' | 'white' | 'draw' | null
  player_color: 'black' | 'white'
}

const BASE = '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || res.statusText)
  }
  return res.json() as Promise<T>
}

export async function newGame(playerColor: 'black' | 'white'): Promise<GameState> {
  return request<GameState>('/game/new', {
    method: 'POST',
    body: JSON.stringify({ player_color: playerColor }),
  })
}

export async function getGame(id: string): Promise<GameState> {
  return request<GameState>(`/game/${id}`)
}

export async function makeMove(id: string, row: number, col: number): Promise<GameState> {
  return request<GameState>(`/game/${id}/move`, {
    method: 'POST',
    body: JSON.stringify({ row, col }),
  })
}

export async function aiMove(id: string): Promise<GameState> {
  return request<GameState>(`/game/${id}/ai-move`, {
    method: 'POST',
  })
}
