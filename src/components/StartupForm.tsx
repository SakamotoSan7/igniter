'use client';

import React, { useActionState, useState } from 'react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import MDEditor from '@uiw/react-md-editor';
import { Button } from './ui/button';
import { Send } from 'lucide-react';
import { formSchema } from '@/lib/validation';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { createPitch } from '@/lib/action';

const SUGGESTED_CATEGORIES = [
	'AI & SaaS',
	'Agriculture & Technology',
	'Education',
	'Health & Technology',
	'Environment & Technology',
	'Food & Technology',
	'Fintech',
];

const StartupForm = () => {
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [categoryValue, setCategoryValue] = useState('');
	const [pitch, setPitch] = useState('');
	const { toast } = useToast();
	const router = useRouter();

	const handleFormSubmit = async (prevState: { error: string; status: string }, formData: FormData) => {
		setErrors({});
		try {
			const formValues = {
				title: String(formData.get('title') ?? ''),
				description: String(formData.get('description') ?? ''),
				category: String(formData.get('category') ?? ''),
				link: String(formData.get('link') ?? ''),
				pitch,
			};

			await formSchema.parseAsync(formValues);

			const result = await createPitch(prevState, formData, pitch);

			if (result.status === 'SUCCESS') {
				toast({
					title: 'Pitch published',
					description: 'Your startup pitch is now live on Igniter.',
				});

				router.push(`/startup/${result._id}`);
				return result;
			}

			toast({
				title: 'Could not publish pitch',
				description: result.error || 'Please try again.',
				variant: 'destructive',
			});
			return result;
		} catch (error) {
			if (error instanceof z.ZodError) {
				const fieldErrors = error.flatten().fieldErrors;
				const firstMessages: Record<string, string> = {};
				for (const [key, list] of Object.entries(fieldErrors)) {
					if (list && list[0]) firstMessages[key] = list[0];
				}
				setErrors(firstMessages);

				toast({
					title: 'Please review the highlighted fields',
					description: 'Some fields need attention before publishing.',
					variant: 'destructive',
				});

				return {
					...prevState,
					error: 'Invalid form data',
					status: 'ERROR',
				};
			}

			toast({
				title: 'Unexpected error',
				description: 'Something went wrong while submitting your pitch.',
				variant: 'destructive',
			});
			return {
				...prevState,
				error: 'An unexpected error has occurred',
				status: 'ERROR',
			};
		}
	};

	const [, formAction, isPending] = useActionState(handleFormSubmit, {
		error: '',
		status: 'INITIAL',
	});

	return (
		<form action={formAction} className='startup-form'>
			<div>
				<label htmlFor='title' className='startup-form_label'>
					Startup Title
				</label>
				<Input
					id='title'
					name='title'
					required
					className='startup-form_input'
					placeholder='e.g. AgriSmart AI'
				/>
				{errors.title && <p className='startup-form_error'>{errors.title}</p>}
			</div>

			<div>
				<label htmlFor='description' className='startup-form_label'>
					Short Summary
				</label>
				<Textarea
					id='description'
					name='description'
					required
					className='startup-form_textarea'
					placeholder='Explain what your startup builds and who it helps in 1 to 2 sentences.'
				/>
				{errors.description && <p className='startup-form_error'>{errors.description}</p>}
			</div>

			<div>
				<label htmlFor='category' className='startup-form_label'>
					Category
				</label>
				<Input
					id='category'
					name='category'
					required
					value={categoryValue}
					onChange={(e) => setCategoryValue(e.target.value)}
					className='startup-form_input'
					placeholder='e.g. Health & Technology'
				/>
				<div className='mt-2.5 flex flex-wrap gap-1.5'>
					{SUGGESTED_CATEGORIES.map((cat) => (
						<button
							key={cat}
							type='button'
							onClick={() => setCategoryValue(cat)}
							className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
								categoryValue === cat
									? 'bg-primary text-white border-slate-900'
									: 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
							}`}
						>
							{cat}
						</button>
					))}
				</div>
				{errors.category && <p className='startup-form_error'>{errors.category}</p>}
			</div>

			<div>
				<label htmlFor='link' className='startup-form_label'>
					Logo or Preview Image URL (HTTPS)
				</label>
				<Input
					id='link'
					name='link'
					type='url'
					required
					className='startup-form_input'
					placeholder='https://example.com/startup-preview.png'
				/>
				{errors.link && <p className='startup-form_error'>{errors.link}</p>}
			</div>

			<div data-color-mode='light'>
				<div className='flex items-center justify-between mb-2'>
					<label htmlFor='pitch' className='startup-form_label !mb-0'>
						Full Pitch (Markdown)
					</label>
					<span className='text-xs font-medium text-slate-500 tabular-nums'>
						{pitch.length} / 5000
					</span>
				</div>
				<div className='startup-form_editor'>
					<MDEditor
						value={pitch}
						onChange={(value) => setPitch(value ?? '')}
						id='pitch'
						height={320}
						preview='edit'
						textareaProps={{
							placeholder:
								'Describe the problem, your solution, target users, and traction...',
						}}
						previewOptions={{
							disallowedElements: ['style', 'script'],
						}}
					/>
				</div>
				{errors.pitch && <p className='startup-form_error'>{errors.pitch}</p>}
			</div>

			<Button type='submit' className='startup-form_btn' disabled={isPending}>
				<span>{isPending ? 'Publishing...' : 'Publish Startup Pitch'}</span>
				<Send className='size-4 ml-2' />
			</Button>
		</form>
	);
};

export default StartupForm;
