import type { ApiEndpoint } from "@/types/api";
import { maskBaseUrl } from "@/lib/utils";

/**
 * Generates cURL command from API endpoint
 */
export function generateCurl(endpoint: ApiEndpoint): string {
	const lines: string[] = [];

	// Start with curl command and method
	lines.push(`curl -X ${endpoint.method} '${maskBaseUrl(endpoint.url)}' \\`);

	// Add headers
	if (endpoint.headers.length > 0) {
		for (const header of endpoint.headers) {
			lines.push(`  -H '${header.key}: ${header.value}' \\`);
		}
	}

	// Add body if present
	if (endpoint.body && endpoint.body.content) {
		const content = endpoint.body.content;

		if (endpoint.body.type === "raw") {
			// Escape single quotes in JSON
			const escapedContent = content.replace(/'/g, "'\\''");
			lines.push(`  -d '${escapedContent}'`);
		} else if (endpoint.body.type === "urlencoded") {
			lines.push(`  --data-urlencode '${content}'`);
		} else if (endpoint.body.type === "formdata" && endpoint.body.fields) {
			for (const field of endpoint.body.fields) {
				if (field.type === "file") {
					lines.push(`  -F '${field.key}=@${field.value}' \\`);
				} else {
					lines.push(`  -F '${field.key}=${field.value}' \\`);
				}
			}
			// Remove trailing backslash from last line
			if (lines[lines.length - 1].endsWith(" \\")) {
				lines[lines.length - 1] = lines[lines.length - 1].slice(0, -2);
			}
		}
	} else {
		// Remove trailing backslash from last line if no body
		if (lines[lines.length - 1].endsWith(" \\")) {
			lines[lines.length - 1] = lines[lines.length - 1].slice(0, -2);
		}
	}

	return lines.join("\n");
}
