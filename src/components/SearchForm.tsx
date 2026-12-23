import React from 'react';
import Form from 'next/form';
import SearchFormReset from './SearchFormReset';
import { Search } from 'lucide-react';

const SearchForm = ({ query }: { query?: string }) => {
	return (
		<Form action='/' scroll={false} className='search-form'>
			<input
				name='query'
				defaultValue={query}
				placeholder='Search startups by name, category, or founder...'
				aria-label='Search startups'
				className='search-input'
			/>

			<div className='flex items-center gap-1.5 shrink-0'>
				{query && <SearchFormReset />}

				<button
					type='submit'
					className='search-btn'
					aria-label='Search startups'
				>
					<Search className='size-5' />
				</button>
			</div>
		</Form>
	);
};

export default SearchForm;
