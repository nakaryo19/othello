package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"othello-backend/handler"
)

func corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Origin, Content-Type, Accept, Authorization")

		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	}
}

func main() {
	r := gin.Default()

	r.Use(corsMiddleware())

	api := r.Group("/api")
	{
		api.POST("/game/new", handler.NewGameHandler)
		api.GET("/game/:id", handler.GetGameHandler)
		api.POST("/game/:id/move", handler.MoveHandler)
		api.POST("/game/:id/ai-move", handler.AIMoveHandler)
	}

	r.Run(":8080")
}
