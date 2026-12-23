'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useActionState, useEffect, useRef, useState } from 'react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import MDEditor from '@uiw/react-md-editor';
import { Button } from './ui/button';
import { ImagePlus, Link2, Send, UploadCloud, X } from 'lucide-react';
import { ALLOWED_IMAGE_TYPES, formSchema, MAX_IMAGE_BYTES } from '@/lib/validation';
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
	const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload');
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);
	const [pitch, setPitch] = useState('');
	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const { toast } = useToast();
	const router = useRouter();

	useEffect(() => {
		return () => {
			if (previewUrl) URL.revokeObjectURL(previewUrl);
		};
	}, [previewUrl]);

	const handleFileChange = (file: File | null) => {
		if (previewUrl) {
			URL.revokeObjectURL(previewUrl);
			setPreviewUrl(null);
		}
		if (!file) {
			setSelectedFile(null);
			return;
		}
		if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
			setErrors((prev) => ({
				...prev,
				link: 'Please select a PNG, JPG, WebP, or GIF image.',
			}));
			setSelectedFile(null);
			return;
		}
		if (file.size > MAX_IMAGE_BYTES) {
			setErrors((prev) => ({
				...prev,
				link: 'Image file size must be 4 MB or smaller.',
			}));
			setSelectedFile(null);
			return;
		}
		setErrors((prev) => {
			const next = { ...prev };
			delete next.link;
			return next;
		});
		setSelectedFile(file);
		setPreviewUrl(URL.createObjectURL(file));
	};

	const clearFile = () => {
		handleFileChange(null);
		if (fileInputRef.current) fileInputRef.current.value = '';
	};

	const handleFormSubmit = async (prevState: { error: string; status: string }, formData: FormData) => {
		setErrors({});
		try {
			const linkVal = imageMode === 'url' ? String(formData.get('link') ?? '').trim() : '';
			const hasFile = imageMode === 'upload' && selectedFile && selectedFile.size > 0;

			if (!hasFile && !linkVal) {
				setErrors({
					link:
						imageMode === 'upload'
							? 'Please upload a logo or preview image (PNG, JPG, WebP, or GIF).'
							: 'Please paste a valid HTTPS image URL.',
				});
				toast({
					title: 'Image required',
					description: 'Upload an image file or paste an HTTPS URL before publishing.',
					variant: 'destructive',
				});
				return {
					...prevState,
					error: 'Image required',
					status: 'ERROR',
				};
			}

			const formValues = {
				title: String(formData.get('title') ?? ''),
				description: String(formData.get('description') ?? ''),
				category: String(formData.get('category') ?? ''),
				link: linkVal,
				pitch,
			};

			await formSchema.parseAsync(formValues);

			if (hasFile && selectedFile) {
				formData.set('imageFile', selectedFile);
				formData.delete('link');
			} else {
				formData.delete('imageFile');
				formData.set('link', linkVal);
			}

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
				<div className='flex flex-wrap items-center justify-between gap-2 mb-2'>
					<label htmlFor={imageMode === 'upload' ? 'imageFile' : 'link'} className='startup-form_label !mb-0'>
						Logo or Preview Image
					</label>
					<div className='inline-flex rounded-full border border-slate-300 bg-slate-100 p-0.5 text-xs font-semibold'>
						<button
							type='button'
							onClick={() => setImageMode('upload')}
							className={`inline-flex items-center gap-1 px-3 py-1 rounded-full transition-colors ${
								imageMode === 'upload'
									? 'bg-slate-900 text-white'
									: 'text-slate-600 hover:text-slate-900'
							}`}
						>
							<UploadCloud className='size-3.5' />
							Upload File
						</button>
						<button
							type='button'
							onClick={() => setImageMode('url')}
							className={`inline-flex items-center gap-1 px-3 py-1 rounded-full transition-colors ${
								imageMode === 'url'
									? 'bg-slate-900 text-white'
									: 'text-slate-600 hover:text-slate-900'
							}`}
						>
							<Link2 className='size-3.5' />
							Image URL
						</button>
					</div>
				</div>

				{imageMode === 'upload' ? (
					<div className='space-y-3'>
						<input
							ref={fileInputRef}
							id='imageFile'
							name='imageFile'
							type='file'
							accept='image/png,image/jpeg,image/webp,image/gif'
							onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
							className='sr-only'
						/>

						{previewUrl && selectedFile ? (
							<div className='relative rounded-xl border-2 border-slate-900 bg-slate-50 p-4 flex flex-col sm:flex-row items-center gap-4'>
								<img
									src={previewUrl}
									alt='Selected preview'
									className='h-28 w-40 object-contain rounded-lg bg-white border border-slate-200 p-1.5 shrink-0'
								/>
								<div className='flex-1 min-w-0 text-center sm:text-left'>
									<p className='text-sm font-bold text-slate-900 truncate'>
										{selectedFile.name}
									</p>
									<p className='text-xs text-slate-500 mt-0.5'>
										{(selectedFile.size / 1024).toFixed(0)} KB · Stored permanently on Sanity CDN
									</p>
									<div className='mt-3 flex flex-wrap justify-center sm:justify-start gap-2'>
										<button
											type='button'
											onClick={() => fileInputRef.current?.click()}
											className='px-3 py-1 rounded-full text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-slate-800'
										>
											Replace
										</button>
										<button
											type='button'
											onClick={clearFile}
											className='inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border border-red-200 bg-red-50 hover:bg-red-100 text-red-700'
										>
											<X className='size-3' />
											Remove
										</button>
									</div>
								</div>
							</div>
						) : (
							<label
								htmlFor='imageFile'
								onDragOver={(e) => e.preventDefault()}
								onDrop={(e) => {
									e.preventDefault();
									const dropped = e.dataTransfer.files?.[0] ?? null;
									handleFileChange(dropped);
								}}
								className='flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 hover:border-primary bg-slate-50 hover:bg-blue-50/40 px-6 py-8 text-center cursor-pointer transition-colors'
							>
								<ImagePlus className='size-7 text-primary' />
								<p className='text-sm font-bold text-slate-800'>
									Click to upload or drag and drop an image
								</p>
								<p className='text-xs text-slate-500'>
									PNG, JPG, WebP, or GIF up to 4 MB (permanently hosted on Sanity CDN)
								</p>
							</label>
						)}
					</div>
				) : (
					<Input
						id='link'
						name='link'
						type='url'
						className='startup-form_input'
						placeholder='https://example.com/startup-preview.png'
					/>
				)}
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
