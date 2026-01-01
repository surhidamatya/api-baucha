import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { HttpMethod } from "@/types/api";

interface MethodBadgeProps {
	method: HttpMethod;
	className?: string;
}

const methodColors: Record<HttpMethod, string> = {
	GET: "bg-blue-500 hover:bg-blue-600 text-white",
	POST: "bg-green-500 hover:bg-green-600 text-white",
	PUT: "bg-orange-500 hover:bg-orange-600 text-white",
	PATCH: "bg-yellow-500 hover:bg-yellow-600 text-white",
	DELETE: "bg-red-500 hover:bg-red-600 text-white",
	HEAD: "bg-purple-500 hover:bg-purple-600 text-white",
	OPTIONS: "bg-gray-500 hover:bg-gray-600 text-white",
};

export function MethodBadge({ method, className }: MethodBadgeProps) {
	return (
		<Badge
			className={cn(
				"font-mono text-xs px-2 py-0.5 rounded",
				methodColors[method] || "bg-gray-500",
				className,
			)}
		>
			{method}
		</Badge>
	);
}
