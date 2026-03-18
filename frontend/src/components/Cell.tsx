import React from 'react'

interface CellProps {
  value: number // 0=empty, 1=black, 2=white
  isValidMove: boolean
  onClick: () => void
  disabled: boolean
}

const Cell: React.FC<CellProps> = ({ value, isValidMove, onClick, disabled }) => {
  const handleClick = () => {
    if (!disabled && isValidMove) {
      onClick()
    }
  }

  return (
    <div
      onClick={handleClick}
      className={`
        relative flex items-center justify-center
        w-full aspect-square
        border border-green-900
        bg-green-700
        ${isValidMove && !disabled ? 'cursor-pointer hover:bg-green-600' : 'cursor-default'}
        transition-colors duration-150
      `}
    >
      {value === 1 && (
        <div className="w-4/5 h-4/5 rounded-full bg-gray-900 shadow-lg border border-gray-700" />
      )}
      {value === 2 && (
        <div className="w-4/5 h-4/5 rounded-full bg-gray-100 shadow-lg border border-gray-300" />
      )}
      {value === 0 && isValidMove && !disabled && (
        <div className="w-2/5 h-2/5 rounded-full bg-green-900 opacity-40" />
      )}
    </div>
  )
}

export default Cell
