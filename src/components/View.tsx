import React from 'react';
import { EyeIcon } from 'lucide-react';
import { client } from '@/sanity/lib/client';
import { STARTUP_VIEWS_QUERY } from '@/sanity/lib/queries';
import formatViews from '@/lib/formatViews';
import { writeClient } from '@/sanity/lib/write-client';
import { after } from 'next/server';

const View = async ({ id }: { id: string }) => {
	const data = await client
		.withConfig({ useCdn: false })
		.fetch(STARTUP_VIEWS_QUERY, { id });

	const totalViews = typeof data?.views === 'number' ? data.views : 0;

	after(async () => {
		try {
			await writeClient
				.patch(id)
				.setIfMissing({ views: 0 })
				.inc({ views: 1 })
				.commit();
		} catch (err) {
			console.error('[View] Failed to increment views:', err);
		}
	});

	return (
		<span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-300 text-xs sm:text-sm font-bold text-slate-800 tabular-nums'>
			<EyeIcon className='size-4 text-primary' />
			{formatViews(totalViews)}
		</span>
	);
};

export default View;
