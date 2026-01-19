'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Filter, Calendar, Phone, School, User, MoreVertical, Check, Trash2, Edit } from 'lucide-react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { remindersApi } from '@/lib/api';
import { formatDate, getStatusColor, getStatusLabel } from '@/lib/utils';
import type { ReminderListResponse, Reminder, ReminderStatus } from '@/types';

export default function RemindersPage() {
    const queryClient = useQueryClient();
    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState<ReminderStatus | ''>('');
    const [search, setSearch] = useState('');

    const { data, isLoading } = useQuery<ReminderListResponse>({
        queryKey: ['reminders', page, statusFilter],
        queryFn: () => remindersApi.list({ page, per_page: 10, status: statusFilter || undefined }),
    });

    const completeMutation = useMutation({
        mutationFn: (id: string) => remindersApi.complete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reminders'] });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => remindersApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reminders'] });
        },
    });

    const filteredReminders = data?.items?.filter(
        (r) =>
            r.student_name.toLowerCase().includes(search.toLowerCase()) ||
            r.school_name.toLowerCase().includes(search.toLowerCase())
    ) || [];

    const statusOptions: { value: ReminderStatus | ''; label: string }[] = [
        { value: '', label: 'Tous les statuts' },
        { value: 'pending', label: 'En attente' },
        { value: 'sent', label: 'Envoyé' },
        { value: 'completed', label: 'Complété' },
        { value: 'failed', label: 'Échoué' },
    ];

    return (
        <div className="min-h-screen">
            <Header title="Rappels" subtitle="Gérez vos rappels de paiements et rendez-vous" />

            <div className="p-6 space-y-6">
                {/* Actions Bar */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                    <div className="flex flex-1 gap-4">
                        {/* Search */}
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher un étudiant ou une école..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            />
                        </div>

                        {/* Filter */}
                        <div className="relative">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value as ReminderStatus | '')}
                                className="appearance-none pl-10 pr-10 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                            >
                                {statusOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        </div>
                    </div>

                    {/* Add Button */}
                    <Link href="/reminders/create">
                        <Button>
                            <Plus className="w-5 h-5 mr-2" />
                            Nouveau Rappel
                        </Button>
                    </Link>
                </div>

                {/* Reminders List */}
                <div className="space-y-4">
                    {isLoading ? (
                        <div className="py-20 flex items-center justify-center">
                            <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                        </div>
                    ) : filteredReminders.length === 0 ? (
                        <Card>
                            <CardContent className="py-20 text-center">
                                <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                                    <Calendar className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun rappel trouvé</h3>
                                <p className="text-gray-500 mb-6">Créez votre premier rappel pour commencer</p>
                                <Link href="/reminders/create">
                                    <Button>
                                        <Plus className="w-5 h-5 mr-2" />
                                        Créer un rappel
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    ) : (
                        filteredReminders.map((reminder) => (
                            <ReminderCard
                                key={reminder.id}
                                reminder={reminder}
                                onComplete={() => completeMutation.mutate(reminder.id)}
                                onDelete={() => {
                                    if (confirm('Êtes-vous sûr de vouloir supprimer ce rappel ?')) {
                                        deleteMutation.mutate(reminder.id);
                                    }
                                }}
                            />
                        ))
                    )}
                </div>

                {/* Pagination */}
                {data && data.total > 10 && (
                    <div className="flex justify-center gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page === 1}
                        >
                            Précédent
                        </Button>
                        <span className="px-4 py-2 text-gray-600">
                            Page {page} sur {Math.ceil(data.total / 10)}
                        </span>
                        <Button
                            variant="outline"
                            onClick={() => setPage((p) => p + 1)}
                            disabled={page * 10 >= data.total}
                        >
                            Suivant
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}

interface ReminderCardProps {
    reminder: Reminder;
    onComplete: () => void;
    onDelete: () => void;
}

function ReminderCard({ reminder, onComplete, onDelete }: ReminderCardProps) {
    const [showMenu, setShowMenu] = useState(false);

    const getBadgeVariant = (status: string) => {
        switch (status) {
            case 'completed':
                return 'success';
            case 'pending':
                return 'warning';
            case 'failed':
                return 'error';
            case 'sent':
                return 'info';
            default:
                return 'default';
        }
    };

    return (
        <Card hover className="group">
            <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-3">
                            <Badge variant={getBadgeVariant(reminder.status)}>
                                {getStatusLabel(reminder.status)}
                            </Badge>
                            <span className="text-sm text-gray-500 flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {formatDate(reminder.appointment_date)}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="flex items-center gap-2 text-gray-700">
                                <User className="w-4 h-4 text-gray-400" />
                                <span className="truncate">{reminder.student_name}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                                <School className="w-4 h-4 text-gray-400" />
                                <span className="truncate">{reminder.school_name}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                                <Phone className="w-4 h-4 text-gray-400" />
                                <span>{reminder.whatsapp_number}</span>
                            </div>
                        </div>

                        {reminder.message && (
                            <p className="mt-3 text-sm text-gray-500 line-clamp-2">{reminder.message}</p>
                        )}
                    </div>

                    <div className="relative">
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <MoreVertical className="w-5 h-5 text-gray-400" />
                        </button>

                        {showMenu && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-20">
                                    <Link
                                        href={`/reminders/${reminder.id}`}
                                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                    >
                                        <Edit className="w-4 h-4" />
                                        Modifier
                                    </Link>
                                    {reminder.status !== 'completed' && (
                                        <button
                                            onClick={() => {
                                                onComplete();
                                                setShowMenu(false);
                                            }}
                                            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-emerald-600 hover:bg-emerald-50"
                                        >
                                            <Check className="w-4 h-4" />
                                            Marquer complété
                                        </button>
                                    )}
                                    <button
                                        onClick={() => {
                                            onDelete();
                                            setShowMenu(false);
                                        }}
                                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Supprimer
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
