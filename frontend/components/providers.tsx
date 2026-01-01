"use client";

export function Providers({ children }: { children: React.ReactNode }) {
	// Auth guard removed for now to allow static generation
	// TODO: Implement client-side auth protection on individual pages
	return <>{children}</>;
}
