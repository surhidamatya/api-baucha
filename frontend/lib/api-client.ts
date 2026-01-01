/**
 * API Baucha - OpenAPI Documentation Platform
 * Original Author: Surhid Amatya
 * Source: https://github.com/surhidamatya/api-baucha
 * License: MIT (see LICENSE file in repository root)
 * 
 * Copyright (c) 2026 Surhid Amatya
 */


const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export interface LoginCredentials {
	username: string;
	password: string;
}

export interface LoginResponse {
	success: boolean;
	message: string;
	data?: {
		token: string;
		expiresAt: string;
		username: string;
	};
}

export interface APIResponse<T = unknown> {
	success: boolean;
	message: string;
	data?: T;
}

export interface ServiceInfo {
	name: string;
	description?: string;
	group?: string;
	enabled: boolean;
}

export interface CacheStats {
	isValid: boolean;
	lastFetch: string;
	expiresAt: string;
	cachedServices: number;
}

export async function login(
	credentials: LoginCredentials,
): Promise<LoginResponse> {
	const response = await fetch(`${API_URL}/api/auth/login`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(credentials),
	});

	if (!response.ok) {
		throw new Error(`Login failed: ${response.statusText}`);
	}

	return response.json();
}

export async function validateToken(token: string): Promise<APIResponse> {
	const response = await fetch(`${API_URL}/api/auth/validate`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`,
		},
	});

	if (!response.ok) {
		throw new Error(`Token validation failed: ${response.statusText}`);
	}

	return response.json();
}

export async function getOpenAPISpecs(force = false) {
	const response = await fetch(
		`${API_URL}/api/openapi/specs?force=${force}`,
	);

	if (!response.ok) {
		throw new Error(`Failed to fetch specs: ${response.statusText}`);
	}

	return response.json();
}

export async function getServices(): Promise<APIResponse<ServiceInfo[]>> {
	const response = await fetch(`${API_URL}/api/openapi/services`);

	if (!response.ok) {
		throw new Error(`Failed to fetch services: ${response.statusText}`);
	}

	return response.json();
}

export async function getCacheStats(): Promise<APIResponse<CacheStats>> {
	const response = await fetch(`${API_URL}/api/openapi/cache/stats`);

	if (!response.ok) {
		throw new Error(`Failed to fetch cache stats: ${response.statusText}`);
	}

	return response.json();
}

export async function clearCache(): Promise<APIResponse> {
	const response = await fetch(`${API_URL}/api/openapi/cache`, {
		method: "DELETE",
	});

	if (!response.ok) {
		throw new Error(`Failed to clear cache: ${response.statusText}`);
	}

	return response.json();
}
