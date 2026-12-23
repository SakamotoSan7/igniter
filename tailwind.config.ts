import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';
import typography from '@tailwindcss/typography';

const config: Config = {
	darkMode: ['class'],
	content: [
		'./src/pages/**/*.{js,ts,jsx,tsx,mdx}',
		'./src/components/**/*.{js,ts,jsx,tsx,mdx}',
		'./src/app/**/*.{js,ts,jsx,tsx,mdx}',
		'./src/sanity/**/*.{js,ts,jsx,tsx,mdx}',
	],
	theme: {
		extend: {
			screens: {
				xs: '475px',
			},
			colors: {
				primary: {
					'100': '#EFF6FF',
					'200': '#DBEAFE',
					DEFAULT: '#2563EB',
					deep: '#1D4ED8',
				},
				secondary: '#FCD34D',
				black: {
					'100': '#334155',
					'200': '#0F172A',
					'300': '#64748B',
					DEFAULT: '#0F172A',
				},
				white: {
					'100': '#F8FAFC',
					DEFAULT: '#FFFFFF',
				},
			},
			fontFamily: {
				'work-sans': ['var(--font-work-sans)'],
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
			},
			boxShadow: {
				100: '2px 2px 0px 0px #0F172A',
				200: '4px 4px 0px 0px #0F172A',
				300: '6px 6px 0px 0px #2563EB',
			},
		},
	},
	plugins: [tailwindcssAnimate, typography],
};

export default config;
