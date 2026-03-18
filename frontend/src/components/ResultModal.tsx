import React from 'react'
import { GameState } from '../api/gameApi'

interface ResultModalProps {
  gameState: GameState
  playerColor: 'black' | 'white'
  onPlayAgain: () => void
}

const ResultModal: React.FC<ResultModalProps> = ({ gameState, playerColor, onPlayAgain }) => {
  if (!gameState.game_over) return null

  const { winner, score } = gameState

  let headline = ''
  let subtext = ''
  let headlineColor = 'text-yellow-400'

  if (winner === 'draw') {
    headline = "It's a Draw!"
    subtext = 'Great game!'
    headlineColor = 'text-yellow-400'
  } else if (winner === playerColor) {
    headline = 'You Win!'
    subtext = 'Congratulations!'
    headlineColor = 'text-green-400'
  } else {
    headline = 'AI Wins!'
    subtext = 'Better luck next time!'
    headlineColor = 'text-red-400'
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center">
        <h2 className={`text-4xl font-bold mb-2 ${headlineColor}`}>{headline}</h2>
        <p className="text-gray-400 mb-6 text-lg">{subtext}</p>

        <div className="flex justify-center gap-8 mb-8">
          <div className="text-center">
            <div className="w-10 h-10 rounded-full bg-gray-900 border-2 border-gray-600 mx-auto mb-2" />
            <div className="text-white font-bold text-2xl">{score.black}</div>
            <div className="text-gray-400 text-sm">Black</div>
            <div className="text-gray-500 text-xs">{playerColor === 'black' ? 'You' : 'AI'}</div>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 rounded-full bg-gray-100 border-2 border-gray-300 mx-auto mb-2" />
            <div className="text-white font-bold text-2xl">{score.white}</div>
            <div className="text-gray-400 text-sm">White</div>
            <div className="text-gray-500 text-xs">{playerColor === 'white' ? 'You' : 'AI'}</div>
          </div>
        </div>

        <button
          onClick={onPlayAgain}
          className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-xl text-lg transition-colors duration-200"
        >
          Play Again
        </button>
      </div>
    </div>
  )
}

export default ResultModal
