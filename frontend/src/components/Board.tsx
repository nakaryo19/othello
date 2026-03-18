import React from 'react'
import Cell from './Cell'
import { GameState } from '../api/gameApi'

interface BoardProps {
  gameState: GameState
  playerColor: 'black' | 'white'
  onCellClick: (row: number, col: number) => void
  loading: boolean
}

const Board: React.FC<BoardProps> = ({ gameState, playerColor, onCellClick, loading }) => {
  const { board, valid_moves, game_over, turn } = gameState

  const isPlayerTurn = turn === playerColor
  const disabled = game_over || !isPlayerTurn || loading

  const isValidMove = (row: number, col: number): boolean => {
    return valid_moves.some(([r, c]) => r === row && c === col)
  }

  return (
    <div className="flex flex-col items-center">
      <div
        className="grid border-2 border-green-900 shadow-2xl"
        style={{ gridTemplateColumns: 'repeat(8, 1fr)', width: 'min(90vw, 480px)' }}
      >
        {board.map((row, rowIdx) =>
          row.map((cell, colIdx) => (
            <Cell
              key={`${rowIdx}-${colIdx}`}
              value={cell}
              isValidMove={isValidMove(rowIdx, colIdx)}
              onClick={() => onCellClick(rowIdx, colIdx)}
              disabled={disabled}
            />
          ))
        )}
      </div>
    </div>
  )
}

export default Board
