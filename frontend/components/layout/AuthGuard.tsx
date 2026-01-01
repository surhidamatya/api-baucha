"use client";

import { useEffect, useState } from "react";
import { isAuthenticated } from "@/lib/auth";
import { useRouter, usePathname } from "next/navigation";

export function AuthGuard({ children }: { children: React.ReactNode }) {
	const router = useRouter();
	const pathname = usePathname();
	const [isChecking, setIsChecking] = useState(true);

	useEffect(() => {
		// Skip auth check for login page
		if (pathname === "/login") {
			setIsChecking(false);
			return;
		}

		// Check authentication
		if (!isAuthenticated()) {
			router.push("/login");
		} else {
			setIsChecking(false);
		}
	}, [pathname, router]);

	// Show loading state while checking auth
	if (isChecking) {
		return (
			<div className="flex min-h-screen items-center justify-center">
				<div className="text-center space-y-4">
					<div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
					<p className="text-muted-foreground">Loading...</p>
				</div>
			</div>
		);
	}

	return <>{children}</>;
}
