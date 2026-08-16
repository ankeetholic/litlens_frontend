'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { authService } from '@/lib/api';

export default function AuthNav() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // Check if token exists
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, [pathname]); // Re-check on route change

  const handleLogout = async () => {
    await authService.deleteAccount();
    authService.logout();
  };

  if (isLoggedIn) {
    return (
      <button 
        onClick={handleLogout}
        className="text-sm font-medium text-slate-500 hover:text-red-600 transition-colors ml-4 pl-4 border-l border-slate-200"
      >
        Sign Out
      </button>
    );
  }

  return (
    <Link 
      href="/login"
      className="text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors ml-4 pl-4 border-l border-slate-200"
    >
      Sign In
    </Link>
  );
}
