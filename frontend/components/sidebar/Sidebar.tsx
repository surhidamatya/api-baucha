/**
 * API Baucha - OpenAPI Documentation Platform
 * Original Author: Surhid Amatya
 * Source: https://github.com/surhidamatya/api-baucha
 * License: MIT (see LICENSE file in repository root)
 * 
 * Copyright (c) 2026 Surhid Amatya
 */


"use client";

import { ParsedCollection } from "@/types/api";
import { SidebarGroup } from "./SidebarGroup";
import { SidebarItem } from "./SidebarItem";

import { Separator } from "@/components/ui/separator";
import { Search } from "lucide-react";

interface SidebarProps {
	collection: ParsedCollection;
}

export function Sidebar({ collection }: SidebarProps) {
	return (
		<div className="flex h-full flex-col bg-white">
			{/* Header */}
			<div className="p-4">
				<h2 className="text-lg font-semibold text-gray-900">{collection.name}</h2>
				{collection.description && (
					<p className="text-sm text-gray-600 mt-1">{collection.description}</p>
				)}
			</div>

			<Separator />

			{/* Search (placeholder for now) */}
			<div className="p-4">
				<div className="relative">
					<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
					<input
						type="text"
						placeholder="Search endpoints..."
						className="w-full rounded-md border border-gray-300 bg-white px-9 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500"
					/>
				</div>
			</div>

			<Separator />

			{/* Navigation */}
			<nav className="flex-1 overflow-y-auto p-4 space-y-1">
				{collection.groups.map((item, index) => {
					// Create a unique key by combining item id with index to handle potential duplicates
					const uniqueKey = `${item.id}-${index}`;
					if (item.type === "group") {
						return <SidebarGroup key={uniqueKey} group={item} level={0} />;
					}
					return <SidebarItem key={uniqueKey} item={item} level={0} />;
				})}
			</nav>
		</div>
	);
}
