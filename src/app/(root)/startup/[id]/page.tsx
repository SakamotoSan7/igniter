import type { Metadata } from 'next';
import { formatDate, getInitials } from '@/lib/utils';
import { client } from '@/sanity/lib/client';
import {
	PLAYLIST_BY_SLUG_QUERY,
	STARTUP_BY_ID_QUERY,
} from '@/sanity/lib/queries';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import React, { Suspense } from 'react';
import markdownit from 'markdown-it';
import { Skeleton } from '@/components/ui/skeleton';
import View from '@/components/View';
import ShareButton from '@/components/ShareButton';
import StartupHeroImage from '@/components/StartupHeroImage';
import StartupCard, { StartupCardType } from '@/components/StartupCard';
import { resolveStartupImage, resolveStartupImageMeta } from '@/lib/startup-images';

// Disable raw HTML in Markdown to prevent stored XSS
const md = markdownit({
	html: false,
	linkify: true,
	typographer: true,
});

export async function generateMetadata({
	params,
}: {
	params: Promise<{ id: string }>;
}): Promise<Metadata> {
	const id = (await params).id;
	const post = await client.fetch(STARTUP_BY_ID_QUERY, { id });
	if (!post) {
		return { title: 'Startup Not Found' };
	}
	const ogImage = resolveStartupImage(post._id, post.image);
	return {
		title: post.title,
		description: post.description || 'Explore this startup pitch on Igniter.',
		openGraph: {
			title: `${post.title} | Igniter`,
			description: post.description || 'Explore this startup pitch on Igniter.',
			images: ogImage ? [{ url: ogImage, alt: post.title }] : undefined,
		},
		twitter: {
			card: 'summary_large_image',
			title: `${post.title} | Igniter`,
			description: post.description || 'Explore this startup pitch on Igniter.',
			images: ogImage ? [ogImage] : undefined,
		},
	};
}

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
	const id = (await params).id;

	const [post, playlist] = await Promise.all([
		client.fetch(STARTUP_BY_ID_QUERY, { id }),
		client.fetch(PLAYLIST_BY_SLUG_QUERY, { slug: 'editor-picks' }),
	]);

	if (!post) return notFound();

	const editorPosts: StartupCardType[] = (playlist?.select ?? []).filter(
		(item: StartupCardType | null | undefined): item is StartupCardType =>
			Boolean(item && item._id && item._id !== post._id)
	);

	const parsedContent = md.render(post?.pitch || '');
	const categoryHref = post.category ? `/?query=${encodeURIComponent(post.category)}` : '/';

	return (
		<>
			<section className='hero_container !py-10 sm:!py-14'>
				<div className='w-full max-w-4xl flex flex-wrap items-center justify-between gap-3 mb-5'>
					<Link
						href='/'
						className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs font-bold transition-colors'
					>
						<ArrowLeft className='size-3.5' />
						All Startups
					</Link>

					<span className='tag'>{formatDate(post._createdAt)}</span>
				</div>

				<h1 className='heading !mt-0'>{post.title}</h1>
				<p className='sub-heading'>{post.description}</p>
			</section>

			<section className='section_container'>
				{(() => {
					const heroMeta = resolveStartupImageMeta(post._id, post.image);
					return (
						<StartupHeroImage
							src={heroMeta?.src ?? null}
							title={post.title || 'Startup'}
							category={post.category}
							kind={heroMeta?.kind}
							bg={heroMeta?.bg}
						/>
					);
				})()}

				<div className='mt-8 max-w-4xl mx-auto bg-white rounded-2xl border-2 border-slate-900 shadow-200 p-6 sm:p-8 space-y-6'>
					<div className='flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200'>
						<Link
							className='flex gap-3 items-center group'
							href={`/user/${post.author?._id}`}
						>
							{post.author?.image ? (
								/* eslint-disable-next-line @next/next/no-img-element */
								<img
									src={post.author.image}
									alt={post.author?.name || 'Founder avatar'}
									width={52}
									height={52}
									className='size-[52px] rounded-full object-cover border-2 border-slate-900 bg-slate-100 shrink-0'
								/>
							) : (
								<span className='size-[52px] rounded-full bg-slate-900 text-white font-bold flex items-center justify-center shrink-0'>
									{getInitials(post.author?.name)}
								</span>
							)}

							<div>
								<p className='text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-primary transition-colors'>
									{post.author?.name || 'Founder'}
								</p>
								{post.author?.username && (
									<p className='text-xs sm:text-sm font-medium text-slate-500'>
										@{post.author.username}
									</p>
								)}
							</div>
						</Link>

						<div className='flex flex-wrap items-center gap-2'>
							{post.category && (
								<Link href={categoryHref} className='category-tag'>
									{post.category}
								</Link>
							)}
							<Suspense
								fallback={<Skeleton className='h-8 w-24 rounded-full bg-slate-200' />}
							>
								<View id={id} />
							</Suspense>
							<ShareButton />
						</div>
					</div>

					<div className='space-y-4'>
						<h2 className='text-30-bold'>Pitch Details</h2>

						{parsedContent ? (
							<article
								className='prose prose-slate max-w-none font-work-sans break-words prose-headings:font-extrabold prose-headings:tracking-tight prose-a:text-primary'
								dangerouslySetInnerHTML={{ __html: parsedContent }}
							/>
						) : (
							<p className='no-result'>No pitch details provided yet.</p>
						)}
					</div>
				</div>

				{editorPosts.length > 0 && (
					<div className='max-w-7xl mx-auto mt-14 pt-10 border-t border-dashed border-slate-300'>
						<div className='flex items-center justify-between gap-3 mb-6'>
							<h2 className='text-30-semibold'>More Editor Picks</h2>
							<Link
								href='/'
								className='text-sm font-bold text-primary hover:underline'
							>
								Browse all →
							</Link>
						</div>

						<ul className='card_grid'>
							{editorPosts.slice(0, 3).map((editorPost: StartupCardType) => (
								<StartupCard key={editorPost._id} post={editorPost} />
							))}
						</ul>
					</div>
				)}
			</section>
		</>
	);
};

export default page;
