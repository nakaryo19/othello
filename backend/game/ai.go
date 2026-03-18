package game

import "math"

var positionWeights = [8][8]int{
	{100, -20, 10, 5, 5, 10, -20, 100},
	{-20, -50, -2, -2, -2, -2, -50, -20},
	{10, -2, -1, -1, -1, -1, -2, 10},
	{5, -2, -1, -1, -1, -1, -2, 5},
	{5, -2, -1, -1, -1, -1, -2, 5},
	{10, -2, -1, -1, -1, -1, -2, 10},
	{-20, -50, -2, -2, -2, -2, -50, -20},
	{100, -20, 10, 5, 5, 10, -20, 100},
}

func evaluateBoard(board [8][8]int, color int) int {
	opp := opponent(color)
	score := 0
	for r := 0; r < 8; r++ {
		for c := 0; c < 8; c++ {
			if board[r][c] == color {
				score += positionWeights[r][c]
			} else if board[r][c] == opp {
				score -= positionWeights[r][c]
			}
		}
	}
	return score
}

func minimax(board [8][8]int, depth, alpha, beta int, maximizing bool, aiColor int) int {
	if depth == 0 || IsBoardFull(board) {
		return evaluateBoard(board, aiColor)
	}

	currentColor := aiColor
	if !maximizing {
		currentColor = opponent(aiColor)
	}

	moves := GetValidMoves(board, currentColor)

	if len(moves) == 0 {
		oppMoves := GetValidMoves(board, opponent(currentColor))
		if len(oppMoves) == 0 {
			return evaluateBoard(board, aiColor)
		}
		return minimax(board, depth-1, alpha, beta, !maximizing, aiColor)
	}

	if maximizing {
		best := math.MinInt32
		for _, move := range moves {
			newBoard := ApplyMove(board, move[0], move[1], currentColor)
			val := minimax(newBoard, depth-1, alpha, beta, false, aiColor)
			if val > best {
				best = val
			}
			if val > alpha {
				alpha = val
			}
			if beta <= alpha {
				break
			}
		}
		return best
	}

	best := math.MaxInt32
	for _, move := range moves {
		newBoard := ApplyMove(board, move[0], move[1], currentColor)
		val := minimax(newBoard, depth-1, alpha, beta, true, aiColor)
		if val < best {
			best = val
		}
		if val < beta {
			beta = val
		}
		if beta <= alpha {
			break
		}
	}
	return best
}

func GetBestMove(board [8][8]int, color int) [2]int {
	moves := GetValidMoves(board, color)
	if len(moves) == 0 {
		return [2]int{-1, -1}
	}

	bestVal := math.MinInt32
	bestMove := moves[0]

	for _, move := range moves {
		newBoard := ApplyMove(board, move[0], move[1], color)
		val := minimax(newBoard, 3, math.MinInt32, math.MaxInt32, false, color)
		if val > bestVal {
			bestVal = val
			bestMove = move
		}
	}

	return bestMove
}
