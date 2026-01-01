import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

/**
 * Converts a string to a URL-friendly slug
 */
export function slugify(text: string): string {
	return text
		.toString()
		.toLowerCase()
		.trim()
		.replace(/\s+/g, "-") // Replace spaces with -
		.replace(/[^\w\-]+/g, "") // Remove all non-word chars
		.replace(/\-\-+/g, "-") // Replace multiple - with single -
		.replace(/^-+/, "") // Trim - from start of text
		.replace(/-+$/, ""); // Trim - from end of text
}

/**
 * Generates a unique ID from name and optional parent ID
 */
export function generateId(name: string, parentId?: string): string {
	const slug = slugify(name);
	return parentId ? `${parentId}/${slug}` : slug;
}

/**
 * Extracts path variables from a URL path
 * Example: /users/:id/posts/:postId => ['id', 'postId']
 */
export function extractPathVariables(path: string): string[] {
	const matches = path.match(/:(\w+)/g);
	if (!matches) return [];
	return matches.map((match) => match.substring(1));
}

/**
 * Replaces Postman variables {{variable}} with placeholder values
 */
export function replaceVariables(
	text: string,
	variables?: Record<string, string>,
): string {
	if (!variables) return text;

	return text.replace(/\{\{(\w+)\}\}/g, (match, varName) => {
		return variables[varName] || match;
	});
}

/**
 * Masks the base URL in a full URL, replacing it with "baseUrl" text
 * Example: "https://api.example.com/api/v1/users" => "baseUrl/api/v1/users"
 */
export function maskBaseUrl(url: string): string {
	try {
		const urlObj = new URL(url);
		const baseUrl = `${urlObj.protocol}//${urlObj.host}`;
		return url.replace(baseUrl, "baseUrl");
	} catch (e) {
		// If URL parsing fails, try to extract base URL manually
		const match = url.match(/^(https?:\/\/[^\/]+)/);
		if (match) {
			return url.replace(match[1], "baseUrl");
		}
		return url;
	}
}
