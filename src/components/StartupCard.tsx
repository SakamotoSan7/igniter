'use client';

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { cn, formatDate, getInitials } from '@/lib/utils';
import { resolveStartupImageMeta } from '@/lib/startup-images';
import { ArrowUpRight, EyeIcon } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { Button } from './ui/button';
import { numberFormatting } from '@/lib/formatViews';
import { Skeleton } from './ui/skeleton';

export interface StartupCardType {
	_id: string;
	_createdAt: string;
	title?: string | null;
	slug?: { current?: string } | null;
	description?: string | null;
	category?: string | null;
	image?: string | null;
	views?: number | null;
	author?: {
		_id: string;
		name?: string | null;
		image?: string | null;
		bio?: string | null;
	} | null;
}

const StartupCard = ({ post }: { post: StartupCardType }) => {
	const { _createdAt, views, author, _id, description, image, category, title } = post;

	const imageMeta = resolveStartupImageMeta(_id, image);
	const resolvedImage = imageMeta?.src ?? null;
	const imgRef = useRef<HTMLImageElement | null>(null);
	const avatarRef = useRef<HTMLImageElement | null>(null);

	const [imgFailed, setImgFailed] = useState(!resolvedImage);
	const [avatarFailed, setAvatarFailed] = useState(!author?.image);
	const safeCategoryHref = category ? `/?query=${encodeURIComponent(category)}` : '/';

	// Catch images that already failed during SSR before React hydrated onError
	useEffect(() => {
		setImgFailed(!resolvedImage);
		const el = imgRef.current;
		if (el && el.complete && el.naturalWidth === 0) {
			setImgFailed(true);
		}
	}, [resolvedImage]);

	useEffect(() => {
		setAvatarFailed(!author?.image);
		const el = avatarRef.current;
		if (el && el.complete && el.naturalWidth === 0) {
			setAvatarFailed(true);
		}
	}, [author?.image]);

	const isPhoto = imageMeta?.kind === 'photo';
	const isPoster = imageMeta?.kind === 'poster';
	const frameBg = imageMeta?.bg ?? '#ffffff';

	return (
		<li className='startup-card group'>
			{/* Thumbnail Frame: photos fill edge-to-edge, posters match their backdrop, logos breathe on white */}
			<Link
				href={`/startup/${_id}`}
				style={imgFailed || !resolvedImage ? undefined : { backgroundColor: frameBg }}
				className='relative block h-[176px] w-full bg-white border-b border-slate-200 overflow-hidden'
				aria-label={`View ${title || 'startup'} details`}
			>
				{imgFailed || !resolvedImage ? (
					<div className='w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 text-slate-700 p-4 text-center'>
						<span className='size-14 rounded-2xl bg-primary text-white border-2 border-slate-900 shadow-100 flex items-center justify-center font-black text-xl tracking-tight'>
							{getInitials(title)}
						</span>
						<span className='mt-2.5 text-xs font-bold text-slate-500 uppercase tracking-wider line-clamp-1'>
							{category || 'Startup'}
						</span>
					</div>
				) : (
					<img
						ref={imgRef}
						src={resolvedImage}
						alt={title ? `${title} logo or preview` : 'Startup preview'}
						loading='lazy'
						decoding='async'
						onError={() => setImgFailed(true)}
						style={
							isPhoto && imageMeta?.objectPosition
								? { objectPosition: imageMeta.objectPosition }
								: undefined
						}
						className={cn(
							'w-full h-full transition-transform duration-200 group-hover:scale-[1.03]',
							isPhoto
								? 'object-cover'
								: isPoster
									? 'object-contain p-1.5'
									: 'object-contain p-4'
						)}
					/>
				)}

				<span className='absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 border border-slate-300 text-xs font-bold text-slate-800 tabular-nums shadow-xs'>
					<EyeIcon className='size-3.5 text-primary' />
					{numberFormatting(views as number)}
				</span>
			</Link>

			{/* Card Content Body */}
			<div className='p-5 flex-1 flex flex-col justify-between gap-4'>
				<div className='space-y-3'>
					<div className='flex items-center justify-between gap-2'>
						<Link
							href={`/user/${author?._id}`}
							className='inline-flex items-center gap-2 min-w-0 group/author'
						>
							{avatarFailed ? (
								<span className='size-7 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0'>
									{getInitials(author?.name)}
								</span>
							) : (
								<img
									ref={avatarRef}
									src={author?.image || undefined}
									alt={author?.name || 'Founder avatar'}
									width={28}
									height={28}
									onError={() => setAvatarFailed(true)}
									className='size-7 rounded-full object-cover border border-slate-300 shrink-0'
								/>
							)}
							<span className='text-xs font-semibold text-slate-700 group-hover/author:text-primary truncate transition-colors'>
								{author?.name || 'Founder'}
							</span>
						</Link>

						<span className='startup-card_date shrink-0'>
							{formatDate(_createdAt)}
						</span>
					</div>

					<Link href={`/startup/${_id}`} className='block space-y-1.5'>
						<h3 className='text-26-semibold line-clamp-1 group-hover:text-primary transition-colors'>
							{title}
						</h3>
						<p className='startup-card_desc'>{description}</p>
					</Link>
				</div>

				<div className='pt-3 border-t border-slate-100 flex items-center justify-between gap-3'>
					<Link
						href={safeCategoryHref}
						className='category-tag text-xs truncate max-w-[60%]'
					>
						{category || 'Startup'}
					</Link>

					<Button className='startup-card_btn shrink-0' asChild>
						<Link href={`/startup/${_id}`} className='inline-flex items-center gap-1'>
							<span>Details</span>
							<ArrowUpRight className='size-3.5' />
						</Link>
					</Button>
				</div>
			</div>
		</li>
	);
};

export const StartupCardSkeleton = () => (
	<>
		{[0, 1, 2].map((i: number) => (
			<li key={cn('skeleton', i)}>
				<Skeleton className='startup-card_skeleton' />
			</li>
		))}
	</>
);

export default StartupCard;
