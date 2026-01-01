"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Folder } from "lucide-react";
import type { ApiGroup } from "@/types/api";
import { SidebarItem } from "./SidebarItem";
import { cn } from "@/lib/utils";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface SidebarGroupProps {
	group: ApiGroup;
	level: number;
}

export function SidebarGroup({ group, level }: SidebarGroupProps) {
	const [isOpen, setIsOpen] = useState(true);

	return (
		<Collapsible open={isOpen} onOpenChange={setIsOpen}>
			<CollapsibleTrigger
				className={cn(
					"flex w-full items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-gray-100",
					"text-gray-900",
				)}
				style={{ paddingLeft: `${level * 0.75 + 0.75}rem` }}
			>
				{isOpen ? (
					<ChevronDown className="h-4 w-4 flex-shrink-0 text-gray-600" />
				) : (
					<ChevronRight className="h-4 w-4 flex-shrink-0 text-gray-600" />
				)}
				<Folder className="h-4 w-4 flex-shrink-0 text-gray-600" />
				<span className="flex-1 text-left truncate">{group.name}</span>
				<span className="text-xs text-gray-500">{group.children.length}</span>
			</CollapsibleTrigger>
			<CollapsibleContent className="space-y-1 pt-1">
				{group.children.map((child, index) => {
					// Create a unique key by combining parent group id with child id and index
					const uniqueKey = `${group.id}-${child.id}-${index}`;
					if (child.type === "group") {
						return (
							<SidebarGroup key={uniqueKey} group={child} level={level + 1} />
						);
					}
					return (
						<SidebarItem key={uniqueKey} item={child} level={level + 1} />
					);
				})}
			</CollapsibleContent>
		</Collapsible>
	);
}
