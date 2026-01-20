'use client';

import { redirect } from 'next/navigation';
import { useEffect } from 'react';
import { defaultLocale } from '@/lib/locales';

export default function RootPage() {
  useEffect(() => {
    redirect(`/${defaultLocale}/dashboard`);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
    </div>
  );
}
