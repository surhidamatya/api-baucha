import type { ApiEndpoint } from "@/types/api";
import { maskBaseUrl } from "@/lib/utils";

/**
 * Generates Go native http code from API endpoint
 */
export function generateGo(endpoint: ApiEndpoint): string {
	const lines: string[] = [];
	const hasBody = endpoint.body && endpoint.body.content;
	const functionName = generateFunctionName(endpoint.name);

	lines.push("package main");
	lines.push("");
	lines.push("import (");
	lines.push('\t"bytes"');
	lines.push('\t"fmt"');
	lines.push('\t"io"');
	lines.push('\t"net/http"');
	if (hasBody && endpoint.body?.language === "json") {
		lines.push('\t"encoding/json"');
	}
	lines.push(")");
	lines.push("");

	// Add struct for JSON body if applicable
	if (hasBody && endpoint.body?.language === "json") {
		try {
			const bodyObj = JSON.parse(endpoint.body?.content || "{}");
			lines.push("type RequestBody struct {");
			for (const key of Object.keys(bodyObj)) {
				const fieldName = key.charAt(0).toUpperCase() + key.slice(1);
				const value = bodyObj[key];
				const goType =
					typeof value === "number"
						? Number.isInteger(value)
							? "int"
							: "float64"
						: typeof value === "boolean"
							? "bool"
							: "string";
				lines.push(`\t${fieldName} ${goType} \`json:"${key}"\``);
			}
			lines.push("}");
			lines.push("");
		} catch (e) {
			// Skip struct generation if JSON parsing fails
		}
	}

	lines.push(`func ${functionName}() error {`);

	// Create request body
	const maskedUrl = maskBaseUrl(endpoint.url);
	if (hasBody) {
		if (endpoint.body?.language === "json") {
			lines.push("\t// Create request body");
			lines.push(`\trequestBody := []byte(\`${endpoint.body?.content || ""}\`)`);
			lines.push(
				`\treq, err := http.NewRequest("${endpoint.method}", "${maskedUrl}", bytes.NewBuffer(requestBody))`,
			);
		} else {
			lines.push(`\tbody := []byte("${endpoint.body?.content || ""}")`);
			lines.push(
				`\treq, err := http.NewRequest("${endpoint.method}", "${maskedUrl}", bytes.NewBuffer(body))`,
			);
		}
	} else {
		lines.push(
			`\treq, err := http.NewRequest("${endpoint.method}", "${maskedUrl}", nil)`,
		);
	}

	lines.push("\tif err != nil {");
	lines.push('\t\treturn fmt.Errorf("error creating request: %w", err)');
	lines.push("\t}");
	lines.push("");

	// Add headers
	if (endpoint.headers.length > 0) {
		lines.push("\t// Set headers");
		for (const header of endpoint.headers) {
			lines.push(`\treq.Header.Set("${header.key}", "${header.value}")`);
		}
		lines.push("");
	}

	// Execute request
	lines.push("\t// Execute request");
	lines.push("\tclient := &http.Client{}");
	lines.push("\tresp, err := client.Do(req)");
	lines.push("\tif err != nil {");
	lines.push('\t\treturn fmt.Errorf("error executing request: %w", err)');
	lines.push("\t}");
	lines.push("\tdefer resp.Body.Close()");
	lines.push("");

	// Read response
	lines.push("\t// Read response");
	lines.push("\tbody, err := io.ReadAll(resp.Body)");
	lines.push("\tif err != nil {");
	lines.push('\t\treturn fmt.Errorf("error reading response: %w", err)');
	lines.push("\t}");
	lines.push("");
	lines.push('\tfmt.Printf("Status: %s\\n", resp.Status)');
	lines.push('\tfmt.Printf("Response: %s\\n", string(body))');
	lines.push("");
	lines.push("\treturn nil");
	lines.push("}");
	lines.push("");
	lines.push("func main() {");
	lines.push(`\tif err := ${functionName}(); err != nil {`);
	lines.push('\t\tfmt.Printf("Error: %v\\n", err)');
	lines.push("\t}");
	lines.push("}");

	return lines.join("\n");
}

/**
 * Converts endpoint name to camelCase function name for Go
 */
function generateFunctionName(name: string): string {
	const camelCase = name
		.replace(/[^\w\s]/g, "")
		.split(/\s+/)
		.map((word, index) => {
			word = word.toLowerCase();
			return index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1);
		})
		.join("");

	// Capitalize first letter for Go (exported function)
	return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
}
