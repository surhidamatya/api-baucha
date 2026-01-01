// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya


package models

import "time"

// OpenAPISpec represents a simplified OpenAPI 3.0 specification
// Using interface{} for flexibility as specs can vary greatly
type OpenAPISpec map[string]interface{}

// ServiceSpec represents a fetched OpenAPI spec with its metadata
type ServiceSpec struct {
	Name string        `json:"name"`
	Spec OpenAPISpec   `json:"spec"`
}

// AggregatedSpecs represents aggregated OpenAPI specs from multiple services
type AggregatedSpecs struct {
	Services  []ServiceSpec `json:"services"`
	FetchedAt time.Time     `json:"fetchedAt"`
}

// CachedSpecs represents cached aggregated specs with expiration
type CachedSpecs struct {
	Data      *AggregatedSpecs
	ExpiresAt time.Time
}
