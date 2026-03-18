import React from 'react'
import { GameState } from '../api/gameApi'

interface ScoreBoardProps {
  gameState: GameState
  playerColor: 'black' | 'white'
  loading: boolean
}

const ScoreBoard: React.FC<ScoreBoardProps> = ({ gameState, playerColor, loading }) => {
  const { score, turn, game_over } = gameState
  const isPlayerTurn = !game_over && turn === playerColor
  const isAITurn = !game_over && turn !== playerColor

  return (
    <div className="w-full max-w-md bg-gray-800 rounded-xl p-4 shadow-lg">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gray-900 border-2 border-gray-600 shadow" />
          <div>
            <div className="text-white font-semibold text-sm">Black</div>
            <div className="text-gray-400 text-xs">{playerColor === 'black' ? 'You' : 'AI'}</div>
          </div>
          <div className="text-2xl font-bold text-white ml-2">{score.black}</div>
        </div>

        <div className="text-gray-400 text-lg font-bold">vs</div>

        <div className="flex items-center gap-2">
          <div className="text-2xl font-bold text-white mr-2">{score.white}</div>
          <div>
            <div className="text-white font-semibold text-sm text-right">White</div>
            <div className="text-gray-400 text-xs text-right">{playerColor === 'white' ? 'You' : 'AI'}</div>
          </div>
          <div className="w-6 h-6 rounded-full bg-gray-100 border-2 border-gray-300 shadow" />
        </div>
      </div>

      <div className="text-center">
        {game_over ? (
          <span className="text-yellow-400 font-semibold text-sm">Game Over</span>
        ) : loading ? (
          <span className="text-blue-400 font-semibold text-sm animate-pulse">
            {isAITurn ? 'AI is thinking...' : 'Processing...'}
          </span>
        ) : isPlayerTurn ? (
          <span className="text-green-400 font-semibold text-sm">Your turn ({turn})</span>
        ) : (
          <span className="text-orange-400 font-semibold text-sm">AI's turn ({turn})</span>
        )}
      </div>
    </div>
  )
}

export default ScoreBoard
