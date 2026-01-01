// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya
// If you reuse this code, please retain this copyright notice and license.

package main

import (
	"fmt"
	"log"
	"os"

	"api-baucha/internal/config"
	"api-baucha/internal/handlers"
	"api-baucha/internal/middleware"
	"api-baucha/internal/services"
	"api-baucha/internal/utils"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

const version = "1.0.0"

func main() {
	// Load .env file if it exists
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using environment variables")
	}

	// Load configuration
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load configuration: %v", err)
	}

	// Initialize logger
	logger, err := utils.NewLogger(cfg.LogLevel, "./logs")
	if err != nil {
		log.Fatalf("Failed to initialize logger: %v", err)
	}

	logger.Info("Starting API Baucha v%s", version)
	logger.Info("Environment: %s", cfg.Env)
	logger.Debug("Configuration:\n%s", cfg.String())

	// Initialize services
	logger.Info("Initializing services...")

	configService, err := services.NewConfigService(cfg.MicroservicesConfigPath, cfg.APIBaseURL)
	if err != nil {
		logger.Fatal("Failed to initialize config service: %v", err)
	}

	// Validate configuration
	if err := configService.ValidateConfig(); err != nil {
		logger.Fatal("Invalid configuration: %v", err)
	}

	fetcherService := services.NewFetcherService(
		configService.GetFetchOptions().Timeout,
		logger,
	)

	aggregatorService := services.NewAggregatorService(logger)

	cacheService := services.NewCacheService(cfg.CacheDuration, logger)

	logger.Info("Services initialized successfully")

	// Initialize handlers
	healthHandler := handlers.NewHealthHandler(version)
	authHandler := handlers.NewAuthHandler(cfg.JWTSecret, logger)
	openapiHandler := handlers.NewOpenAPIHandler(
		configService,
		fetcherService,
		aggregatorService,
		cacheService,
		logger,
	)

	// Setup Gin router
	if cfg.IsProduction() {
		gin.SetMode(gin.ReleaseMode)
	}

	router := gin.New()

	// Apply middleware
	router.Use(middleware.Recovery(logger))
	router.Use(middleware.Logger(logger))
	router.Use(middleware.CORS(cfg.CORSOrigins))

	// Register routes
	api := router.Group("/api")
	{
		// Health check (no auth required)
		api.GET("/health", healthHandler.HandleHealth)

		// Auth routes (no auth required)
		auth := api.Group("/auth")
		{
			auth.POST("/login", authHandler.HandleLogin)
			auth.POST("/validate", authHandler.HandleValidate)
		}

		// OpenAPI routes (no auth required for now, can add later)
		openapi := api.Group("/openapi")
		{
			openapi.GET("/specs", openapiHandler.HandleGetSpecs)
			openapi.GET("/services", openapiHandler.HandleGetServices)
			openapi.DELETE("/cache", openapiHandler.HandleClearCache)
			openapi.GET("/cache/stats", openapiHandler.HandleGetCacheStats)
		}

		// Protected routes example (uncomment to require auth)
		// protected := api.Group("")
		// protected.Use(middleware.Auth(cfg.JWTSecret))
		// {
		//     protected.GET("/protected", func(c *gin.Context) {
		//         username := c.GetString("username")
		//         c.JSON(200, gin.H{"message": "Hello " + username})
		//     })
		// }
	}

	// Start server
	addr := ":" + cfg.Port
	logger.Info("Server starting on %s", addr)
	logger.Info("API endpoints:")
	logger.Info("  GET  /api/health")
	logger.Info("  POST /api/auth/login")
	logger.Info("  POST /api/auth/validate")
	logger.Info("  GET  /api/openapi/specs")
	logger.Info("  GET  /api/openapi/services")
	logger.Info("  DELETE /api/openapi/cache")
	logger.Info("  GET  /api/openapi/cache/stats")

	if err := router.Run(addr); err != nil {
		logger.Fatal("Failed to start server: %v", err)
	}
}

func init() {
	// Ensure logs directory exists
	if err := os.MkdirAll("./logs", 0755); err != nil {
		fmt.Printf("Warning: Failed to create logs directory: %v\n", err)
	}
}
