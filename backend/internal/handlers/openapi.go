// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya


package handlers

import (
	"context"
	"net/http"
	"strconv"
	"time"

	"api-baucha/internal/models"
	"api-baucha/internal/services"
	"api-baucha/internal/utils"

	"github.com/gin-gonic/gin"
)

// OpenAPIHandler handles OpenAPI-related requests
type OpenAPIHandler struct {
	configService     *services.ConfigService
	fetcherService    *services.FetcherService
	aggregatorService *services.AggregatorService
	cacheService      *services.CacheService
	logger            *utils.Logger
}

// NewOpenAPIHandler creates a new OpenAPI handler
func NewOpenAPIHandler(
	configService *services.ConfigService,
	fetcherService *services.FetcherService,
	aggregatorService *services.AggregatorService,
	cacheService *services.CacheService,
	logger *utils.Logger,
) *OpenAPIHandler {
	return &OpenAPIHandler{
		configService:     configService,
		fetcherService:    fetcherService,
		aggregatorService: aggregatorService,
		cacheService:      cacheService,
		logger:            logger,
	}
}

// HandleGetSpecs handles GET /api/openapi/specs?force=false
func (h *OpenAPIHandler) HandleGetSpecs(c *gin.Context) {
	// Check for force refresh parameter
	forceStr := c.DefaultQuery("force", "false")
	force, _ := strconv.ParseBool(forceStr)

	// Try to get from cache if not forcing refresh
	if !force {
		if cached := h.cacheService.Get(); cached != nil {
			h.logger.Info("Returning cached specs (age: %v)", h.cacheService.GetAge())
			c.JSON(http.StatusOK, models.APIResponse{
				Success: true,
				Message: "Specs retrieved from cache",
				Data:    cached,
			})
			return
		}
	}

	// Fetch fresh specs
	h.logger.Info("Fetching fresh OpenAPI specs (force=%v)", force)

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	// Get enabled services
	enabledServices := h.configService.GetEnabledServices()

	// Fetch specs from all services
	serviceSpecs, errors := h.fetcherService.FetchAllSpecs(ctx, enabledServices)

	// Log any errors but continue with successful specs
	if len(errors) > 0 {
		h.logger.Warn("Some services failed to fetch: %d errors", len(errors))
		for _, err := range errors {
			h.logger.Warn("Fetch error: %v", err)
		}
	}

	// If no specs were fetched successfully, return error
	if len(serviceSpecs) == 0 {
		c.JSON(http.StatusInternalServerError, models.APIResponse{
			Success: false,
			Error:   "Failed to fetch any OpenAPI specs",
		})
		return
	}

	// Aggregate specs
	aggregated := h.aggregatorService.AggregateSpecs(serviceSpecs)

	// Cache the aggregated specs
	h.cacheService.Set(aggregated)

	h.logger.Info("Successfully fetched and cached %d specs", len(serviceSpecs))

	c.JSON(http.StatusOK, models.APIResponse{
		Success: true,
		Message: "Specs fetched successfully",
		Data:    aggregated,
	})
}

// HandleGetServices handles GET /api/openapi/services
func (h *OpenAPIHandler) HandleGetServices(c *gin.Context) {
	services := h.configService.GetAllServices()

	c.JSON(http.StatusOK, models.APIResponse{
		Success: true,
		Message: "Services retrieved successfully",
		Data: map[string]interface{}{
			"services": services,
			"total":    len(services),
			"enabled":  len(h.configService.GetEnabledServices()),
		},
	})
}

// HandleClearCache handles DELETE /api/openapi/cache
func (h *OpenAPIHandler) HandleClearCache(c *gin.Context) {
	h.cacheService.Clear()

	c.JSON(http.StatusOK, models.APIResponse{
		Success: true,
		Message: "Cache cleared successfully",
	})
}

// HandleGetCacheStats handles GET /api/openapi/cache/stats
func (h *OpenAPIHandler) HandleGetCacheStats(c *gin.Context) {
	stats := h.cacheService.GetStats()

	c.JSON(http.StatusOK, models.APIResponse{
		Success: true,
		Message: "Cache stats retrieved",
		Data:    stats,
	})
}
