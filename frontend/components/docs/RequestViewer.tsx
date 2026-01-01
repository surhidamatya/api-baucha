"use client";

import type { ApiEndpoint } from "@/types/api";
import { MethodBadge } from "./MethodBadge";
import { CodeSnippet } from "./CodeSnippet";

import { Separator } from "@/components/ui/separator";

import { maskBaseUrl } from "@/lib/utils";
import { generateAllSnippets } from "@/lib/code-generators";

interface RequestViewerProps {
	endpoint: ApiEndpoint;
}

export function RequestViewer({ endpoint }: RequestViewerProps) {
	const snippets = generateAllSnippets(endpoint);

	return (
		<div className="flex flex-col gap-6 pb-12">
			{/* Header */}
			<div className="space-y-2">
				<div className="flex items-center gap-3">
					<MethodBadge method={endpoint.method} />
					<h1 className="text-3xl font-bold">{endpoint.name}</h1>
				</div>
				{endpoint.description && (
					<p className="text-gray-600">{endpoint.description}</p>
				)}
			</div>

			<Separator />

			{/* URL */}
			<div className="space-y-2">
				<h2 className="text-lg font-semibold text-gray-900">Endpoint</h2>
				<div className="rounded-lg bg-gray-50 border border-gray-200 p-3 font-mono text-sm text-gray-900">
					{maskBaseUrl(endpoint.url)}
				</div>
			</div>

			{/* Path Variables */}
			{endpoint.pathVariables && endpoint.pathVariables.length > 0 && (
				<>
					<Separator />
					<div className="space-y-3">
						<h2 className="text-lg font-semibold text-gray-900">
							Path Variables
						</h2>
						<div className="overflow-x-auto">
							<table className="w-full border-collapse">
								<thead>
									<tr className="border-b border-gray-200">
										<th className="p-3 text-left font-semibold text-gray-900">
											Name
										</th>
										<th className="p-3 text-left font-semibold text-gray-900">
											Example
										</th>
										<th className="p-3 text-left font-semibold text-gray-900">
											Description
										</th>
									</tr>
								</thead>
								<tbody>
									{endpoint.pathVariables.map((variable) => (
										<tr key={variable.key} className="border-b border-gray-100">
											<td className="p-3 font-mono text-sm text-gray-900">
												{variable.key}
											</td>
											<td className="p-3 font-mono text-sm text-gray-600">
												{variable.value}
											</td>
											<td className="p-3 text-sm text-gray-700">
												{variable.description || "-"}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>
				</>
			)}

			{/* Query Parameters */}
			{endpoint.queryParams && endpoint.queryParams.length > 0 && (
				<>
					<Separator />
					<div className="space-y-3">
						<h2 className="text-lg font-semibold text-gray-900">
							Query Parameters
						</h2>
						<div className="overflow-x-auto">
							<table className="w-full border-collapse">
								<thead>
									<tr className="border-b border-gray-200">
										<th className="p-3 text-left font-semibold text-gray-900">
											Name
										</th>
										<th className="p-3 text-left font-semibold text-gray-900">
											Value
										</th>
										<th className="p-3 text-left font-semibold text-gray-900">
											Required
										</th>
										<th className="p-3 text-left font-semibold text-gray-900">
											Description
										</th>
									</tr>
								</thead>
								<tbody>
									{endpoint.queryParams.map((param) => (
										<tr key={param.key} className="border-b border-gray-100">
											<td className="p-3 font-mono text-sm text-gray-900">
												{param.key}
											</td>
											<td className="p-3 font-mono text-sm text-gray-600">
												{param.value}
											</td>
											<td className="p-3 text-sm">
												{param.required ? (
													<span className="text-red-600 font-medium">Yes</span>
												) : (
													<span className="text-gray-500">No</span>
												)}
											</td>
											<td className="p-3 text-sm text-gray-700">
												{param.description || "-"}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>
				</>
			)}

			{/* Headers */}
			{endpoint.headers && endpoint.headers.length > 0 && (
				<>
					<Separator />
					<div className="space-y-3">
						<h2 className="text-lg font-semibold text-gray-900">Headers</h2>
						<div className="overflow-x-auto">
							<table className="w-full border-collapse">
								<thead>
									<tr className="border-b border-gray-200">
										<th className="p-3 text-left font-semibold text-gray-900">
											Name
										</th>
										<th className="p-3 text-left font-semibold text-gray-900">
											Value
										</th>
										<th className="p-3 text-left font-semibold text-gray-900">
											Required
										</th>
										<th className="p-3 text-left font-semibold text-gray-900">
											Description
										</th>
									</tr>
								</thead>
								<tbody>
									{endpoint.headers.map((header) => (
										<tr key={header.key} className="border-b border-gray-100">
											<td className="p-3 font-mono text-sm text-gray-900">
												{header.key}
											</td>
											<td className="p-3 font-mono text-sm text-gray-600">
												{header.value}
											</td>
											<td className="p-3 text-sm">
												{header.required ? (
													<span className="text-red-600 font-medium">Yes</span>
												) : (
													<span className="text-gray-500">No</span>
												)}
											</td>
											<td className="p-3 text-sm text-gray-700">
												{header.description || "-"}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>
				</>
			)}

			{/* Request Body */}
			{endpoint.body && (
				<>
					<Separator />
					<div className="space-y-3">
						<h2 className="text-lg font-semibold text-gray-900">
							Request Body
						</h2>
						<div className="space-y-2">
							<p className="text-sm text-gray-600">
								Type:{" "}
								<span className="font-mono text-gray-900">
									{endpoint.body.type}
								</span>
								{endpoint.body.language && (
									<>
										{" "}
										| Language:{" "}
										<span className="font-mono text-gray-900">
											{endpoint.body.language}
										</span>
									</>
								)}
							</p>
							<pre className="overflow-x-auto rounded-lg bg-gray-50 border border-gray-200 p-4 text-sm">
								<code className="text-gray-900">{endpoint.body.content}</code>
							</pre>
						</div>
					</div>
				</>
			)}

			{/* Response Examples */}
			{endpoint.responses && endpoint.responses.length > 0 && (
				<>
					<Separator />
					<div className="space-y-3">
						<h2 className="text-lg font-semibold text-gray-900">
							Response Examples
						</h2>
						{endpoint.responses.map((response, index) => (
							<div key={index} className="space-y-2">
								<div className="flex items-center gap-2">
									<span className="font-semibold text-gray-900">
										{response.name}
									</span>
									<span className="rounded bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">
										{response.status} {response.statusText}
									</span>
								</div>
								<pre className="overflow-x-auto rounded-lg bg-gray-50 border border-gray-200 p-4 text-sm">
									<code className="text-gray-900">{response.body}</code>
								</pre>
							</div>
						))}
					</div>
				</>
			)}

			<Separator />

			{/* Code Examples */}
			<div className="space-y-3">
				<h2 className="text-lg font-semibold text-gray-900">Code Examples</h2>
				<CodeSnippet snippets={snippets} />
			</div>
		</div>
	);
}
