// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya


package config

import (
	"encoding/json"
	"fmt"
	"os"
	"strconv"
	"strings"
)

// Config holds all application configuration
type Config struct {
	Port                     string
	Env                      string
	APIBaseURL               string
	CacheDuration            int
	LogLevel                 string
	JWTSecret                string
	CORSOrigins              []string
	MicroservicesConfigPath  string
}

// Load loads configuration from environment variables
func Load() (*Config, error) {
	config := &Config{
		Port:                    getEnv("PORT", "8080"),
		Env:                     getEnv("ENV", "development"),
		APIBaseURL:              getEnv("API_BASE_URL", ""),
		CacheDuration:           getEnvAsInt("CACHE_DURATION", 3600),
		LogLevel:                getEnv("LOG_LEVEL", "info"),
		JWTSecret:               getEnv("JWT_SECRET", "change-this-secret"),
		CORSOrigins:             getEnvAsSlice("CORS_ORIGINS", []string{"http://localhost:3000"}),
		MicroservicesConfigPath: getEnv("MICROSERVICES_CONFIG_PATH", "./configs/microservices.json"),
	}

	// Validate required fields
	if config.APIBaseURL == "" {
		return nil, fmt.Errorf("API_BASE_URL is required")
	}

	return config, nil
}

// getEnv gets an environment variable or returns a default value
func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

// getEnvAsInt gets an environment variable as an integer or returns a default value
func getEnvAsInt(key string, defaultValue int) int {
	valueStr := getEnv(key, "")
	if value, err := strconv.Atoi(valueStr); err == nil {
		return value
	}
	return defaultValue
}

// getEnvAsSlice gets an environment variable as a slice (comma-separated) or returns a default value
func getEnvAsSlice(key string, defaultValue []string) []string {
	valueStr := getEnv(key, "")
	if valueStr == "" {
		return defaultValue
	}
	return strings.Split(valueStr, ",")
}

// IsDevelopment returns true if running in development mode
func (c *Config) IsDevelopment() bool {
	return c.Env == "development"
}

// IsProduction returns true if running in production mode
func (c *Config) IsProduction() bool {
	return c.Env == "production"
}

// String returns a string representation of the config (with secrets masked)
func (c *Config) String() string {
	config := map[string]interface{}{
		"port":                     c.Port,
		"env":                      c.Env,
		"apiBaseURL":               c.APIBaseURL,
		"cacheDuration":            c.CacheDuration,
		"logLevel":                 c.LogLevel,
		"jwtSecret":                "***MASKED***",
		"corsOrigins":              c.CORSOrigins,
		"microservicesConfigPath":  c.MicroservicesConfigPath,
	}

	jsonData, _ := json.MarshalIndent(config, "", "  ")
	return string(jsonData)
}
