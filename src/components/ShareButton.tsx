'use client';

import { useState } from 'react';
import { Check, Link2 } from 'lucide-react';

export default function ShareButton() {
	const [copied, setCopied] = useState(false);

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(window.location.href);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1800);
		} catch {
			// Clipboard unavailable
		}
	};

	return (
		<button
			type='button'
			onClick={() => void handleCopy()}
			className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border-2 border-slate-900 text-xs sm:text-sm font-bold shadow-100 transition-colors cursor-pointer ${
				copied
					? 'bg-emerald-400 text-slate-950'
					: 'bg-white hover:bg-secondary text-slate-900'
			}`}
		>
			{copied ? <Check className='size-4' /> : <Link2 className='size-4' />}
			<span>{copied ? 'Link Copied' : 'Share'}</span>
		</button>
	);
}
