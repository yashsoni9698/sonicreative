'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  HomeIcon, BriefcaseIcon, ClipboardDocumentListIcon,
  DocumentTextIcon, PhotoIcon, CurrencyRupeeIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const navItems = [
  { href: '/dashboard', icon: HomeIcon, label: 'Dashboard' },
  { href: '/design-work', icon: BriefcaseIcon, label: 'Design Work' },
  { href: '/personal-tasks', icon: ClipboardDocumentListIcon, label: 'Personal Tasks' },
  { href: '/invoices', icon: DocumentTextIcon, label: 'Invoices' },
  { href: '/archive', icon: PhotoIcon, label: 'Archive' },
  { href: '/profit', icon: CurrencyRupeeIcon, label: 'Profit' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    toast.success('Logged out');
    router.push('/login');
  };

  return (
    <aside className="w-64 min-h-screen bg-white dark:bg-gray-800 shadow-md flex flex-col">
      <div className="p-6 border-b dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-sm">SC</span>
          </div>
          <div>
            <h1 className="font-bold text-gray-900 dark:text-white">SonicCreative</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Freelancer Dashboard</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
              pathname === href
                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="font-medium text-sm">{label}</span>
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t dark:border-gray-700">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <ArrowRightOnRectangleIcon className="w-5 h-5" />
          <span className="font-medium text-sm">Logout</span>
        </button>
      </div>
    </aside>
  );
}
