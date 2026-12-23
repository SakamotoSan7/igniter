import React from 'react';
import Link from 'next/link';
import StartupCard, { StartupCardType } from './StartupCard';
import { client } from '@/sanity/lib/client';
import { STARTUPS_BY_AUTHOR_QUERY } from '@/sanity/lib/queries';

const UserStartups = async ({ id }: { id: string }) => {
	const startups = await client.fetch(STARTUPS_BY_AUTHOR_QUERY, { id });

	return (
		<>
			{startups.length > 0 ? (
				startups.map((startup: StartupCardType) => (
					<StartupCard key={startup._id} post={startup} />
				))
			) : (
				<div className='sm:col-span-2 rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center space-y-3'>
					<p className='text-base font-bold text-slate-900'>No pitches published yet</p>
					<p className='text-sm text-slate-600'>
						Startups submitted by this founder will appear here.
					</p>
					<Link
						href='/startup/create'
						className='inline-flex items-center px-4 py-2 rounded-full bg-primary text-white border-2 border-slate-900 text-xs font-bold shadow-100'
					>
						Submit a Pitch
					</Link>
				</div>
			)}
		</>
	);
};

export default UserStartups;
