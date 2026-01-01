import type { ApiEndpoint } from "@/types/api";
import { maskBaseUrl } from "@/lib/utils";

/**
 * Generates TypeScript fetch code from API endpoint
 */
export function generateTypescript(endpoint: ApiEndpoint): string {
	const lines: string[] = [];
	const hasBody = endpoint.body && endpoint.body.content;

	// Add interface for request body if it's JSON
	if (hasBody && endpoint.body?.language === "json") {
		try {
			const bodyObj = JSON.parse(endpoint.body?.content || "{}");
			lines.push("// Request body type");
			lines.push("interface RequestBody {");
			for (const key of Object.keys(bodyObj)) {
				const value = bodyObj[key];
				const type =
					typeof value === "number"
						? "number"
						: typeof value === "boolean"
							? "boolean"
							: "string";
				lines.push(`  ${key}: ${type};`);
			}
			lines.push("}");
			lines.push("");
		} catch (e) {
			// If JSON parsing fails, skip interface generation
		}
	}

	// Build fetch options
	const options: string[] = [];
	options.push(`  method: '${endpoint.method}'`);

	// Add headers
	if (endpoint.headers.length > 0) {
		options.push("  headers: {");
		for (let index = 0; index < endpoint.headers.length; index++) {
			const header = endpoint.headers[index];
			const comma = index < endpoint.headers.length - 1 ? "," : "";
			options.push(`    '${header.key}': '${header.value}'${comma}`);
		}
		options.push("  }");
	}

	// Add body
	if (hasBody) {
		if (endpoint.body?.language === "json") {
			try {
				// Try to parse and format JSON
				const parsed = JSON.parse(endpoint.body?.content || "{}");
				const formatted = JSON.stringify(parsed, null, 2)
					.split("\n")
					.map((line, i) => (i === 0 ? line : `  ${line}`))
					.join("\n");
				options.push(`  body: JSON.stringify(${formatted})`);
			} catch (e) {
				// If parsing fails, use raw content
				options.push(`  body: JSON.stringify(${endpoint.body?.content || ""})`);
			}
		} else {
			options.push(`  body: '${endpoint.body?.content || ""}'`);
		}
	}

	// Build the complete fetch call
	lines.push(`async function ${generateFunctionName(endpoint.name)}() {`);
	lines.push("  try {");
	lines.push(
		`    const response = await fetch('${maskBaseUrl(endpoint.url)}', {`,
	);
	lines.push(options.join(",\n"));
	lines.push("    });");
	lines.push("");
	lines.push("    if (!response.ok) {");
	lines.push(
		"      throw new Error(`HTTP error! status: ${response.status}`);",
	);
	lines.push("    }");
	lines.push("");
	lines.push("    const data = await response.json();");
	lines.push("    console.log(data);");
	lines.push("    return data;");
	lines.push("  } catch (error) {");
	lines.push("    console.error('Error:', error);");
	lines.push("    throw error;");
	lines.push("  }");
	lines.push("}");

	return lines.join("\n");
}

/**
 * Converts endpoint name to camelCase function name
 */
function generateFunctionName(name: string): string {
	return name
		.replace(/[^\w\s]/g, "")
		.split(/\s+/)
		.map((word, index) => {
			word = word.toLowerCase();
			return index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1);
		})
		.join("");
}
