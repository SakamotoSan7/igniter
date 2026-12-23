import { z } from 'zod';

function isSafeHttpsUrl(value: string): boolean {
	try {
		const parsed = new URL(value);
		return parsed.protocol === 'https:';
	} catch {
		return false;
	}
}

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
		.url({ message: 'Please enter a valid image URL' })
		.refine(isSafeHttpsUrl, { message: 'Image URL must use HTTPS' }),
	pitch: z
		.string()
		.trim()
		.min(20, { message: 'Pitch must be at least 20 characters' })
		.max(5000, { message: 'Pitch must be less than 5000 characters' }),
});
