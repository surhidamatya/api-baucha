// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya


package handlers

import (
	"net/http"
	"time"

	"api-baucha/internal/models"
	"api-baucha/internal/utils"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

// AuthHandler handles authentication requests
type AuthHandler struct {
	jwtSecret []byte
	logger    *utils.Logger
}

// NewAuthHandler creates a new auth handler
func NewAuthHandler(jwtSecret string, logger *utils.Logger) *AuthHandler {
	return &AuthHandler{
		jwtSecret: []byte(jwtSecret),
		logger:    logger,
	}
}

// HandleLogin handles POST /api/auth/login
func (h *AuthHandler) HandleLogin(c *gin.Context) {
	var req models.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.APIResponse{
			Success: false,
			Error:   "Invalid request body",
		})
		return
	}

	// Simple credential validation
	if !h.validateCredentials(req.Username, req.Password) {
		h.logger.Warn("Failed login attempt for user: %s", req.Username)
		c.JSON(http.StatusUnauthorized, models.APIResponse{
			Success: false,
			Error:   "Invalid credentials",
		})
		return
	}

	// Generate JWT token
	token, expiresAt, err := h.generateToken(req.Username)
	if err != nil {
		h.logger.Error("Failed to generate token: %v", err)
		c.JSON(http.StatusInternalServerError, models.APIResponse{
			Success: false,
			Error:   "Failed to generate token",
		})
		return
	}

	h.logger.Info("Successful login for user: %s", req.Username)

	c.JSON(http.StatusOK, models.APIResponse{
		Success: true,
		Message: "Login successful",
		Data: models.LoginResponse{
			Token:     token,
			ExpiresAt: expiresAt,
		},
	})
}

// HandleValidate handles POST /api/auth/validate
func (h *AuthHandler) HandleValidate(c *gin.Context) {
	tokenString := c.GetHeader("Authorization")
	if tokenString == "" {
		c.JSON(http.StatusUnauthorized, models.APIResponse{
			Success: false,
			Error:   "No token provided",
		})
		return
	}

	// Remove "Bearer " prefix if present
	if len(tokenString) > 7 && tokenString[:7] == "Bearer " {
		tokenString = tokenString[7:]
	}

	// Validate token
	claims, err := h.validateToken(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, models.APIResponse{
			Success: false,
			Error:   "Invalid token",
		})
		return
	}

	c.JSON(http.StatusOK, models.APIResponse{
		Success: true,
		Message: "Token is valid",
		Data: models.ValidateResponse{
			Valid: true,
			User: map[string]interface{}{
				"username": claims["username"],
			},
		},
	})
}

// validateCredentials validates user credentials (hardcoded for development)
func (h *AuthHandler) validateCredentials(username, password string) bool {
	// Development credentials - change in production
	return username == "api@baucha.com" && password == "@Test1234"
}

// generateToken generates a JWT token for a user
func (h *AuthHandler) generateToken(username string) (string, string, error) {
	expiresAt := time.Now().Add(24 * time.Hour)

	claims := jwt.MapClaims{
		"username": username,
		"exp":      expiresAt.Unix(),
		"iat":      time.Now().Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString(h.jwtSecret)
	if err != nil {
		return "", "", err
	}

	return tokenString, expiresAt.Format(time.RFC3339), nil
}

// validateToken validates a JWT token and returns claims
func (h *AuthHandler) validateToken(tokenString string) (jwt.MapClaims, error) {
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, jwt.ErrSignatureInvalid
		}
		return h.jwtSecret, nil
	})

	if err != nil {
		return nil, err
	}

	if claims, ok := token.Claims.(jwt.MapClaims); ok && token.Valid {
		return claims, nil
	}

	return nil, jwt.ErrSignatureInvalid
}
