// OpenAPI 3.0 Type Definitions
export interface OpenAPISpec {
	openapi: string;
	info: OpenAPIInfo;
	servers?: OpenAPIServer[];
	paths: OpenAPIPaths;
	components?: OpenAPIComponents;
	tags?: OpenAPITag[];
}

export interface OpenAPIInfo {
	title: string;
	version: string;
	description?: string;
	contact?: {
		name?: string;
		email?: string;
		url?: string;
	};
}

export interface OpenAPIServer {
	url: string;
	description?: string;
}

export interface OpenAPIPaths {
	[path: string]: OpenAPIPathItem;
}

export interface OpenAPIPathItem {
	get?: OpenAPIOperation;
	post?: OpenAPIOperation;
	put?: OpenAPIOperation;
	patch?: OpenAPIOperation;
	delete?: OpenAPIOperation;
	options?: OpenAPIOperation;
	head?: OpenAPIOperation;
	parameters?: OpenAPIParameter[];
	summary?: string;
	description?: string;
}

export interface OpenAPIOperation {
	tags?: string[];
	summary?: string;
	description?: string;
	operationId?: string;
	parameters?: OpenAPIParameter[];
	requestBody?: OpenAPIRequestBody;
	responses: OpenAPIResponses;
	security?: Array<{ [key: string]: string[] }>;
	deprecated?: boolean;
}

export interface OpenAPIParameter {
	name: string;
	in: "query" | "header" | "path" | "cookie";
	description?: string;
	required?: boolean;
	deprecated?: boolean;
	schema?: OpenAPISchema;
	example?: any;
}

export interface OpenAPIRequestBody {
	description?: string;
	content: {
		[mediaType: string]: {
			schema?: OpenAPISchema;
			example?: any;
			examples?: { [key: string]: any };
		};
	};
	required?: boolean;
}

export interface OpenAPIResponses {
	[statusCode: string]: OpenAPIResponse;
}

export interface OpenAPIResponse {
	description: string;
	headers?: { [key: string]: OpenAPIHeader };
	content?: {
		[mediaType: string]: {
			schema?: OpenAPISchema;
			example?: any;
			examples?: { [key: string]: any };
		};
	};
}

export interface OpenAPIHeader {
	description?: string;
	schema?: OpenAPISchema;
	required?: boolean;
}

export interface OpenAPISchema {
	type?: string;
	format?: string;
	properties?: { [key: string]: OpenAPISchema };
	items?: OpenAPISchema;
	required?: string[];
	enum?: any[];
	default?: any;
	example?: any;
	description?: string;
	$ref?: string;
	allOf?: OpenAPISchema[];
	oneOf?: OpenAPISchema[];
	anyOf?: OpenAPISchema[];
	nullable?: boolean;
}

export interface OpenAPIComponents {
	schemas?: { [key: string]: OpenAPISchema };
	responses?: { [key: string]: OpenAPIResponse };
	parameters?: { [key: string]: OpenAPIParameter };
	requestBodies?: { [key: string]: OpenAPIRequestBody };
	headers?: { [key: string]: OpenAPIHeader };
	securitySchemes?: { [key: string]: any };
}

export interface OpenAPITag {
	name: string;
	description?: string;
}

// Microservice Configuration
export interface MicroserviceConfig {
	name: string;
	description?: string;
	swaggerUrl: string;
	enabled?: boolean;
	group?: string;
}

export interface AggregatedOpenAPISpec {
	services: {
		name: string;
		spec: OpenAPISpec;
	}[];
	fetchedAt: Date;
}
