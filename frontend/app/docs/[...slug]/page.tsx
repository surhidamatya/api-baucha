/**
 * API Baucha - OpenAPI Documentation Platform
 * Original Author: Surhid Amatya
 * Source: https://github.com/surhidamatya/api-baucha
 * License: MIT (see LICENSE file in repository root)
 * 
 * Copyright (c) 2026 Surhid Amatya
 */


"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getOpenAPISpecs } from "@/lib/api-client";
import { parseOpenAPISpecs } from "@/lib/parsers/openapi-parser";
import { MethodBadge } from "@/components/docs/MethodBadge";
import { CodeSnippet } from "@/components/docs/CodeSnippet";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generateCurl } from "@/lib/code-generators/curl";
import { generateTypescript } from "@/lib/code-generators/typescript";
import { generateGo } from "@/lib/code-generators/go";
import { generateJava } from "@/lib/code-generators/java";
import type { ApiEndpoint, ParsedCollection } from "@/types/api";

export default function EndpointPage() {
	const params = useParams();
	const slug = params.slug as string[];
	const [endpoint, setEndpoint] = useState<ApiEndpoint | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchEndpoint = async () => {
			try {
				const data = await getOpenAPISpecs();
				const parsed = parseOpenAPISpecs(data);

				// Find the endpoint by matching the slug path
				const foundEndpoint = findEndpointByPath(parsed, slug);
				setEndpoint(foundEndpoint);
			} catch (err) {
				console.error("Failed to load endpoint:", err);
			} finally {
				setLoading(false);
			}
		};

		fetchEndpoint();
	}, [slug]);

	if (loading) {
		return (
			<div className="p-8 animate-pulse">
				<div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
				<div className="h-4 bg-gray-200 rounded w-3/4 mb-8"></div>
				<div className="h-64 bg-gray-200 rounded"></div>
			</div>
		);
	}

	if (!endpoint) {
		return (
			<div className="p-8 flex items-center justify-center h-full">
				<div className="text-center">
					<h2 className="text-2xl font-bold text-gray-900 mb-2">Endpoint Not Found</h2>
					<p className="text-gray-600">The requested endpoint could not be found.</p>
				</div>
			</div>
		);
	}

	// Generate code snippets
	const codeSnippets: Array<{
		language: "curl" | "typescript" | "go" | "java";
		label: string;
		code: string;
	}> = [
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
			language: "go",
			label: "Go",
			code: generateGo(endpoint),
		},
		{
			language: "java",
			label: "Java",
			code: generateJava(endpoint),
		},
	];

	return (
		<div className="p-8 max-w-6xl mx-auto">
			{/* Header */}
			<div className="mb-8">
				<div className="flex items-center gap-3 mb-3">
					<MethodBadge method={endpoint.method} />
					<h1 className="text-3xl font-bold text-gray-900">{endpoint.name}</h1>
				</div>
				<code className="text-lg font-mono text-gray-700 bg-gray-100 px-3 py-1 rounded">
					{endpoint.url}
				</code>
				{endpoint.description && (
					<p className="mt-4 text-gray-600">{endpoint.description}</p>
				)}
			</div>

			<Separator className="my-8" />

			{/* Path Variables */}
			{endpoint.pathVariables.length > 0 && (
				<Card className="mb-6">
					<CardHeader>
						<CardTitle>Path Variables</CardTitle>
						<CardDescription>Variables in the URL path</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-3">
							{endpoint.pathVariables.map((param) => (
								<div key={param.key} className="border-l-4 border-blue-500 pl-4">
									<div className="flex items-center gap-2 mb-1">
										<code className="font-mono text-sm font-semibold">{param.key}</code>
									</div>
									{param.description && (
										<p className="text-sm text-gray-600">{param.description}</p>
									)}
									{param.value && (
										<p className="text-sm text-gray-500 mt-1">Example: {param.value}</p>
									)}
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Query Parameters */}
			{endpoint.queryParams.length > 0 && (
				<Card className="mb-6">
					<CardHeader>
						<CardTitle>Query Parameters</CardTitle>
						<CardDescription>URL query string parameters</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-3">
							{endpoint.queryParams.map((param) => (
								<div key={param.key} className="border-l-4 border-green-500 pl-4">
									<div className="flex items-center gap-2 mb-1">
										<code className="font-mono text-sm font-semibold">{param.key}</code>
										{param.required && (
											<Badge variant="destructive" className="text-xs">Required</Badge>
										)}
									</div>
									{param.description && (
										<p className="text-sm text-gray-600">{param.description}</p>
									)}
									{param.value && (
										<p className="text-sm text-gray-500 mt-1">Example: {param.value}</p>
									)}
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Headers */}
			{endpoint.headers.length > 0 && (
				<Card className="mb-6">
					<CardHeader>
						<CardTitle>Headers</CardTitle>
						<CardDescription>Request headers</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-3">
							{endpoint.headers.map((header) => (
								<div key={header.key} className="border-l-4 border-purple-500 pl-4">
									<div className="flex items-center gap-2 mb-1">
										<code className="font-mono text-sm font-semibold">{header.key}</code>
										{header.required && (
											<Badge variant="destructive" className="text-xs">Required</Badge>
										)}
									</div>
									{header.description && (
										<p className="text-sm text-gray-600">{header.description}</p>
									)}
									{header.value && (
										<p className="text-sm text-gray-500 mt-1">Example: {header.value}</p>
									)}
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Request Body */}
			{endpoint.body && (
				<Card className="mb-6">
					<CardHeader>
						<CardTitle>Request Body</CardTitle>
						<CardDescription>
							Content-Type: application/{endpoint.body.language || "json"}
						</CardDescription>
					</CardHeader>
					<CardContent>
						<pre className="overflow-x-auto rounded-lg bg-gray-50 border border-gray-200 p-4 text-sm">
							<code className="text-gray-900">{endpoint.body.content}</code>
						</pre>
					</CardContent>
				</Card>
			)}

			{/* Responses */}
			{endpoint.responses && endpoint.responses.length > 0 && (
				<Card className="mb-6">
					<CardHeader>
						<CardTitle>Responses</CardTitle>
						<CardDescription>Response schemas and examples</CardDescription>
					</CardHeader>
					<CardContent>
						<Tabs defaultValue="0" className="w-full">
							<TabsList>
								{endpoint.responses.map((response, idx) => (
									<TabsTrigger key={idx} value={idx.toString()}>
										{response.status}
									</TabsTrigger>
								))}
							</TabsList>
							{endpoint.responses.map((response, idx) => (
								<TabsContent key={idx} value={idx.toString()} className="mt-4">
									<div className="mb-4">
										<div className="flex items-center gap-2 mb-2">
											<Badge variant={response.status < 300 ? "default" : "destructive"}>
												{response.status}
											</Badge>
											<span className="text-sm font-medium text-gray-700">
												{response.statusText}
											</span>
										</div>
									</div>
									{response.body ? (
										<div>
											<h4 className="text-sm font-semibold text-gray-900 mb-2">Response Body</h4>
											<pre className="overflow-x-auto rounded-lg bg-gray-50 border border-gray-200 p-4 text-sm">
												<code className="text-gray-900">{response.body}</code>
											</pre>
										</div>
									) : (
										<p className="text-sm text-gray-500 italic">No response body</p>
									)}
								</TabsContent>
							))}
						</Tabs>
					</CardContent>
				</Card>
			)}

			{/* Code Examples */}
			<Card>
				<CardHeader>
					<CardTitle>Code Examples</CardTitle>
					<CardDescription>Ready-to-use code snippets in multiple languages</CardDescription>
				</CardHeader>
				<CardContent>
					<CodeSnippet snippets={codeSnippets} />
				</CardContent>
			</Card>
		</div>
	);
}

/**
 * Find an endpoint by its slug path
 */
function findEndpointByPath(
	collection: ParsedCollection,
	slug: string[]
): ApiEndpoint | null {
	const searchPath = `/${slug.join("/")}`;

	// Recursively search through groups
	function searchInGroups(items: any[]): ApiEndpoint | null {
		for (const item of items) {
			if (item.type === "endpoint" && item.path === searchPath) {
				return item;
			}
			if (item.type === "group" && item.children) {
				const found = searchInGroups(item.children);
				if (found) return found;
			}
		}
		return null;
	}

	return searchInGroups(collection.groups);
}
