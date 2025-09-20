"use client";

import { useEffect, useRef, useState } from "react";

// Hook for container width tracking
export function useContainerWidth(forceUpdate?: number) {
	const [containerWidth, setContainerWidth] = useState(0);
	const [isTransitioning, setIsTransitioning] = useState(false);
	const rootRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const el = rootRef.current;
		if (!el) return;

		const readWidth = () => {
			const w = el.getBoundingClientRect().width || el.clientWidth || 0;
			if (w > 0) {
				setContainerWidth(w);
				// Force a re-render by dispatching a custom event
				window.dispatchEvent(
					new CustomEvent("container-resize", { detail: { width: w } }),
				);
			}
		};

		const raf = requestAnimationFrame(() => readWidth());
		const ro = new ResizeObserver(() => {
			// Use RAF to ensure DOM has updated
			requestAnimationFrame(readWidth);
		});
		ro.observe(el);

		// Also listen for window resize events as backup with debouncing
		let resizeTimeout: NodeJS.Timeout;
		const handleResize = () => {
			clearTimeout(resizeTimeout);
			resizeTimeout = setTimeout(readWidth, 100);
		};
		window.addEventListener("resize", handleResize, { passive: true });

		// Also listen for orientation changes on mobile devices
		const handleOrientationChange = () => {
			// Set transitioning state to prevent jarring updates
			setIsTransitioning(true);

			// Wait for viewport to stabilize after orientation change
			let attempts = 0;
			const maxAttempts = 10;
			const checkStable = () => {
				attempts++;
				const currentWidth = el.getBoundingClientRect().width;

				if (currentWidth > 0 && attempts >= 3) {
					// Viewport seems stable, update width
					readWidth();
					// Clear transitioning state after update
					setTimeout(() => setIsTransitioning(false), 200);
				} else if (attempts < maxAttempts) {
					// Still stabilizing, check again
					setTimeout(checkStable, 50);
				} else {
					// Fallback: force update after max attempts
					readWidth();
					setTimeout(() => setIsTransitioning(false), 200);
				}
			};

			// Start checking after initial delay
			setTimeout(checkStable, 100);
		};
		window.addEventListener("orientationchange", handleOrientationChange, {
			passive: true,
		});

		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			clearTimeout(resizeTimeout);
			window.removeEventListener("resize", handleResize);
			window.removeEventListener("orientationchange", handleOrientationChange);
		};
	}, [forceUpdate]);

	return { containerWidth, rootRef, isTransitioning };
}
