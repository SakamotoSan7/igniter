import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import React from 'react';

const layout = ({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) => {
	return (
		<div className='min-h-screen flex flex-col font-work-sans bg-[#F8FAFC]'>
			<Navbar />
			<main className='flex-1'>{children}</main>
			<Footer />
		</div>
	);
};

export default layout;
