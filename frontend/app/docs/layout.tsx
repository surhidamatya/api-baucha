/**
 * API Baucha - OpenAPI Documentation Platform
 * Original Author: Surhid Amatya
 * Source: https://github.com/surhidamatya/api-baucha
 * License: MIT (see LICENSE file in repository root)
 * 
 * Copyright (c) 2026 Surhid Amatya
 */


"use client";

import { useEffect, useState, useCallback } from "react";
import { getOpenAPISpecs } from "@/lib/api-client";
import { parseOpenAPISpecs } from "@/lib/parsers/openapi-parser";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { Header } from "@/components/layout/Header";
import type { ParsedCollection } from "@/types/api";

export default function DocsLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const [collection, setCollection] = useState<ParsedCollection | null>(null);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [error, setError] = useState("");

	const fetchSpecs = useCallback(async (isRefresh = false) => {
		if (isRefresh) {
			setRefreshing(true);
		} else {
			setLoading(true);
		}
		setError("");

		try {
			// Force fetch fresh data when refreshing
			const data = await getOpenAPISpecs(isRefresh);
			const parsed = parseOpenAPISpecs(data);
			setCollection(parsed);
		} catch (err) {
			setError("Failed to load API specifications");
			console.error(err);
		} finally {
			setLoading(false);
			setRefreshing(false);
		}
	}, []);

	useEffect(() => {
		fetchSpecs();
	}, [fetchSpecs]);

	const handleRefresh = useCallback(() => {
		fetchSpecs(true);
	}, [fetchSpecs]);

	if (loading) {
		return (
			<div className="flex h-screen bg-white">
				<div className="w-80 border-r bg-white animate-pulse">
					<div className="p-4">
						<div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
						<div className="h-4 bg-gray-200 rounded w-1/2"></div>
					</div>
				</div>
				<div className="flex-1 flex flex-col bg-white">
					<div className="h-16 border-b bg-white animate-pulse"></div>
					<div className="flex-1 p-8 bg-gray-50">
						<div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
						<div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
						<div className="h-4 bg-gray-200 rounded w-2/3"></div>
					</div>
				</div>
			</div>
		);
	}

	if (error || !collection) {
		return (
			<div className="flex h-screen items-center justify-center bg-white">
				<div className="text-center">
					<h1 className="text-2xl font-bold text-red-600 mb-2">Error Loading Documentation</h1>
					<p className="text-gray-600">{error || "Unable to load API specifications"}</p>
					<p className="text-sm text-gray-500 mt-4">
						Make sure the backend is running on http://localhost:8080
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="flex h-screen">
			{/* Sidebar */}
			<div className="w-80 border-r overflow-y-auto">
				<Sidebar collection={collection} />
			</div>

			{/* Main Content */}
			<div className="flex-1 flex flex-col overflow-hidden">
				<Header onRefresh={handleRefresh} isRefreshing={refreshing} />
				<main className="flex-1 overflow-y-auto bg-gray-50">
					{children}
				</main>
			</div>
		</div>
	);
}
