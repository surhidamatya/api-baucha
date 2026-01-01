"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CodeSnippet as CodeSnippetType } from "@/types/api";

import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@/components/ui/tabs";

interface CodeSnippetProps {
	snippets: CodeSnippetType[];
	className?: string;
}

export function CodeSnippet({ snippets, className }: CodeSnippetProps) {
	const [copiedLanguage, setCopiedLanguage] = useState<string | null>(null);

	const copyToClipboard = async (code: string, language: string) => {
		await navigator.clipboard.writeText(code);
		setCopiedLanguage(language);
		setTimeout(() => setCopiedLanguage(null), 2000);
	};

	if (snippets.length === 0) {
		return null;
	}

	return (
		<div className={cn("w-full", className)}>
			<Tabs defaultValue={snippets[0].language} className="w-full">
				<div className="flex items-center justify-between border-b">
					<TabsList className="h-12 rounded-none bg-transparent p-0">
						{snippets.map((snippet) => (
							<TabsTrigger
								key={snippet.language}
								value={snippet.language}
								className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
							>
								{snippet.label}
							</TabsTrigger>
						))}
					</TabsList>
				</div>

				{snippets.map((snippet) => (
					<TabsContent
						key={snippet.language}
						value={snippet.language}
						className="mt-0"
					>
						<div className="relative">
							<Button
								size="icon"
								variant="ghost"
								className="absolute right-2 top-2 h-8 w-8"
								onClick={() => copyToClipboard(snippet.code, snippet.language)}
							>
								{copiedLanguage === snippet.language ? (
									<Check className="h-4 w-4 text-green-500" />
								) : (
									<Copy className="h-4 w-4" />
								)}
							</Button>
							<pre className="overflow-x-auto rounded-lg bg-gray-50 border border-gray-200 p-4 text-sm">
								<code
									className={cn(`language-${snippet.language}`, "text-gray-900")}
								>
									{snippet.code}
								</code>
							</pre>
						</div>
					</TabsContent>
				))}
			</Tabs>
		</div>
	);
}
