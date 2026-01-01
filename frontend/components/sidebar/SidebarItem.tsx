"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText } from "lucide-react";
import type { ApiEndpoint } from "@/types/api";
import { MethodBadge } from "@/components/docs/MethodBadge";
import { cn } from "@/lib/utils";

interface SidebarItemProps {
	item: ApiEndpoint;
	level: number;
}

export function SidebarItem({ item, level }: SidebarItemProps) {
	const pathname = usePathname();
	const isActive = pathname === `/docs${item.path}`;

	return (
		<Link
			href={`/docs${item.path}`}
			className={cn(
				"flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors hover:bg-gray-100",
				isActive &&
					"bg-blue-50 text-blue-900 font-medium border-l-2 border-blue-500",
				!isActive && "text-gray-700 hover:text-gray-900",
			)}
			style={{ paddingLeft: `${level * 0.75 + 0.75}rem` }}
		>
			<FileText className="h-4 w-4 flex-shrink-0 text-gray-600" />
			<span className="flex-1 truncate">{item.name}</span>
			<MethodBadge method={item.method} />
		</Link>
	);
}
