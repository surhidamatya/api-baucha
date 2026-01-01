/**
 * API Baucha - OpenAPI Documentation Platform
 * Original Author: Surhid Amatya
 * Source: https://github.com/surhidamatya/api-baucha
 * License: MIT (see LICENSE file in repository root)
 * 
 * Copyright (c) 2026 Surhid Amatya
 */


import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Zap, Shield, Code } from "lucide-react";

export default function DocsPage() {
	return (
		<div className="p-8 max-w-5xl mx-auto">
			{/* Hero Section */}
			<div className="mb-12">
				<h1 className="text-4xl font-bold text-gray-900 mb-4">
					Welcome to API Baucha
				</h1>
				<p className="text-xl text-gray-600">
					Comprehensive API documentation for all microservices in one unified platform.
					Select an endpoint from the sidebar to get started.
				</p>
			</div>

			{/* Features Grid */}
			<div className="grid md:grid-cols-2 gap-6 mb-12">
				<Card>
					<CardHeader>
						<div className="flex items-center gap-3">
							<div className="p-2 bg-blue-100 rounded-lg">
								<BookOpen className="h-5 w-5 text-blue-600" />
							</div>
							<CardTitle>Interactive Documentation</CardTitle>
						</div>
					</CardHeader>
					<CardContent>
						<CardDescription>
							Browse all API endpoints with detailed request/response schemas,
							parameters, and examples.
						</CardDescription>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<div className="flex items-center gap-3">
							<div className="p-2 bg-green-100 rounded-lg">
								<Code className="h-5 w-5 text-green-600" />
							</div>
							<CardTitle>Code Generation</CardTitle>
						</div>
					</CardHeader>
					<CardContent>
						<CardDescription>
							Generate ready-to-use code snippets in multiple languages including
							cURL, TypeScript, Go, and Java.
						</CardDescription>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<div className="flex items-center gap-3">
							<div className="p-2 bg-purple-100 rounded-lg">
								<Zap className="h-5 w-5 text-purple-600" />
							</div>
							<CardTitle>Live API Specs</CardTitle>
						</div>
					</CardHeader>
					<CardContent>
						<CardDescription>
							Documentation is automatically synced from OpenAPI specifications,
							ensuring you always have the latest API information.
						</CardDescription>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<div className="flex items-center gap-3">
							<div className="p-2 bg-orange-100 rounded-lg">
								<Shield className="h-5 w-5 text-orange-600" />
							</div>
							<CardTitle>Organized by Service</CardTitle>
						</div>
					</CardHeader>
					<CardContent>
						<CardDescription>
							All microservices are grouped logically with tagged endpoints,
							making it easy to find what you need.
						</CardDescription>
					</CardContent>
				</Card>
			</div>

			{/* Getting Started */}
			<Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
				<CardHeader>
					<CardTitle className="text-blue-900">Getting Started</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4 text-blue-800">
						<div>
							<h4 className="font-semibold mb-2">1. Browse the Sidebar</h4>
							<p className="text-sm">
								Use the left sidebar to navigate through all available microservices
								and their endpoints. Services are organized by tags for easy discovery.
							</p>
						</div>
						<div>
							<h4 className="font-semibold mb-2">2. Select an Endpoint</h4>
							<p className="text-sm">
								Click on any endpoint to view its detailed documentation including
								parameters, request body, response schemas, and examples.
							</p>
						</div>
						<div>
							<h4 className="font-semibold mb-2">3. Generate Code</h4>
							<p className="text-sm">
								Use the code generation tabs to get ready-to-use snippets in your
								preferred programming language.
							</p>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Backend Info */}
			<div className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-500">
				<Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
					Backend Connected
				</Badge>
				<span>•</span>
				<span>{process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}</span>
			</div>
		</div>
	);
}
