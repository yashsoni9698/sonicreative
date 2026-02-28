import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'SonicCreative - Freelancer Dashboard',
  description: 'Freelancer Work & Delivery Management System',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-gray-100 dark:bg-gray-900 font-sans">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
