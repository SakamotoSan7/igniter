const PERMANENT_STARTUP_IMAGES: Record<string, string> = {
	// AgriSmart
	W9VwngGTbvfobhVRP02CDV: '/images/startups/agrismart.webp',
	// FreshBite
	QCPEo0sl08r1jMxxAS1KAI: '/images/startups/freshbite.webp',
	// MediScan AI
	gNwuIF9a7dWFMSYSctVaDL: '/images/startups/mediscan-ai.webp',
	// EcoTrack
	gNwuIF9a7dWFMSYSctUuxP: '/images/startups/ecotrack.webp',
	// You&Me
	'8d64be77-0329-4660-8c89-cd4cbd1513bb': '/images/startups/you-and-me.webp',
	// Vania Inc. - The Ultimate Girlfriend Experience (hidden profile startup)
	'7a35d6a1-a314-4022-963e-3f552cc7a4c8': '/images/startups/vania-inc.webp',
};

/**
 * Returns a permanent local asset path for known startups so they never break
 * from external hotlink blocks, CORS, or ORB errors. Falls back to Sanity URL
 * (e.g. permanent cdn.sanity.io assets uploaded through StartupForm).
 */
export function resolveStartupImage(
	id?: string | null,
	remoteUrl?: string | null
): string | null {
	if (id && PERMANENT_STARTUP_IMAGES[id]) {
		return PERMANENT_STARTUP_IMAGES[id];
	}
	const trimmed = remoteUrl?.trim();
	return trimmed || null;
}
