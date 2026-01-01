// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya


package services

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"sync"
	"time"

	"api-baucha/internal/models"
	"api-baucha/internal/utils"
)

// FetcherService handles fetching OpenAPI specs from microservices
type FetcherService struct {
	httpClient *http.Client
	logger     *utils.Logger
	timeout    time.Duration
}

// NewFetcherService creates a new fetcher service
func NewFetcherService(timeout int, logger *utils.Logger) *FetcherService {
	return &FetcherService{
		httpClient: &http.Client{
			Timeout: time.Duration(timeout) * time.Millisecond,
		},
		logger:  logger,
		timeout: time.Duration(timeout) * time.Millisecond,
	}
}

// FetchSpec fetches a single OpenAPI spec from a URL
func (fs *FetcherService) FetchSpec(ctx context.Context, url string) (models.OpenAPISpec, error) {
	fs.logger.Debug("Fetching OpenAPI spec from: %s", url)

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}

	req.Header.Set("Accept", "application/json")

	resp, err := fs.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch spec: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("unexpected status code: %d %s", resp.StatusCode, resp.Status)
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read response body: %w", err)
	}

	var spec models.OpenAPISpec
	if err := json.Unmarshal(body, &spec); err != nil {
		return nil, fmt.Errorf("failed to parse OpenAPI spec: %w", err)
	}

	fs.logger.Debug("Successfully fetched spec from: %s", url)
	return spec, nil
}

// fetchResult represents the result of fetching a single service spec
type fetchResult struct {
	Service models.MicroserviceConfig
	Spec    models.OpenAPISpec
	Error   error
}

// FetchAllSpecs fetches OpenAPI specs from multiple services concurrently
func (fs *FetcherService) FetchAllSpecs(ctx context.Context, services []models.MicroserviceConfig) ([]models.ServiceSpec, []error) {
	fs.logger.Info("Fetching OpenAPI specs from %d services...", len(services))

	results := make(chan fetchResult, len(services))
	var wg sync.WaitGroup

	// Fetch specs concurrently using goroutines
	for _, service := range services {
		wg.Add(1)
		go func(svc models.MicroserviceConfig) {
			defer wg.Done()

			spec, err := fs.FetchSpec(ctx, svc.SwaggerURL)
			results <- fetchResult{
				Service: svc,
				Spec:    spec,
				Error:   err,
			}
		}(service)
	}

	// Close results channel when all goroutines are done
	go func() {
		wg.Wait()
		close(results)
	}()

	// Collect results
	var serviceSpecs []models.ServiceSpec
	var errors []error

	for result := range results {
		if result.Error != nil {
			fs.logger.Warn("Failed to fetch spec from %s: %v", result.Service.Name, result.Error)
			errors = append(errors, fmt.Errorf("%s: %w", result.Service.Name, result.Error))
			continue
		}

		serviceSpecs = append(serviceSpecs, models.ServiceSpec{
			Name: result.Service.Name,
			Spec: result.Spec,
		})

		fs.logger.Info("Successfully fetched spec from: %s", result.Service.Name)
	}

	fs.logger.Info("Fetching complete: %d successful, %d failed", len(serviceSpecs), len(errors))
	return serviceSpecs, errors
}

// TestURL tests if a URL is accessible (HEAD request)
func (fs *FetcherService) TestURL(ctx context.Context, url string) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodHead, url, nil)
	if err != nil {
		return fmt.Errorf("failed to create request: %w", err)
	}

	req.Header.Set("Accept", "application/json")

	resp, err := fs.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("failed to connect: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("status code: %d", resp.StatusCode)
	}

	return nil
}
