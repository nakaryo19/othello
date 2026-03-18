package game

const (
	Empty = 0
	Black = 1
	White = 2
)

type Score struct {
	Black int `json:"black"`
	White int `json:"white"`
}

var directions = [][2]int{
	{-1, -1}, {-1, 0}, {-1, 1},
	{0, -1}, {0, 1},
	{1, -1}, {1, 0}, {1, 1},
}

func opponent(color int) int {
	if color == Black {
		return White
	}
	return Black
}

func GetValidMoves(board [8][8]int, color int) [][2]int {
	var moves [][2]int
	for r := 0; r < 8; r++ {
		for c := 0; c < 8; c++ {
			if board[r][c] == Empty && canFlip(board, r, c, color) {
				moves = append(moves, [2]int{r, c})
			}
		}
	}
	return moves
}

func canFlip(board [8][8]int, row, col, color int) bool {
	opp := opponent(color)
	for _, d := range directions {
		dr, dc := d[0], d[1]
		r, c := row+dr, col+dc
		count := 0
		for r >= 0 && r < 8 && c >= 0 && c < 8 && board[r][c] == opp {
			r += dr
			c += dc
			count++
		}
		if count > 0 && r >= 0 && r < 8 && c >= 0 && c < 8 && board[r][c] == color {
			return true
		}
	}
	return false
}

func ApplyMove(board [8][8]int, row, col, color int) [8][8]int {
	newBoard := board
	newBoard[row][col] = color
	FlipPieces(&newBoard, row, col, color)
	return newBoard
}

func FlipPieces(board *[8][8]int, row, col, color int) {
	opp := opponent(color)
	for _, d := range directions {
		dr, dc := d[0], d[1]
		r, c := row+dr, col+dc
		var toFlip [][2]int
		for r >= 0 && r < 8 && c >= 0 && c < 8 && board[r][c] == opp {
			toFlip = append(toFlip, [2]int{r, c})
			r += dr
			c += dc
		}
		if len(toFlip) > 0 && r >= 0 && r < 8 && c >= 0 && c < 8 && board[r][c] == color {
			for _, pos := range toFlip {
				board[pos[0]][pos[1]] = color
			}
		}
	}
}

func CalculateScore(board [8][8]int) Score {
	score := Score{}
	for r := 0; r < 8; r++ {
		for c := 0; c < 8; c++ {
			switch board[r][c] {
			case Black:
				score.Black++
			case White:
				score.White++
			}
		}
	}
	return score
}

func IsBoardFull(board [8][8]int) bool {
	for r := 0; r < 8; r++ {
		for c := 0; c < 8; c++ {
			if board[r][c] == Empty {
				return false
			}
		}
	}
	return true
}
