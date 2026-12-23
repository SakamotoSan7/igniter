import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function formatDate(date: string) {
	const parsed = new Date(date);
	if (Number.isNaN(parsed.getTime())) return '';
	// Pin locale & timezone so SSR and browser render identical strings (prevents React hydration #418)
	return new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'Asia/Jakarta',
	}).format(parsed);
}

export function parseServerActionResponse<T>(response: T) {
	return JSON.parse(JSON.stringify(response));
}

export function getInitials(name?: string | null): string {
	if (!name) return 'IG';
	const parts = name
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2);
	return parts.map((p) => p[0]?.toUpperCase() ?? '').join('') || 'IG';
}
