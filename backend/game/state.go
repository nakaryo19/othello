package game

import (
	"errors"
	"sync"

	"github.com/google/uuid"
)

type GameState struct {
	GameID     string     `json:"game_id"`
	Board      [8][8]int  `json:"board"`
	Turn       string     `json:"turn"`
	Score      Score      `json:"score"`
	ValidMoves [][2]int   `json:"valid_moves"`
	GameOver   bool       `json:"game_over"`
	Winner     *string    `json:"winner"`
	PlayerColor string    `json:"player_color"`
}

type GameStore struct {
	mu    sync.RWMutex
	games map[string]*GameState
}

var Store = &GameStore{
	games: make(map[string]*GameState),
}

func colorToString(c int) string {
	if c == Black {
		return "black"
	}
	return "white"
}

func stringToColor(s string) int {
	if s == "black" {
		return Black
	}
	return White
}

func initialBoard() [8][8]int {
	var board [8][8]int
	board[3][3] = White
	board[3][4] = Black
	board[4][3] = Black
	board[4][4] = White
	return board
}

func computeValidMoves(board [8][8]int, turn string) [][2]int {
	moves := GetValidMoves(board, stringToColor(turn))
	if moves == nil {
		moves = [][2]int{}
	}
	return moves
}

func NewGame(playerColor string) *GameState {
	board := initialBoard()
	id := uuid.New().String()

	gs := &GameState{
		GameID:      id,
		Board:       board,
		Turn:        "black",
		Score:       CalculateScore(board),
		ValidMoves:  computeValidMoves(board, "black"),
		GameOver:    false,
		Winner:      nil,
		PlayerColor: playerColor,
	}

	Store.mu.Lock()
	Store.games[id] = gs
	Store.mu.Unlock()

	return gs
}

func GetGame(id string) (*GameState, bool) {
	Store.mu.RLock()
	defer Store.mu.RUnlock()
	gs, ok := Store.games[id]
	return gs, ok
}

func advanceTurn(gs *GameState) {
	currentColor := stringToColor(gs.Turn)
	nextColor := opponent(currentColor)
	nextTurn := colorToString(nextColor)

	nextMoves := GetValidMoves(gs.Board, nextColor)
	if len(nextMoves) > 0 {
		gs.Turn = nextTurn
		gs.ValidMoves = nextMoves
		return
	}

	// Next player has no moves; check if current player can move
	currentMoves := GetValidMoves(gs.Board, currentColor)
	if len(currentMoves) > 0 {
		// Keep turn (pass)
		gs.ValidMoves = currentMoves
		return
	}

	// Neither player can move → game over
	gs.GameOver = true
	gs.ValidMoves = [][2]int{}
	score := gs.Score
	var winner string
	if score.Black > score.White {
		winner = "black"
	} else if score.White > score.Black {
		winner = "white"
	} else {
		winner = "draw"
	}
	gs.Winner = &winner
}

func ApplyPlayerMove(id string, row, col int) (*GameState, error) {
	Store.mu.Lock()
	defer Store.mu.Unlock()

	gs, ok := Store.games[id]
	if !ok {
		return nil, errors.New("game not found")
	}
	if gs.GameOver {
		return nil, errors.New("game is over")
	}

	color := stringToColor(gs.Turn)
	validMoves := GetValidMoves(gs.Board, color)
	valid := false
	for _, m := range validMoves {
		if m[0] == row && m[1] == col {
			valid = true
			break
		}
	}
	if !valid {
		return nil, errors.New("invalid move")
	}

	gs.Board = ApplyMove(gs.Board, row, col, color)
	gs.Score = CalculateScore(gs.Board)
	advanceTurn(gs)

	return gs, nil
}

func ApplyAIMove(id string) (*GameState, error) {
	Store.mu.Lock()
	defer Store.mu.Unlock()

	gs, ok := Store.games[id]
	if !ok {
		return nil, errors.New("game not found")
	}
	if gs.GameOver {
		return nil, errors.New("game is over")
	}

	color := stringToColor(gs.Turn)
	move := GetBestMove(gs.Board, color)
	if move[0] == -1 {
		return nil, errors.New("no valid moves for AI")
	}

	gs.Board = ApplyMove(gs.Board, move[0], move[1], color)
	gs.Score = CalculateScore(gs.Board)
	advanceTurn(gs)

	return gs, nil
}
