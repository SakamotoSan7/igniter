'use client';

import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';

const SearchFormReset = () => {
	const router = useRouter();

	const reset = () => {
		const form = document.querySelector('.search-form') as HTMLFormElement | null;
		if (form) form.reset();
		router.push('/');
	};

	return (
		<button
			type='button'
			onClick={reset}
			aria-label='Clear search'
			className='size-[42px] shrink-0 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 flex justify-center items-center transition-colors cursor-pointer'
		>
			<X className='size-4' />
		</button>
	);
};

export default SearchFormReset;
