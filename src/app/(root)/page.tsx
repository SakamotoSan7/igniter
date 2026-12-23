import Link from 'next/link';
import SearchForm from '@/components/SearchForm';
import StartupCard, { StartupCardType } from '@/components/StartupCard';
import { client } from '@/sanity/lib/client';
import { ALL_CATEGORIES_QUERY, STARTUPS_QUERY } from '@/sanity/lib/queries';
import { Compass, PlusCircle, Sparkles } from 'lucide-react';

export const revalidate = 60;

export default async function Home({
	searchParams,
}: {
	searchParams: Promise<{ query?: string }>;
}) {
	const rawQuery = (await searchParams).query?.trim() ?? '';
	const params = { search: rawQuery || null };

	const [posts, rawCategories] = await Promise.all([
		client.fetch(STARTUPS_QUERY, params),
		client.fetch(ALL_CATEGORIES_QUERY),
	]);

	const categories: string[] = Array.isArray(rawCategories)
		? rawCategories.filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
		: [];

	const countLabel = `${posts?.length ?? 0} ${(posts?.length ?? 0) === 1 ? 'Startup' : 'Startups'}`;

	return (
		<>
			<section className='hero_container'>
				<span className='tag'>
					<Sparkles className='size-3.5' />
					Startup Pitch Directory
				</span>

				<h1 className='heading'>
					Pitch Your Startup.
					<br />
					Get Discovered Fast.
				</h1>

				<p className='sub-heading'>
					Share early-stage ideas, browse real founder pitches by category, and publish your concept in minutes.
				</p>

				<SearchForm query={rawQuery} />

				{categories.length > 0 && (
					<div className='mt-5 flex flex-wrap items-center justify-center gap-2 max-w-3xl'>
						<Link
							href='/'
							className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
								!rawQuery
									? 'bg-secondary text-slate-900 border-slate-900 shadow-100'
									: 'bg-white/15 hover:bg-white/25 text-white border-white/30'
							}`}
						>
							All
						</Link>
						{categories.map((cat) => {
							const active = rawQuery.toLowerCase() === cat.toLowerCase();
							return (
								<Link
									key={cat}
									href={`/?query=${encodeURIComponent(cat)}`}
									className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
										active
											? 'bg-secondary text-slate-900 border-slate-900 shadow-100'
											: 'bg-white/15 hover:bg-white/25 text-white border-white/30'
									}`}
								>
									{cat}
								</Link>
							);
						})}
					</div>
				)}
			</section>

			<section className='section_container'>
				<div className='flex flex-wrap items-center justify-between gap-3'>
					<div className='flex flex-wrap items-center gap-3'>
						<h2 className='text-30-semibold'>
							{rawQuery ? `Results for "${rawQuery}"` : 'Featured Startups'}
						</h2>
						<span className='px-2.5 py-1 rounded-full bg-slate-200/80 text-slate-800 text-xs font-bold tabular-nums'>
							{countLabel}
						</span>
					</div>

					<div className='flex items-center gap-2'>
						{rawQuery && (
							<Link
								href='/'
								className='px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 transition-colors'
							>
								Reset Filter
							</Link>
						)}
						<Link
							href='/startup/create'
							className='inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-secondary border-2 border-slate-900 text-xs font-bold text-slate-900 shadow-100 transition-colors'
						>
							<PlusCircle className='size-3.5' />
							Submit Yours
						</Link>
					</div>
				</div>

				{posts?.length > 0 ? (
					<ul className='mt-7 card_grid'>
						{posts.map((post: StartupCardType) => (
							<StartupCard key={post?._id} post={post} />
						))}
					</ul>
				) : (
					<div className='mt-8 max-w-xl mx-auto rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center space-y-3'>
						<div className='mx-auto size-12 rounded-2xl bg-blue-50 text-primary border border-blue-200 flex items-center justify-center'>
							<Compass className='size-6' />
						</div>
						<h3 className='text-lg font-extrabold text-slate-900'>
							No startups matched {rawQuery ? `"${rawQuery}"` : 'this view'}
						</h3>
						<p className='text-sm text-slate-600'>
							Try a broader keyword, clear the category filter, or publish the first pitch in this space.
						</p>
						<div className='pt-2 flex flex-wrap items-center justify-center gap-2'>
							<Link
								href='/'
								className='px-4 py-2 rounded-full bg-slate-900 hover:bg-primary text-white text-xs font-bold transition-colors'
							>
								View All Startups
							</Link>
							<Link
								href='/startup/create'
								className='px-4 py-2 rounded-full bg-secondary text-slate-900 border-2 border-slate-900 text-xs font-bold shadow-100'
							>
								Submit a Pitch
							</Link>
						</div>
					</div>
				)}
			</section>
		</>
	);
}
