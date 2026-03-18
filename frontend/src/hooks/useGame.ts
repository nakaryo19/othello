import { useState, useCallback } from 'react'
import { GameState, newGame, makeMove, aiMove } from '../api/gameApi'

export function useGame() {
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [playerColor, setPlayerColor] = useState<'black' | 'white'>('black')
  const [gameId, setGameId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startGame = useCallback(async (color: 'black' | 'white') => {
    setLoading(true)
    setError(null)
    try {
      setPlayerColor(color)
      let state = await newGame(color)
      setGameId(state.game_id)

      // If AI goes first (player chose white), trigger AI move
      if (color === 'white' && !state.game_over) {
        state = await aiMove(state.game_id)
      }

      setGameState(state)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to start game')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleCellClick = useCallback(async (row: number, col: number) => {
    if (!gameState || !gameId || loading || gameState.game_over) return
    if (gameState.turn !== playerColor) return

    // Check if it's a valid move
    const isValid = gameState.valid_moves.some(([r, c]) => r === row && c === col)
    if (!isValid) return

    setLoading(true)
    setError(null)
    try {
      let state = await makeMove(gameId, row, col)

      // If game isn't over and it's now AI's turn, trigger AI move
      if (!state.game_over && state.turn !== playerColor) {
        state = await aiMove(gameId)

        // If after AI move it's still not player's turn (pass situation),
        // keep triggering AI moves until it's player's turn or game over
        while (!state.game_over && state.turn !== playerColor) {
          state = await aiMove(gameId)
        }
      }

      setGameState(state)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to make move')
    } finally {
      setLoading(false)
    }
  }, [gameState, gameId, loading, playerColor])

  const resetGame = useCallback(() => {
    setGameState(null)
    setGameId(null)
    setError(null)
    setLoading(false)
  }, [])

  return {
    gameState,
    playerColor,
    gameId,
    loading,
    error,
    startGame,
    handleCellClick,
    resetGame,
  }
}
