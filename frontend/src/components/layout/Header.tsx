'use client';

import { Bell, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/auth';

interface HeaderProps {
    title: string;
    subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
    const { user } = useAuth();
    const t = useTranslations('common');

    return (
        <header className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
                    {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
                </div>

                <div className="flex items-center gap-4">
                    {/* Search */}
                    <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl">
                        <Search className="w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder={t('search')}
                            className="bg-transparent border-none focus:outline-none text-sm w-48"
                        />
                    </div>

                    {/* Notifications */}
                    <button className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
                        <Bell className="w-6 h-6" />
                        <span className="absolute top-1 end-1 w-2 h-2 bg-red-500 rounded-full" />
                    </button>

                    {/* User avatar */}
                    <div className="hidden md:flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold shadow-lg shadow-emerald-500/30">
                            {user?.full_name?.charAt(0) || 'U'}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
