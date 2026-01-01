// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya


package services

import (
	"encoding/json"
	"fmt"
	"os"
	"strings"

	"api-baucha/internal/models"
)

// ConfigService handles loading and managing microservices configuration
type ConfigService struct {
	config       *models.MicroservicesConfig
	apiBaseURL   string
}

// NewConfigService creates a new configuration service
func NewConfigService(configPath string, apiBaseURL string) (*ConfigService, error) {
	config, err := loadMicroservicesConfig(configPath)
	if err != nil {
		return nil, fmt.Errorf("failed to load microservices config: %w", err)
	}

	service := &ConfigService{
		config:     config,
		apiBaseURL: apiBaseURL,
	}

	// Apply environment variable substitution
	service.substituteEnvVars()

	return service, nil
}

// loadMicroservicesConfig loads the microservices configuration from JSON file
func loadMicroservicesConfig(path string) (*models.MicroservicesConfig, error) {
	file, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("failed to read config file: %w", err)
	}

	var config models.MicroservicesConfig
	if err := json.Unmarshal(file, &config); err != nil {
		return nil, fmt.Errorf("failed to parse config JSON: %w", err)
	}

	return &config, nil
}

// substituteEnvVars replaces environment variable placeholders in URLs
func (cs *ConfigService) substituteEnvVars() {
	for i := range cs.config.Services {
		cs.config.Services[i].SwaggerURL = cs.replaceEnvVars(cs.config.Services[i].SwaggerURL)
	}
}

// replaceEnvVars replaces ${VAR_NAME} with environment variable values
func (cs *ConfigService) replaceEnvVars(url string) string {
	// Replace ${API_BASE_URL} with actual value
	result := strings.ReplaceAll(url, "${API_BASE_URL}", cs.apiBaseURL)

	// Can extend to support other environment variables
	// Example: ${OTHER_VAR} pattern matching

	return result
}

// GetEnabledServices returns only enabled microservices
func (cs *ConfigService) GetEnabledServices() []models.MicroserviceConfig {
	var enabled []models.MicroserviceConfig
	for _, service := range cs.config.Services {
		if service.Enabled {
			enabled = append(enabled, service)
		}
	}
	return enabled
}

// GetAllServices returns all microservices (enabled and disabled)
func (cs *ConfigService) GetAllServices() []models.MicroserviceConfig {
	return cs.config.Services
}

// GetFetchOptions returns the fetch options from configuration
func (cs *ConfigService) GetFetchOptions() models.FetchOptions {
	return cs.config.FetchOptions
}

// GetServiceByName returns a specific service by name
func (cs *ConfigService) GetServiceByName(name string) (*models.MicroserviceConfig, error) {
	for _, service := range cs.config.Services {
		if service.Name == name {
			return &service, nil
		}
	}
	return nil, fmt.Errorf("service not found: %s", name)
}

// ValidateConfig validates the configuration
func (cs *ConfigService) ValidateConfig() error {
	if len(cs.config.Services) == 0 {
		return fmt.Errorf("no services configured")
	}

	enabledCount := 0
	for _, service := range cs.config.Services {
		if service.Name == "" {
			return fmt.Errorf("service with empty name found")
		}
		if service.SwaggerURL == "" {
			return fmt.Errorf("service %s has empty swaggerUrl", service.Name)
		}
		if service.Enabled {
			enabledCount++
		}
	}

	if enabledCount == 0 {
		return fmt.Errorf("no enabled services found")
	}

	return nil
}
