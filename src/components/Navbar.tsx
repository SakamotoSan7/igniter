import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { auth, signIn, signOut } from '~/auth';
import { BadgePlus, LogOut } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { getInitials } from '@/lib/utils';

const Navbar = async () => {
	const session = await auth();

	return (
		<header className='sticky top-0 z-40 px-4 sm:px-6 py-3 bg-white/95 backdrop-blur-sm border-b-2 border-slate-900 font-work-sans'>
			<nav className='max-w-7xl mx-auto flex items-center justify-between gap-4'>
				<Link
					href='/'
					className='shrink-0 inline-flex items-center focus-visible:rounded-md'
					aria-label='Igniter home'
				>
					<Image
						src='/logo.png'
						alt='Igniter'
						width={126}
						height={32}
						priority
						className='h-7 w-auto sm:h-8'
					/>
				</Link>

				<div className='flex items-center gap-2.5 sm:gap-3 text-slate-900'>
					{session && session?.user ? (
						<>
							<Link
								href='/startup/create'
								className='inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-primary hover:bg-primary-deep text-white border-2 border-slate-900 text-xs sm:text-sm font-bold shadow-100 hover:-translate-y-0.5 transition-[transform,background-color]'
							>
								<BadgePlus className='size-4 shrink-0' />
								<span className='max-sm:sr-only'>Submit Pitch</span>
							</Link>

							<form
								action={async () => {
									'use server';
									await signOut({ redirectTo: '/' });
								}}
							>
								<button
									type='submit'
									className='inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-100 hover:bg-red-50 text-slate-800 hover:text-red-700 border border-slate-300 hover:border-red-300 text-xs sm:text-sm font-semibold transition-colors cursor-pointer'
								>
									<LogOut className='size-4 shrink-0' />
									<span className='max-sm:sr-only'>Logout</span>
								</button>
							</form>

							<Link
								className='flex items-center gap-2 rounded-full border-2 border-slate-900 bg-white hover:bg-blue-50 pl-1 pr-1 sm:pr-3 py-0.5 text-sm font-bold text-slate-900 transition-colors'
								href={`/user/${session?.id}`}
								title={session?.user?.name || 'Profile'}
							>
								<Avatar className='size-8 border border-slate-300'>
									<AvatarImage
										src={session?.user?.image || ''}
										alt={session?.user?.name || 'User avatar'}
									/>
									<AvatarFallback className='text-xs font-bold bg-primary text-white'>
										{getInitials(session?.user?.name)}
									</AvatarFallback>
								</Avatar>
								<span className='max-sm:hidden max-w-[140px] truncate'>
									{session?.user?.name}
								</span>
							</Link>
						</>
					) : (
						<form
							action={async () => {
								'use server';
								await signIn('github');
							}}
						>
							<button
								type='submit'
								className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 hover:bg-primary text-white border-2 border-slate-900 text-xs sm:text-sm font-bold shadow-100 hover:-translate-y-0.5 transition-[transform,background-color] cursor-pointer'
							>
								<span>Sign in with GitHub</span>
							</button>
						</form>
					)}
				</div>
			</nav>
		</header>
	);
};

export default Navbar;
