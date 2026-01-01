/**
 * API Baucha - OpenAPI Documentation Platform
 * Original Author: Surhid Amatya
 * Source: https://github.com/surhidamatya/api-baucha
 * License: MIT (see LICENSE file in repository root)
 * 
 * Copyright (c) 2026 Surhid Amatya
 */


import { login as apiLogin } from "./api-client";

const AUTH_TOKEN_KEY = "api-baucha-auth-token";

/**
 * Gets auth token from localStorage (client-side)
 */
export function getAuthToken(): string | null {
	if (typeof window === "undefined") return null;
	return localStorage.getItem(AUTH_TOKEN_KEY);
}

/**
 * Sets auth token in localStorage (client-side)
 */
export function setAuthToken(token: string): void {
	if (typeof window === "undefined") return;
	localStorage.setItem(AUTH_TOKEN_KEY, token);
}

/**
 * Removes auth token (client-side)
 */
export function removeAuthToken(): void {
	if (typeof window === "undefined") return;
	localStorage.removeItem(AUTH_TOKEN_KEY);
}

/**
 * Checks if user is authenticated (client-side)
 */
export function isAuthenticated(): boolean {
	const token = getAuthToken();
	return Boolean(token && token.length > 0);
}

/**
 * Login with username and password via Go backend
 */
export async function login(
	username: string,
	password: string,
): Promise<{ success: boolean; error?: string }> {
	try {
		const response = await apiLogin({ username, password });

		if (response.success && response.data?.token) {
			setAuthToken(response.data.token);
			return { success: true };
		}

		return { success: false, error: response.message || "Login failed" };
	} catch (error) {
		return {
			success: false,
			error: error instanceof Error ? error.message : "Login failed",
		};
	}
}
