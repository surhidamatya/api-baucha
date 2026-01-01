/**
 * API Baucha - OpenAPI Documentation Platform
 * Original Author: Surhid Amatya
 * Source: https://github.com/surhidamatya/api-baucha
 * License: MIT (see LICENSE file in repository root)
 * 
 * Copyright (c) 2026 Surhid Amatya
 */


import type {
	OpenAPISpec,
	OpenAPIPathItem,
	OpenAPIOperation,
	OpenAPIParameter,
} from "@/types/openapi";
import type {
	ParsedCollection,
	ApiGroup,
	ApiEndpoint,
	HttpMethod,
	Header,
	QueryParam,
	PathVariable,
	RequestBody,
	ResponseExample,
} from "@/types/api";

/**
 * Parse aggregated OpenAPI specs from backend into a ParsedCollection
 */
export function parseOpenAPISpecs(data: any): ParsedCollection {
	if (!data?.data?.services) {
		return {
			name: "API Documentation",
			description: "No services available",
			groups: [],
		};
	}

	const services = data.data.services as Array<{ name: string; spec: OpenAPISpec }>;
	const allGroups: (ApiGroup | ApiEndpoint)[] = [];

	// Parse each service
	for (const service of services) {
		const serviceGroup = parseService(service.name, service.spec);
		allGroups.push(serviceGroup);
	}

	return {
		name: "API Documentation",
		description: `${services.length} microservice${services.length !== 1 ? "s" : ""} available`,
		groups: allGroups,
	};
}

/**
 * Parse a single OpenAPI spec into a service group
 */
function parseService(serviceName: string, spec: OpenAPISpec): ApiGroup {
	const serviceId = slugify(serviceName);
	const tagGroups = new Map<string, ApiEndpoint[]>();
	const untaggedEndpoints: ApiEndpoint[] = [];

	// Parse all paths and organize by tags
	for (const [path, pathItem] of Object.entries(spec.paths || {})) {
		const endpoints = parsePathItem(path, pathItem, spec, serviceId);

		for (const endpoint of endpoints) {
			// Get the tag from OpenAPI operation (if available)
			const tag = getEndpointTag(path, endpoint.method, pathItem);

			if (tag) {
				if (!tagGroups.has(tag)) {
					tagGroups.set(tag, []);
				}
				tagGroups.get(tag)?.push(endpoint);
			} else {
				untaggedEndpoints.push(endpoint);
			}
		}
	}

	// Build child groups from tags
	const children: (ApiGroup | ApiEndpoint)[] = [];

	// Add tagged groups
	for (const [tagName, endpoints] of tagGroups.entries()) {
		const tagId = `${serviceId}-${slugify(tagName)}`;
		const tagDescription = spec.tags?.find(t => t.name === tagName)?.description;

		children.push({
			type: "group",
			id: tagId,
			name: tagName,
			description: tagDescription,
			children: endpoints.map(ep => ({ ...ep, parent: tagId, level: 2 })),
			parent: serviceId,
			level: 1,
			path: `/${serviceId}/${slugify(tagName)}`,
		});
	}

	// Add untagged endpoints directly
	children.push(
		...untaggedEndpoints.map(ep => ({ ...ep, parent: serviceId, level: 1 }))
	);

	return {
		type: "group",
		id: serviceId,
		name: serviceName,
		description: spec.info.description,
		children,
		level: 0,
		path: `/${serviceId}`,
	};
}

/**
 * Parse a single path item into endpoint(s)
 */
function parsePathItem(
	path: string,
	pathItem: OpenAPIPathItem,
	spec: OpenAPISpec,
	serviceId: string,
): ApiEndpoint[] {
	const endpoints: ApiEndpoint[] = [];
	const methods: Array<{ method: HttpMethod; operation: OpenAPIOperation }> = [];

	// Collect all HTTP methods
	if (pathItem.get) methods.push({ method: "GET", operation: pathItem.get });
	if (pathItem.post) methods.push({ method: "POST", operation: pathItem.post });
	if (pathItem.put) methods.push({ method: "PUT", operation: pathItem.put });
	if (pathItem.patch) methods.push({ method: "PATCH", operation: pathItem.patch });
	if (pathItem.delete) methods.push({ method: "DELETE", operation: pathItem.delete });
	if (pathItem.head) methods.push({ method: "HEAD", operation: pathItem.head });
	if (pathItem.options) methods.push({ method: "OPTIONS", operation: pathItem.options });

	// Create an endpoint for each method
	for (const { method, operation } of methods) {
		const endpointId = `${serviceId}-${method}-${slugify(path)}`;
		const endpointPath = `/${serviceId}${slugify(path)}-${method.toLowerCase()}`;

		endpoints.push({
			type: "endpoint",
			id: endpointId,
			name: operation.summary || `${method} ${path}`,
			description: operation.description,
			method,
			url: path,
			path: endpointPath,
			headers: parseHeaders(operation.parameters || [], pathItem.parameters),
			queryParams: parseQueryParams(operation.parameters || [], pathItem.parameters),
			pathVariables: parsePathVariables(operation.parameters || [], pathItem.parameters),
			body: parseRequestBody(operation.requestBody, spec),
			responses: parseResponses(operation.responses, spec),
			level: 1, // Will be adjusted by parent
		});
	}

	return endpoints;
}

