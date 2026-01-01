// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya


package middleware

import (
	"time"

	"api-baucha/internal/utils"

	"github.com/gin-gonic/gin"
)

// Logger returns a middleware that logs HTTP requests
func Logger(logger *utils.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		path := c.Request.URL.Path
		query := c.Request.URL.RawQuery

		// Process request
		c.Next()

		// Log after request is processed
		end := time.Now()
		latency := end.Sub(start)

		if query != "" {
			path = path + "?" + query
		}

		statusCode := c.Writer.Status()
		method := c.Request.Method
		clientIP := c.ClientIP()

		// Log level based on status code
		if statusCode >= 500 {
			logger.Error("[%s] %s %s - %d (%v) - %s",
				method, path, clientIP, statusCode, latency, c.Errors.String())
		} else if statusCode >= 400 {
			logger.Warn("[%s] %s %s - %d (%v)",
				method, path, clientIP, statusCode, latency)
		} else {
			logger.Info("[%s] %s %s - %d (%v)",
				method, path, clientIP, statusCode, latency)
		}
	}
}
