import Image from 'next/image';
import Link from 'next/link';

const Footer = () => {
	return (
		<footer className='mt-12 border-t-2 border-slate-900 bg-white font-work-sans'>
			<div className='max-w-7xl mx-auto px-5 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6'>
				<div className='space-y-2 max-w-md'>
					<Link href='/' className='inline-flex items-center' aria-label='Igniter home'>
						<Image
							src='/logo.png'
							alt='Igniter'
							width={110}
							height={28}
							className='h-6 w-auto'
						/>
					</Link>
					<p className='text-sm text-slate-600 leading-relaxed'>
						A curated startup pitch directory built with Next.js 15, Sanity CMS, Tailwind CSS, and GitHub authentication.
					</p>
				</div>

				<div className='flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-slate-700'>
					<Link href='/' className='hover:text-primary transition-colors'>
						Directory
					</Link>
					<Link href='/startup/create' className='hover:text-primary transition-colors'>
						Submit Pitch
					</Link>
					<a
						href='https://bykristianto.my.id/'
						target='_blank'
						rel='noopener noreferrer'
						className='hover:text-primary transition-colors'
					>
						Built by Kristianto
					</a>
				</div>
			</div>
		</footer>
	);
};

export default Footer;
