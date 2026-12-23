import { z } from 'zod';

function isSafeHttpsUrl(value: string): boolean {
	try {
		const parsed = new URL(value);
		return parsed.protocol === 'https:';
	} catch {
		return false;
	}
}

export const ALLOWED_IMAGE_TYPES = [
	'image/png',
	'image/jpeg',
	'image/webp',
	'image/gif',
] as const;

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

export const formSchema = z.object({
	title: z
		.string()
		.trim()
		.min(3, { message: 'Title must be at least 3 characters' })
		.max(100, { message: 'Title must be less than 100 characters' }),
	description: z
		.string()
		.trim()
		.min(10, { message: 'Description must be at least 10 characters' })
		.max(500, { message: 'Description must be less than 500 characters' }),
	category: z
		.string()
		.trim()
		.min(2, { message: 'Category must be at least 2 characters' })
		.max(60, { message: 'Category must be less than 60 characters' }),
	link: z
		.string()
		.trim()
		.optional()
		.refine(
			(val) => !val || (z.string().url().safeParse(val).success && isSafeHttpsUrl(val)),
			{ message: 'Please enter a valid HTTPS image URL' }
		),
	pitch: z
		.string()
		.trim()
		.min(20, { message: 'Pitch must be at least 20 characters' })
		.max(5000, { message: 'Pitch must be less than 5000 characters' }),
});
