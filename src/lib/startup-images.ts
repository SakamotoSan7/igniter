export interface StartupImageMeta {
	src: string;
	kind: 'logo' | 'photo' | 'poster';
	/** Optional solid backdrop hex (e.g. matching pastel poster background) */
	bg?: string;
	/** Optional CSS object-position for cover-mode photos */
	objectPosition?: string;
}

const PERMANENT_STARTUP_IMAGES: Record<string, StartupImageMeta> = {
	// AgriSmart
	W9VwngGTbvfobhVRP02CDV: {
		src: '/images/startups/agrismart.webp',
		kind: 'logo',
		bg: '#ffffff',
	},
	// FreshBite
	QCPEo0sl08r1jMxxAS1KAI: {
		src: '/images/startups/freshbite.webp',
		kind: 'logo',
		bg: '#ffffff',
	},
	// MediScan AI
	gNwuIF9a7dWFMSYSctVaDL: {
		src: '/images/startups/mediscan-ai.webp',
		kind: 'logo',
		bg: '#ffffff',
	},
	// EcoTrack
	gNwuIF9a7dWFMSYSctUuxP: {
		src: '/images/startups/ecotrack.webp',
		kind: 'logo',
		bg: '#ffffff',
	},
	// You&Me (trimmed pink poster interior #eecfd5)
	'8d64be77-0329-4660-8c89-cd4cbd1513bb': {
		src: '/images/startups/you-and-me.webp',
		kind: 'poster',
		bg: '#eecfd5',
	},
	// Vania Inc. - The Ultimate Girlfriend Experience (CrunchLabs Space Selfie)
	'7a35d6a1-a314-4022-963e-3f552cc7a4c8': {
		src: '/images/startups/vania-inc.webp',
		kind: 'photo',
		bg: '#000000',
		objectPosition: '50% 80%',
	},
};

/**
 * Returns permanent local image metadata for known startups so they never break
 * from external hotlink blocks, CORS, or ORB errors. Falls back to remote URL
 * (e.g. permanent cdn.sanity.io assets uploaded through StartupForm).
 */
export function resolveStartupImageMeta(
	id?: string | null,
	remoteUrl?: string | null
): StartupImageMeta | null {
	if (id && PERMANENT_STARTUP_IMAGES[id]) {
		return PERMANENT_STARTUP_IMAGES[id];
	}
	const trimmed = remoteUrl?.trim();
	if (!trimmed) return null;
	return {
		src: trimmed,
		kind: 'logo',
		bg: '#ffffff',
	};
}

export function resolveStartupImage(
	id?: string | null,
	remoteUrl?: string | null
): string | null {
	return resolveStartupImageMeta(id, remoteUrl)?.src ?? null;
}
