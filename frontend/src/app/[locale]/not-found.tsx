'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Home } from 'lucide-react';

export default function NotFoundPage() {
    const t = useTranslations('notFound');

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
            <div className="max-w-md w-full text-center space-y-8">
                <div>
                    <h1 className="text-9xl font-extrabold text-emerald-600">404</h1>
                    <h2 className="mt-6 text-3xl font-bold text-gray-900 tracking-tight">
                        {t('title')}
                    </h2>
                    <p className="mt-2 text-lg text-gray-600">
                        {t('description')}
                    </p>
                </div>

                <div className="mt-8">
                    <Link href="/dashboard">
                        <Button size="lg" className="w-full sm:w-auto gap-2">
                            <Home className="w-4 h-4" />
                            {t('backHome')}
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