/**
 * Get the primary tag for an endpoint
 */
function getEndpointTag(path: string, method: HttpMethod, pathItem: OpenAPIPathItem): string | null {
	const operation = pathItem[method.toLowerCase() as keyof OpenAPIPathItem] as OpenAPIOperation | undefined;
	return operation?.tags?.[0] || null;
}

/**
 * Parse headers from parameters
 */
function parseHeaders(
	operationParams: OpenAPIParameter[],
	pathParams?: OpenAPIParameter[]
): Header[] {
	const allParams = [...(pathParams || []), ...operationParams];
	return allParams
		.filter(p => p.in === "header")
		.map(p => ({
			key: p.name,
			value: p.example?.toString() || "",
			description: p.description,
			required: p.required || false,
		}));
}

/**
 * Parse query parameters
 */
function parseQueryParams(
	operationParams: OpenAPIParameter[],
	pathParams?: OpenAPIParameter[]
): QueryParam[] {
	const allParams = [...(pathParams || []), ...operationParams];
	return allParams
		.filter(p => p.in === "query")
		.map(p => ({
			key: p.name,
			value: p.example?.toString() || "",
			description: p.description,
			required: p.required || false,
		}));
}

/**
 * Parse path variables
 */
function parsePathVariables(
	operationParams: OpenAPIParameter[],
	pathParams?: OpenAPIParameter[]
): PathVariable[] {
	const allParams = [...(pathParams || []), ...operationParams];
	return allParams
		.filter(p => p.in === "path")
		.map(p => ({
			key: p.name,
			value: p.example?.toString() || "",
			description: p.description,
		}));
}

/**
 * Parse request body
 */
function parseRequestBody(requestBody: any, spec?: OpenAPISpec): RequestBody | undefined {
	if (!requestBody?.content) return undefined;

	const contentType = Object.keys(requestBody.content)[0];
	const mediaType = requestBody.content[contentType];

	let content = "";
	if (mediaType?.example) {
		content = typeof mediaType.example === "string"
			? mediaType.example
			: JSON.stringify(mediaType.example, null, 2);
	} else if (mediaType?.schema?.example) {
		content = typeof mediaType.schema.example === "string"
			? mediaType.schema.example
			: JSON.stringify(mediaType.schema.example, null, 2);
	} else if (mediaType?.schema) {
		// Resolve schema reference if available
		if (mediaType.schema.$ref && spec) {
			const resolvedSchema = resolveSchemaRef(mediaType.schema.$ref, spec);
			if (resolvedSchema) {
				content = formatSchemaAsExample(resolvedSchema, spec);
			} else {
				const schemaName = mediaType.schema.$ref.split('/').pop();
				content = `Schema: ${schemaName}\n\nRefer to the schema definition for details.`;
			}
		} else {
			content = JSON.stringify(mediaType.schema, null, 2);
		}
	}

	return {
		type: "raw",
		content,
		language: contentType.includes("json") ? "json" : "text",
	};
}

/**
 * Parse responses
 */
function parseResponses(responses: any, spec?: OpenAPISpec): ResponseExample[] {
	if (!responses) return [];

	const examples: ResponseExample[] = [];

	for (const [statusCode, response] of Object.entries(responses)) {
		const resp = response as any;
		const contentType = resp.content ? Object.keys(resp.content)[0] : undefined;
		const mediaType = contentType ? resp.content[contentType] : undefined;

		let body = "";
		if (mediaType?.example) {
			body = typeof mediaType.example === "string"
				? mediaType.example
				: JSON.stringify(mediaType.example, null, 2);
		} else if (mediaType?.schema?.example) {
			body = typeof mediaType.schema.example === "string"
				? mediaType.schema.example
				: JSON.stringify(mediaType.schema.example, null, 2);
		} else if (mediaType?.schema) {
			// Resolve schema reference if available
			if (mediaType.schema.$ref && spec) {
				const resolvedSchema = resolveSchemaRef(mediaType.schema.$ref, spec);
				if (resolvedSchema) {
					body = formatSchemaAsExample(resolvedSchema, spec);
				} else {
					const schemaName = mediaType.schema.$ref.split('/').pop();
					body = `Schema: ${schemaName}\n\nRefer to the components/schemas section for the complete schema definition.`;
				}
			} else if (mediaType.schema.oneOf && spec) {
				// Handle oneOf schemas - show all possible schemas
				const formattedOptions = mediaType.schema.oneOf.map((s: any, idx: number) => {
					if (s.$ref) {
						const resolvedSchema = resolveSchemaRef(s.$ref, spec);
						if (resolvedSchema) {
							return `// Option ${idx + 1}: ${s.$ref.split('/').pop()}\n${formatSchemaAsExample(resolvedSchema, spec)}`;
						}
						return `// Option ${idx + 1}: ${s.$ref.split('/').pop()}`;
					}
					return `// Option ${idx + 1}\n${formatSchemaAsExample(s, spec)}`;
				}).join("\n\n// OR\n\n");
				body = formattedOptions;
			} else {
				body = JSON.stringify(mediaType.schema, null, 2);
			}
		}

		examples.push({
			name: `${statusCode} Response`,
			status: Number.parseInt(statusCode) || 200,
			statusText: resp.description || "",
			headers: [],
			body,
			language: contentType?.includes("json") ? "json" : "text",
		});
	}

	return examples;
}

