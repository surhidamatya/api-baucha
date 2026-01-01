/**
 * API Baucha - OpenAPI Documentation Platform
 * Original Author: Surhid Amatya
 * Source: https://github.com/surhidamatya/api-baucha
 * License: MIT (see LICENSE file in repository root)
 * 
 * Copyright (c) 2026 Surhid Amatya
 */


"use client";

import { useState, useRef, useEffect } from "react";
import { LogOut, RefreshCw, MoreVertical } from "lucide-react";
import { useRouter } from "next/navigation";
import { removeAuthToken } from "@/lib/auth";
import { Button } from "@/components/ui/button";

interface HeaderProps {
	onRefresh?: () => void;
	isRefreshing?: boolean;
}

export function Header({ onRefresh, isRefreshing = false }: HeaderProps) {
	const router = useRouter();
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);

	const handleLogout = () => {
		removeAuthToken();
		router.push("/login");
		setIsMenuOpen(false);
	};

	const handleRefreshClick = () => {
		if (onRefresh) {
			onRefresh();
		}
		setIsMenuOpen(false);
	};

	// Close menu when clicking outside
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
				setIsMenuOpen(false);
			}
		};

		if (isMenuOpen) {
			document.addEventListener("mousedown", handleClickOutside);
		}

		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [isMenuOpen]);

	return (
		<header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
			<div className="container flex h-14 items-center justify-between px-8">
				<div className="flex items-center gap-2">
					<h1 className="text-lg font-semibold text-gray-900">
						API Documentation
					</h1>
				</div>

				<div className="relative" ref={menuRef}>
					<Button
						variant="ghost"
						size="sm"
						onClick={() => setIsMenuOpen(!isMenuOpen)}
					>
						<MoreVertical className="h-5 w-5" />
					</Button>

					{isMenuOpen && (
						<div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg p-1 z-50">
							{onRefresh && (
								<>
									<button
										onClick={handleRefreshClick}
										disabled={isRefreshing}
										className="w-full flex items-center px-3 py-2 text-sm text-gray-900 rounded-md hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
									>
										<RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
										<span>Refresh</span>
									</button>
									<div className="h-px bg-gray-200 my-1" />
								</>
							)}
							<button
								onClick={handleLogout}
								className="w-full flex items-center px-3 py-2 text-sm text-gray-900 rounded-md hover:bg-gray-100 transition-colors"
							>
								<LogOut className="mr-2 h-4 w-4" />
								<span>Logout</span>
							</button>
						</div>
					)}
				</div>
			</div>
		</header>
	);
}
