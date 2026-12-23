'use server';

import { auth } from '~/auth';
import { parseServerActionResponse } from './utils';
import { formSchema } from './validation';
import slugify from 'slugify';
import { writeClient } from '@/sanity/lib/write-client';
import { revalidatePath } from 'next/cache';

export const createPitch = async (_state: unknown, form: FormData, pitch: string) => {
	const session = await auth();

	if (!session?.id) {
		return parseServerActionResponse({
			error: 'Please sign in with GitHub before submitting a pitch.',
			status: 'ERROR',
		});
	}

	const rawValues = {
		title: String(form.get('title') ?? ''),
		description: String(form.get('description') ?? ''),
		category: String(form.get('category') ?? ''),
		link: String(form.get('link') ?? ''),
		pitch: String(pitch ?? ''),
	};

	const parsed = await formSchema.safeParseAsync(rawValues);
	if (!parsed.success) {
		const firstError = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
		return parseServerActionResponse({
			error: firstError || 'Invalid form data. Please check your inputs.',
			status: 'ERROR',
		});
	}

	const { title, description, category, link } = parsed.data;
	const slug = `${slugify(title, { lower: true, strict: true }) || 'startup'}-${Date.now().toString(36).slice(-4)}`;

	try {
		const startup = {
			title,
			description,
			category,
			image: link,
			views: 0,
			slug: {
				_type: 'slug',
				current: slug,
			},
			author: {
				_type: 'reference',
				_ref: session.id,
			},
			pitch: parsed.data.pitch,
		};

		const result = await writeClient.create({
			_type: 'startup',
			...startup,
		});

		revalidatePath('/');
		revalidatePath(`/user/${session.id}`);

		return parseServerActionResponse({
			...result,
			error: '',
			status: 'SUCCESS',
		});
	} catch (error) {
		console.error('[createPitch]', error);

		return parseServerActionResponse({
			error: 'Unable to publish your pitch right now. Please try again.',
			status: 'ERROR',
		});
	}
};
