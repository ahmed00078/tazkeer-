'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Plus, Search, Filter, ChevronLeft, ChevronRight, Check, Trash2, Bell } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useLocale } from '@/lib/locale';
import { remindersApi } from '@/lib/api';
import { formatDate, getStatusColor } from '@/lib/utils';
import type { Reminder } from '@/types';

export default function RemindersPage() {
    const t = useTranslations('reminders');
    const tStatus = useTranslations('status');
    const tCommon = useTranslations('common');
    const { locale } = useLocale();
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<string>('');
    const [page, setPage] = useState(1);
    const limit = 10;

    // Helper for locale-prefixed links
    const link = (path: string) => `/${locale}${path}`;

    const { data, isLoading } = useQuery({
        queryKey: ['reminders', { search, status, page, limit }],
        queryFn: () => remindersApi.list({ page, per_page: limit, status: status || undefined }),
    });

    const completeMutation = useMutation({
        mutationFn: (id: string) => remindersApi.complete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reminders'] }),
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => remindersApi.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reminders'] }),
    });

    const reminders = data?.items || [];
    const total = data?.total || 0;
    const totalPages = Math.ceil(total / limit);

    const statusOptions = [
        { value: '', label: t('allStatuses') },
        { value: 'pending', label: tStatus('pending') },
        { value: 'sent', label: tStatus('sent') },
        { value: 'completed', label: tStatus('completed') },
        { value: 'failed', label: tStatus('failed') },
    ];

    return (
        <div className="min-h-screen">
            <Header title={t('title')} subtitle={t('subtitle')} />

            <div className="p-6 space-y-6">
                {/* Actions Bar */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                    <div className="flex flex-1 gap-4">
                        {/* Search */}
                        <div className="flex-1 max-w-md relative">
                            <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder={t('searchPlaceholder')}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full ps-12 pe-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                        </div>

                        {/* Status Filter */}
                        <div className="relative">
                            <Filter className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="ps-12 pe-8 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none cursor-pointer"
                            >
                                {statusOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* New Reminder Button */}
                    <Link href={link('/reminders/create')}>
                        <Button className="gap-2">
                            <Plus className="w-5 h-5" />
                            {t('newReminder')}
                        </Button>
                    </Link>
                </div>

                {/* Reminders List */}
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                    </div>
                ) : reminders.length === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">{t('noReminders')}</h3>
                            <p className="text-gray-500 mb-6">{t('createFirst')}</p>
                            <Link href={link('/reminders/create')}>
                                <Button>{t('createReminder')}</Button>
                            </Link>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {reminders.map((reminder: Reminder) => (
                            <Card key={reminder.id} className="hover:shadow-md transition-shadow">
                                <CardContent className="flex items-center justify-between py-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="font-semibold text-gray-900 truncate">
                                                {reminder.student_name}
                                            </h3>
                                            <Badge variant={getStatusColor(reminder.status) === 'danger' ? 'error' : getStatusColor(reminder.status) as 'success' | 'warning' | 'default'}>
                                                {tStatus(reminder.status as 'pending' | 'sent' | 'completed' | 'failed')}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            {reminder.school_name} • {formatDate(reminder.appointment_date)}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {reminder.status === 'pending' && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => completeMutation.mutate(reminder.id)}
                                                isLoading={completeMutation.isPending}
                                            >
                                                <Check className="w-4 h-4" />
                                            </Button>
                                        )}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => deleteMutation.mutate(reminder.id)}
                                            className="text-red-500 hover:bg-red-50"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page === 1}
                        >
                            <ChevronLeft className="w-4 h-4" />
                            {tCommon('previous')}
                        </Button>
                        <span className="text-sm text-gray-500">
                            {tCommon('page')} {page} {tCommon('of')} {totalPages}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                        >
                            {tCommon('next')}
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
