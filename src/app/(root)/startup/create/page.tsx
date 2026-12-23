import type { Metadata } from 'next';
import StartupForm from '@/components/StartupForm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import React from 'react';
import { auth } from '~/auth';

export const metadata: Metadata = {
	title: 'Submit Your Startup',
	description: 'Publish your startup idea and pitch deck notes on Igniter.',
};

const page = async () => {
	const session = await auth();

	if (!session) redirect('/');

	return (
		<>
			<section className='hero_container !py-10 sm:!py-12'>
				<div className='w-full max-w-3xl mb-4'>
					<Link
						href='/'
						className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs font-bold transition-colors'
					>
						<ArrowLeft className='size-3.5' />
						Back to Directory
					</Link>
				</div>
				<h1 className='heading !mt-0 !text-[32px] sm:!text-[42px]'>Submit Your Startup</h1>
				<p className='sub-heading'>
					Share what you are building, who it helps, and why it matters.
				</p>
			</section>

			<div className='px-4 sm:px-6'>
				<StartupForm />
			</div>
		</>
	);
};

export default page;
