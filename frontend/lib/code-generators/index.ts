import type { ApiEndpoint, CodeSnippet, CodeLanguage } from "@/types/api";
import { generateCurl } from "./curl";
import { generateTypescript } from "./typescript";
import { generateJava } from "./java";
import { generateGo } from "./go";

/**
 * Generates code snippets for all supported languages
 */
export function generateAllSnippets(endpoint: ApiEndpoint): CodeSnippet[] {
	return [
		{
			language: "curl",
			label: "cURL",
			code: generateCurl(endpoint),
		},
		{
			language: "typescript",
			label: "TypeScript",
			code: generateTypescript(endpoint),
		},
		{
			language: "java",
			label: "Java",
			code: generateJava(endpoint),
		},
		{
			language: "go",
			label: "Go",
			code: generateGo(endpoint),
		},
	];
}

/**
 * Generates a single code snippet for specified language
 */
export function generateSnippet(
	endpoint: ApiEndpoint,
	language: CodeLanguage,
): string {
	switch (language) {
		case "curl":
			return generateCurl(endpoint);
		case "typescript":
			return generateTypescript(endpoint);
		case "java":
			return generateJava(endpoint);
		case "go":
			return generateGo(endpoint);
		default:
			return generateCurl(endpoint);
	}
}

export { generateCurl, generateTypescript, generateJava, generateGo };
