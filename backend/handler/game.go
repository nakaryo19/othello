package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"othello-backend/game"
)

type newGameRequest struct {
	PlayerColor string `json:"player_color" binding:"required"`
}

type moveRequest struct {
	Row int `json:"row"`
	Col int `json:"col"`
}

func toResponse(gs *game.GameState) gin.H {
	board := make([][]int, 8)
	for r := 0; r < 8; r++ {
		row := make([]int, 8)
		for c := 0; c < 8; c++ {
			row[c] = gs.Board[r][c]
		}
		board[r] = row
	}

	validMoves := make([][2]int, len(gs.ValidMoves))
	copy(validMoves, gs.ValidMoves)

	return gin.H{
		"game_id":      gs.GameID,
		"board":        board,
		"turn":         gs.Turn,
		"score":        gs.Score,
		"valid_moves":  validMoves,
		"game_over":    gs.GameOver,
		"winner":       gs.Winner,
		"player_color": gs.PlayerColor,
	}
}

func NewGameHandler(c *gin.Context) {
	var req newGameRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "player_color is required (black or white)"})
		return
	}
	if req.PlayerColor != "black" && req.PlayerColor != "white" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "player_color must be black or white"})
		return
	}

	gs := game.NewGame(req.PlayerColor)
	c.JSON(http.StatusOK, toResponse(gs))
}

func GetGameHandler(c *gin.Context) {
	id := c.Param("id")
	gs, ok := game.GetGame(id)
	if !ok {
		c.JSON(http.StatusNotFound, gin.H{"error": "game not found"})
		return
	}
	c.JSON(http.StatusOK, toResponse(gs))
}

func MoveHandler(c *gin.Context) {
	id := c.Param("id")
	var req moveRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	gs, err := game.ApplyPlayerMove(id, req.Row, req.Col)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, toResponse(gs))
}

func AIMoveHandler(c *gin.Context) {
	id := c.Param("id")
	gs, err := game.ApplyAIMove(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, toResponse(gs))
}
