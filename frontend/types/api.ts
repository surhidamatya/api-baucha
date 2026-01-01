// Application-specific types for parsed API documentation

export interface ParsedCollection {
	name: string;
	description?: string;
	groups: (ApiGroup | ApiEndpoint)[];
}

export interface ApiGroup {
	type: "group";
	id: string;
	name: string;
	description?: string;
	children: (ApiGroup | ApiEndpoint)[];
	parent?: string;
	level: number;
	path: string; // URL path for this group
}

export interface ApiEndpoint {
	type: "endpoint";
	id: string;
	name: string;
	description?: string;
	method: HttpMethod;
	url: string;
	path: string; // URL path for routing (slugified)
	headers: Header[];
	queryParams: QueryParam[];
	pathVariables: PathVariable[];
	body?: RequestBody;
	auth?: AuthInfo;
	responses?: ResponseExample[];
	parent?: string;
	level: number;
}

export type HttpMethod =
	| "GET"
	| "POST"
	| "PUT"
	| "PATCH"
	| "DELETE"
	| "HEAD"
	| "OPTIONS";

export interface Header {
	key: string;
	value: string;
	description?: string;
	required: boolean;
}

export interface QueryParam {
	key: string;
	value: string;
	description?: string;
	required: boolean;
}

export interface PathVariable {
	key: string;
	value: string;
	description?: string;
}

export interface RequestBody {
	type: "raw" | "urlencoded" | "formdata" | "graphql" | "file";
	content: string;
	language?: string; // json, xml, text, javascript, html
	fields?: FormField[]; // for urlencoded/formdata
}

export interface FormField {
	key: string;
	value: string;
	type: "text" | "file";
	description?: string;
}

export interface AuthInfo {
	type: string;
	details: Record<string, string>;
}

export interface ResponseExample {
	name: string;
	status: number;
	statusText: string;
	headers: Header[];
	body: string;
	language?: string;
}

export type CodeLanguage =
	| "curl"
	| "typescript"
	| "java"
	| "go"
	| "python"
	| "javascript";

export interface CodeSnippet {
	language: CodeLanguage;
	label: string;
	code: string;
}

export interface NavigationItem {
	id: string;
	name: string;
	path: string;
	type: "group" | "endpoint";
	method?: HttpMethod;
	level: number;
	children?: NavigationItem[];
}
