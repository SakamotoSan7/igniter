'use client';

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { getInitials } from '@/lib/utils';
import type { StartupImageMeta } from '@/lib/startup-images';

export default function StartupHeroImage({
	src,
	title,
	category,
	kind = 'logo',
	bg = '#ffffff',
}: {
	src?: string | null;
	title: string;
	category?: string | null;
	kind?: StartupImageMeta['kind'];
	bg?: string;
}) {
	const imgRef = useRef<HTMLImageElement | null>(null);
	const [failed, setFailed] = useState(!src);

	// Catch images that already failed during SSR before React hydrated onError
	useEffect(() => {
		setFailed(!src);
		const el = imgRef.current;
		if (el && el.complete && el.naturalWidth === 0) {
			setFailed(true);
		}
	}, [src]);

	if (failed || !src) {
		return (
			<div className='w-full max-w-4xl mx-auto h-[220px] sm:h-[260px] rounded-2xl border-2 border-slate-900 bg-gradient-to-br from-blue-50 to-slate-100 shadow-200 flex flex-col items-center justify-center p-6 text-center'>
				<span className='size-20 rounded-2xl bg-primary text-white border-2 border-slate-900 shadow-100 flex items-center justify-center font-black text-3xl'>
					{getInitials(title)}
				</span>
				<span className='mt-3 text-xs font-bold uppercase tracking-wider text-slate-500'>
					{category || 'Startup Pitch'}
				</span>
			</div>
		);
	}

	const isFullBleed = kind === 'photo' || kind === 'poster';

	// Photos & posters hug the ink frame edge-to-edge (zero empty white pillarboxes).
	// Wide logos keep clean breathing room inside a white framed card.
	if (isFullBleed) {
		return (
			<div
				style={{ backgroundColor: bg }}
				className='w-fit max-w-4xl mx-auto rounded-2xl border-2 border-slate-900 shadow-200 overflow-hidden'
			>
				<img
					ref={imgRef}
					src={src}
					alt={`${title} preview`}
					onError={() => setFailed(true)}
					className='block w-auto max-w-full max-h-[540px] object-contain'
				/>
			</div>
		);
	}

	return (
		<div
			style={{ backgroundColor: bg }}
			className='w-full max-w-4xl mx-auto rounded-2xl border-2 border-slate-900 shadow-200 overflow-hidden p-6 sm:p-10 flex items-center justify-center'
		>
			<img
				ref={imgRef}
				src={src}
				alt={`${title} preview`}
				onError={() => setFailed(true)}
				className='block w-auto max-w-full max-h-[340px] sm:max-h-[400px] object-contain'
			/>
		</div>
	);
}
