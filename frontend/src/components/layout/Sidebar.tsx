'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
    LayoutDashboard,
    Bell,
    MessageSquare,
    Send,
    Ticket,
    CreditCard,
    Settings,
    LogOut,
    Menu,
    X,
    Smartphone
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocale } from '@/lib/locale';
import { cn } from '@/lib/utils';

export function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const { locale } = useLocale();
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const t = useTranslations('nav');

    // Helper to create locale-prefixed links
    const link = (path: string) => `/${locale}${path}`;

    // Check if current path matches (ignoring locale prefix)
    const isActive = (href: string) => {
        const pathWithoutLocale = pathname.replace(/^\/(fr|en|ar)/, '');
        return pathWithoutLocale === href || pathWithoutLocale.startsWith(href + '/');
    };

    const navigation = [
        { name: t('dashboard'), href: '/dashboard', icon: LayoutDashboard },
        { name: t('reminders'), href: '/reminders', icon: Bell },
        { name: t('whatsapp'), href: '/whatsapp', icon: Smartphone },
        { name: t('messages'), href: '/messages', icon: Send },
        { name: t('tickets'), href: '/tickets', icon: Ticket },
        { name: t('subscription'), href: '/subscription', icon: CreditCard },
        { name: t('settings'), href: '/settings', icon: Settings },
    ];

    return (
        <>
            {/* Mobile menu button */}
            <button
                className="lg:hidden fixed top-4 start-4 z-50 p-2 bg-white rounded-lg shadow-lg"
                onClick={() => setIsMobileOpen(!isMobileOpen)}
            >
                {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Overlay */}
            {isMobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-40"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    'fixed lg:static inset-y-0 start-0 z-40 w-72 bg-white border-e border-gray-200 transform transition-transform duration-300 lg:transform-none',
                    isMobileOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full lg:translate-x-0 rtl:lg:translate-x-0'
                )}
            >
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="px-6 py-6 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                                <MessageSquare className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                                    Tazkeer+
                                </h1>
                                <p className="text-xs text-gray-500">WhatsApp Reminders</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                        {navigation.map((item) => {
                            const active = isActive(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={link(item.href)}
                                    onClick={() => setIsMobileOpen(false)}
                                    className={cn(
                                        'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group',
                                        active
                                            ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30'
                                            : 'text-gray-600 hover:bg-gray-100'
                                    )}
                                >
                                    <item.icon
                                        className={cn(
                                            'w-5 h-5 transition-transform duration-200 group-hover:scale-110',
                                            active ? 'text-white' : 'text-gray-500'
                                        )}
                                    />
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* User section */}
                    <div className="px-4 py-4 border-t border-gray-100">
                        <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl">
                            <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center text-white font-semibold">
                                {user?.full_name?.charAt(0) || 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                    {user?.full_name || 'User'}
                                </p>
                                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                            </div>
                            <button
                                onClick={logout}
                                className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                title="Logout"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