/**
 * Resolve a schema $ref to the actual schema definition
 */
function resolveSchemaRef(ref: string, spec: OpenAPISpec): any {
	if (!ref.startsWith("#/components/schemas/")) return null;

	const schemaName = ref.split("/").pop();
	if (!schemaName || !spec.components?.schemas) return null;

	return spec.components.schemas[schemaName];
}

/**
 * Format a schema definition as a readable example with proper types
 */
function formatSchemaAsExample(schema: any, spec: OpenAPISpec, depth = 0, visited = new Set<string>()): string {
	if (depth > 5) return "{ /* max depth reached */ }";

	// Handle schema reference
	if (schema.$ref) {
		const schemaName = schema.$ref.split("/").pop() || "";

		// Prevent circular references
		if (visited.has(schemaName)) {
			return `{ /* circular reference: ${schemaName} */ }`;
		}

		visited.add(schemaName);
		const resolvedSchema = resolveSchemaRef(schema.$ref, spec);
		if (resolvedSchema) {
			return formatSchemaAsExample(resolvedSchema, spec, depth, visited);
		}
		return `{ /* ref: ${schemaName} */ }`;
	}

	// Handle different schema types
	if (schema.type === "object" && schema.properties) {
		const indent = "  ".repeat(depth);
		const nextIndent = "  ".repeat(depth + 1);
		const lines: string[] = ["{"];

		for (const [propName, propSchema] of Object.entries(schema.properties)) {
			const prop = propSchema as any;
			const required = schema.required?.includes(propName) ? "" : "?";
			const propValue = formatSchemaAsExample(prop, spec, depth + 1, new Set(visited));

			// Add description as comment if available
			if (prop.description) {
				lines.push(`${nextIndent}// ${prop.description}`);
			}

			lines.push(`${nextIndent}"${propName}"${required}: ${propValue},`);
		}

		lines.push(`${indent}}`);
		return lines.join("\n");
	}

	if (schema.type === "array" && schema.items) {
		const itemExample = formatSchemaAsExample(schema.items, spec, depth, new Set(visited));
		return `[\n${"  ".repeat(depth + 1)}${itemExample}\n${"  ".repeat(depth)}]`;
	}

	if (schema.enum) {
		return `"${schema.enum[0]}" // enum: ${schema.enum.join(" | ")}`;
	}

	if (schema.oneOf) {
		const options = schema.oneOf.map((s: any) => {
			if (s.$ref) {
				return s.$ref.split("/").pop();
			}
			return formatSchemaAsExample(s, spec, depth, new Set(visited));
		}).join(" | ");
		return `/* one of: ${options} */`;
	}

	if (schema.allOf) {
		// Merge all schemas in allOf
		const merged: any = { type: "object", properties: {} };
		for (const subSchema of schema.allOf) {
			const resolved = subSchema.$ref ? resolveSchemaRef(subSchema.$ref, spec) : subSchema;
			if (resolved?.properties) {
				merged.properties = { ...merged.properties, ...resolved.properties };
			}
		}
		return formatSchemaAsExample(merged, spec, depth, visited);
	}

	// Return type-appropriate example values
	switch (schema.type) {
		case "string":
			if (schema.format === "date-time") return '"2024-01-01T00:00:00Z"';
			if (schema.format === "email") return '"user@example.com"';
			if (schema.format === "uuid") return '"123e4567-e89b-12d3-a456-426614174000"';
			return '"string"';
		case "integer":
		case "number":
			return "0";
		case "boolean":
			return "false";
		default:
			return "null";
	}
}

/**
 * Create URL-safe slug from string
 */
function slugify(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}
