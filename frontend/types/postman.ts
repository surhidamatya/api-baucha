// Postman Collection v2.1 Type Definitions

export interface PostmanCollection {
	info: PostmanInfo;
	item: PostmanItem[];
	auth?: PostmanAuth;
	variable?: PostmanVariable[];
	event?: PostmanEvent[];
}

export interface PostmanInfo {
	name: string;
	description?: string;
	version?: string;
	schema: string;
	_postman_id?: string;
}

export interface PostmanItem {
	name: string;
	description?: string;
	item?: PostmanItem[]; // Nested folders
	request?: PostmanRequest;
	response?: PostmanResponse[];
	event?: PostmanEvent[];
	protocolProfileBehavior?: Record<string, any>;
}

export interface PostmanRequest {
	method: string;
	header?: PostmanHeader[];
	body?: PostmanBody;
	url: PostmanUrl | string;
	description?: string;
	auth?: PostmanAuth;
}

export interface PostmanUrl {
	raw: string;
	protocol?: string;
	host?: string[] | string;
	port?: string;
	path?: string[] | string;
	query?: PostmanQueryParam[];
	hash?: string;
	variable?: PostmanVariable[];
}

export interface PostmanHeader {
	key: string;
	value: string;
	description?: string;
	disabled?: boolean;
	type?: string;
}

export interface PostmanBody {
	mode: "raw" | "urlencoded" | "formdata" | "file" | "graphql";
	raw?: string;
	options?: {
		raw?: {
			language?: string;
			headerFamily?: string;
		};
	};
	urlencoded?: PostmanKeyValue[];
	formdata?: PostmanFormParameter[];
	file?: {
		src: string;
	};
	graphql?: {
		query?: string;
		variables?: string;
	};
}

export interface PostmanKeyValue {
	key: string;
	value: string;
	description?: string;
	disabled?: boolean;
	type?: string;
}

export interface PostmanFormParameter {
	key: string;
	value?: string;
	type?: "text" | "file";
	src?: string | string[];
	description?: string;
	disabled?: boolean;
}

export interface PostmanQueryParam {
	key: string;
	value: string;
	description?: string;
	disabled?: boolean;
}

export interface PostmanVariable {
	id?: string;
	key: string;
	value: string;
	type?: string;
	description?: string;
	disabled?: boolean;
}

export interface PostmanAuth {
	type: string;
	basic?: PostmanKeyValue[];
	bearer?: PostmanKeyValue[];
	apikey?: PostmanKeyValue[];
	oauth2?: PostmanKeyValue[];
	awsv4?: PostmanKeyValue[];
	[key: string]: any;
}

export interface PostmanResponse {
	name: string;
	originalRequest?: PostmanRequest;
	status: string;
	code: number;
	_postman_previewlanguage?: string;
	header?: PostmanHeader[];
	cookie?: any[];
	body?: string;
}

export interface PostmanEvent {
	listen: string;
	script: PostmanScript;
}

export interface PostmanScript {
	id?: string;
	type?: string;
	exec?: string[];
	src?: PostmanUrl | string;
}

export interface PostmanCertificate {
	name?: string;
	matches?: string[];
	key?: {
		src?: string;
	};
	cert?: {
		src?: string;
	};
	passphrase?: string;
}

export interface PostmanProxy {
	match?: string;
	host?: string;
	port?: number;
	tunnel?: boolean;
	disabled?: boolean;
}
