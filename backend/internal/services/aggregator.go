// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya


package services

import (
	"time"

	"api-baucha/internal/models"
	"api-baucha/internal/utils"
)

// AggregatorService handles aggregating multiple OpenAPI specs
type AggregatorService struct {
	logger *utils.Logger
}

// NewAggregatorService creates a new aggregator service
func NewAggregatorService(logger *utils.Logger) *AggregatorService {
	return &AggregatorService{
		logger: logger,
	}
}

// AggregateSpecs combines multiple service specs into a single aggregated structure
func (as *AggregatorService) AggregateSpecs(serviceSpecs []models.ServiceSpec) *models.AggregatedSpecs {
	as.logger.Info("Aggregating %d service specs...", len(serviceSpecs))

	aggregated := &models.AggregatedSpecs{
		Services:  serviceSpecs,
		FetchedAt: time.Now(),
	}

	as.logger.Info("Aggregation complete: %d services aggregated", len(serviceSpecs))
	return aggregated
}

// GetServiceCount returns the number of services in aggregated specs
func (as *AggregatorService) GetServiceCount(aggregated *models.AggregatedSpecs) int {
	if aggregated == nil {
		return 0
	}
	return len(aggregated.Services)
}

// GetTotalEndpoints counts total endpoints across all services
func (as *AggregatorService) GetTotalEndpoints(aggregated *models.AggregatedSpecs) int {
	if aggregated == nil {
		return 0
	}

	total := 0
	for _, service := range aggregated.Services {
		if paths, ok := service.Spec["paths"].(map[string]interface{}); ok {
			total += len(paths)
		}
	}

	return total
}

// GetServiceByName returns a specific service from aggregated specs
func (as *AggregatorService) GetServiceByName(aggregated *models.AggregatedSpecs, name string) *models.ServiceSpec {
	if aggregated == nil {
		return nil
	}

	for i := range aggregated.Services {
		if aggregated.Services[i].Name == name {
			return &aggregated.Services[i]
		}
	}

	return nil
}

// GetServiceNames returns a list of all service names
func (as *AggregatorService) GetServiceNames(aggregated *models.AggregatedSpecs) []string {
	if aggregated == nil {
		return []string{}
	}

	names := make([]string, len(aggregated.Services))
	for i, service := range aggregated.Services {
		names[i] = service.Name
	}

	return names
}
