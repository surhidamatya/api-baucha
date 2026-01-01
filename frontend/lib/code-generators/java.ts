import type { ApiEndpoint } from "@/types/api";
import { maskBaseUrl } from "@/lib/utils";

/**
 * Generates Java Spring WebClient code from API endpoint
 */
export function generateJava(endpoint: ApiEndpoint): string {
	const lines: string[] = [];
	const hasBody = endpoint.body && endpoint.body.content;
	const className = generateClassName(endpoint.name);

	lines.push(
		"import org.springframework.web.reactive.function.client.WebClient;",
	);
	lines.push("import reactor.core.publisher.Mono;");
	lines.push("");
	lines.push(`public class ${className} {`);
	lines.push("  private final WebClient webClient;");
	lines.push("");
	lines.push(`  public ${className}(WebClient.Builder webClientBuilder) {`);
	lines.push('    this.webClient = webClientBuilder.baseUrl("baseUrl").build();');
	lines.push("  }");
	lines.push("");
	lines.push("  public Mono<String> execute() {");

	// Build the request
	const method = endpoint.method.toLowerCase();
	const path = getPath(endpoint.url);

	lines.push(`    return webClient.${method}()`);
	lines.push(`      .uri("${path}")`);

	// Add headers
	if (endpoint.headers.length > 0) {
		for (const header of endpoint.headers) {
			lines.push(`      .header("${header.key}", "${header.value}")`);
		}
	}

	// Add body
	if (hasBody) {
		if (endpoint.body?.language === "json") {
			lines.push(`      .bodyValue("""${endpoint.body?.content || ""}""")`);
		} else {
			lines.push(`      .bodyValue("${endpoint.body?.content || ""}")`);
		}
	}

	lines.push("      .retrieve()");
	lines.push("      .bodyToMono(String.class)");
	lines.push(
		'      .doOnSuccess(response -> System.out.println("Response: " + response))',
	);
	lines.push(
		'      .doOnError(error -> System.err.println("Error: " + error.getMessage()));',
	);
	lines.push("  }");
	lines.push("");
	lines.push("  public static void main(String[] args) {");
	lines.push("    WebClient.Builder builder = WebClient.builder();");
	lines.push(`    ${className} client = new ${className}(builder);`);
	lines.push("    client.execute().subscribe();");
	lines.push("  }");
	lines.push("}");

	return lines.join("\n");
}

/**
 * Converts endpoint name to PascalCase class name
 */
function generateClassName(name: string): string {
	return (
		name
			.replace(/[^\w\s]/g, "")
			.split(/\s+/)
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
			.join("") + "Client"
	);
}

/**
 * Extracts path from full URL
 */
function getPath(url: string): string {
	try {
		const urlObj = new URL(url);
		return urlObj.pathname + urlObj.search;
	} catch (e) {
		return url;
	}
}
