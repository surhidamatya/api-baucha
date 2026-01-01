// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya


package services

import (
	"sync"
	"time"

	"api-baucha/internal/models"
	"api-baucha/internal/utils"
)

// CacheService handles caching of aggregated OpenAPI specs
type CacheService struct {
	cache         *models.CachedSpecs
	cacheDuration time.Duration
	mu            sync.RWMutex
	logger        *utils.Logger
}

// NewCacheService creates a new cache service
func NewCacheService(cacheDuration int, logger *utils.Logger) *CacheService {
	return &CacheService{
		cacheDuration: time.Duration(cacheDuration) * time.Second,
		logger:        logger,
	}
}

// Get retrieves cached specs if valid, returns nil if cache is invalid or expired
func (cs *CacheService) Get() *models.AggregatedSpecs {
	cs.mu.RLock()
	defer cs.mu.RUnlock()

	if cs.cache == nil {
		cs.logger.Debug("Cache miss: no cached data")
		return nil
	}

	if time.Now().After(cs.cache.ExpiresAt) {
		cs.logger.Debug("Cache expired: data is %v old", time.Since(cs.cache.Data.FetchedAt))
		return nil
	}

	age := time.Since(cs.cache.Data.FetchedAt)
	cs.logger.Debug("Cache hit: data is %v old", age)
	return cs.cache.Data
}

// Set stores aggregated specs in cache with expiration
func (cs *CacheService) Set(specs *models.AggregatedSpecs) {
	cs.mu.Lock()
	defer cs.mu.Unlock()

	cs.cache = &models.CachedSpecs{
		Data:      specs,
		ExpiresAt: time.Now().Add(cs.cacheDuration),
	}

	cs.logger.Info("Cached %d service specs (expires in %v)", len(specs.Services), cs.cacheDuration)
}

// Clear removes all cached data
func (cs *CacheService) Clear() {
	cs.mu.Lock()
	defer cs.mu.Unlock()

	cs.cache = nil
	cs.logger.Info("Cache cleared")
}

// IsValid checks if cache exists and is not expired
func (cs *CacheService) IsValid() bool {
	cs.mu.RLock()
	defer cs.mu.RUnlock()

	if cs.cache == nil {
		return false
	}

	return time.Now().Before(cs.cache.ExpiresAt)
}

// GetAge returns the age of cached data, or 0 if no cache
func (cs *CacheService) GetAge() time.Duration {
	cs.mu.RLock()
	defer cs.mu.RUnlock()

	if cs.cache == nil || cs.cache.Data == nil {
		return 0
	}

	return time.Since(cs.cache.Data.FetchedAt)
}

// GetExpiresIn returns time until cache expires, or 0 if no cache
func (cs *CacheService) GetExpiresIn() time.Duration {
	cs.mu.RLock()
	defer cs.mu.RUnlock()

	if cs.cache == nil {
		return 0
	}

	remaining := time.Until(cs.cache.ExpiresAt)
	if remaining < 0 {
		return 0
	}

	return remaining
}

// GetStats returns cache statistics
func (cs *CacheService) GetStats() map[string]interface{} {
	cs.mu.RLock()
	defer cs.mu.RUnlock()

	stats := map[string]interface{}{
		"valid":   cs.cache != nil && time.Now().Before(cs.cache.ExpiresAt),
		"exists":  cs.cache != nil,
		"age":     0,
		"expires": 0,
		"services": 0,
	}

	if cs.cache != nil {
		if cs.cache.Data != nil {
			stats["age"] = time.Since(cs.cache.Data.FetchedAt).Seconds()
			stats["services"] = len(cs.cache.Data.Services)
		}
		stats["expires"] = time.Until(cs.cache.ExpiresAt).Seconds()
	}

	return stats
}
