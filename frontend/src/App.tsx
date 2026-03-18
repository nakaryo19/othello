import React, { useState } from 'react'
import Board from './components/Board'
import ScoreBoard from './components/ScoreBoard'
import ResultModal from './components/ResultModal'
import { useGame } from './hooks/useGame'

const App: React.FC = () => {
  const { gameState, playerColor, loading, error, startGame, handleCellClick, resetGame } = useGame()
  const [selectedColor, setSelectedColor] = useState<'black' | 'white'>('black')

  const handleStart = () => {
    startGame(selectedColor)
  }

  if (!gameState) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center">
          <h1 className="text-5xl font-bold text-white mb-2">Othello</h1>
          <p className="text-gray-400 mb-8 text-lg">Play against the AI</p>

          <div className="mb-6">
            <p className="text-gray-300 font-semibold mb-3 text-sm uppercase tracking-wide">Choose your color</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => setSelectedColor('black')}
                className={`
                  flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200
                  ${selectedColor === 'black'
                    ? 'border-green-500 bg-green-900 bg-opacity-30'
                    : 'border-gray-600 bg-gray-700 hover:border-gray-500'}
                `}
              >
                <div className="w-12 h-12 rounded-full bg-gray-900 border-2 border-gray-600 shadow-lg" />
                <span className="text-white font-semibold">Black</span>
                <span className="text-gray-400 text-xs">Goes first</span>
              </button>
              <button
                onClick={() => setSelectedColor('white')}
                className={`
                  flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200
                  ${selectedColor === 'white'
                    ? 'border-green-500 bg-green-900 bg-opacity-30'
                    : 'border-gray-600 bg-gray-700 hover:border-gray-500'}
                `}
              >
                <div className="w-12 h-12 rounded-full bg-gray-100 border-2 border-gray-300 shadow-lg" />
                <span className="text-white font-semibold">White</span>
                <span className="text-gray-400 text-xs">Goes second</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-900 bg-opacity-50 border border-red-700 rounded-lg">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <button
            onClick={handleStart}
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl text-lg transition-colors duration-200"
          >
            {loading ? 'Starting...' : 'Start Game'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4 gap-4">
      <h1 className="text-3xl font-bold text-white">Othello</h1>

      <ScoreBoard
        gameState={gameState}
        playerColor={playerColor}
        loading={loading}
      />

      {error && (
        <div className="w-full max-w-md p-3 bg-red-900 bg-opacity-50 border border-red-700 rounded-lg">
          <p className="text-red-300 text-sm text-center">{error}</p>
        </div>
      )}

      <Board
        gameState={gameState}
        playerColor={playerColor}
        onCellClick={handleCellClick}
        loading={loading}
      />

      <button
        onClick={resetGame}
        className="text-gray-400 hover:text-white text-sm underline transition-colors duration-200"
      >
        New Game
      </button>

      <ResultModal
        gameState={gameState}
        playerColor={playerColor}
        onPlayAgain={resetGame}
      />
    </div>
  )
}

export default App
