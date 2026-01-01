// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya


package models

// MicroserviceConfig represents a single microservice configuration
type MicroserviceConfig struct {
	Name        string `json:"name"`
	Description string `json:"description,omitempty"`
	SwaggerURL  string `json:"swaggerUrl"`
	Enabled     bool   `json:"enabled"`
	Group       string `json:"group,omitempty"`
}

// FetchOptions represents fetching configuration options
type FetchOptions struct {
	Timeout       int  `json:"timeout"`       // in milliseconds
	Cache         bool `json:"cache"`
	CacheDuration int  `json:"cacheDuration"` // in milliseconds
}

// MicroservicesConfig represents the complete microservices configuration
type MicroservicesConfig struct {
	Services     []MicroserviceConfig `json:"services"`
	FetchOptions FetchOptions         `json:"fetchOptions"`
}
