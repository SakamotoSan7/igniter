import type { Metadata } from 'next';
import { StartupCardSkeleton } from '@/components/StartupCard';
import UserStartups from '@/components/UserStartups';
import { client } from '@/sanity/lib/client';
import { AUTHOR_BY_ID_QUERY } from '@/sanity/lib/queries';
import { getInitials } from '@/lib/utils';
import { notFound } from 'next/navigation';
import React, { Suspense } from 'react';
import { auth } from '~/auth';

export const experimental_ppr = true;

export async function generateMetadata({
	params,
}: {
	params: Promise<{ id: string }>;
}): Promise<Metadata> {
	const id = (await params).id;
	const user = await client.fetch(AUTHOR_BY_ID_QUERY, { id });
	if (!user) return { title: 'Founder Not Found' };
	return {
		title: `${user.name} (@${user.username})`,
		description: user.bio || `View startup pitches published by ${user.name} on Igniter.`,
	};
}

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
	const id = (await params).id;
	const [session, user] = await Promise.all([
		auth(),
		client.fetch(AUTHOR_BY_ID_QUERY, { id }),
	]);

	if (!user) notFound();

	return (
		<section className='profile_container'>
			<div className='profile_card'>
				<div className='profile_title'>
					<h1 className='text-24-black text-center uppercase line-clamp-1'>
						{user.name}
					</h1>
				</div>

				{user.image ? (
					/* eslint-disable-next-line @next/next/no-img-element */
					<img
						src={user.image}
						alt={`${user.name} avatar`}
						width={180}
						height={180}
						className='profile_image size-[180px]'
					/>
				) : (
					<div className='size-[180px] rounded-full bg-white text-slate-900 border-2 border-slate-900 flex items-center justify-center font-black text-4xl'>
						{getInitials(user.name)}
					</div>
				)}

				<p className='text-30-extrabold mt-5 text-center'>@{user?.username}</p>
				{user?.bio && (
					<p className='text-14-normal mt-2 text-center leading-relaxed'>{user.bio}</p>
				)}
			</div>

			<div className='flex flex-1 flex-col gap-5'>
				<h2 className='text-30-bold'>
					{session?.id === id ? 'Your Startups' : `${user?.name || 'Founder'}'s Startups`}
				</h2>

				<ul className='card_grid-sm'>
					<Suspense fallback={<StartupCardSkeleton />}>
						<UserStartups id={id} />
					</Suspense>
				</ul>
			</div>
		</section>
	);
};

export default page;
