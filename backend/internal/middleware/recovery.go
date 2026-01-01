// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya


package middleware

import (
	"net/http"

	"api-baucha/internal/models"
	"api-baucha/internal/utils"

	"github.com/gin-gonic/gin"
)

// Recovery returns a middleware that recovers from panics
func Recovery(logger *utils.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		defer func() {
			if err := recover(); err != nil {
				logger.Error("Panic recovered: %v", err)

				c.JSON(http.StatusInternalServerError, models.APIResponse{
					Success: false,
					Error:   "Internal server error",
				})

				c.Abort()
			}
		}()

		c.Next()
	}
}
