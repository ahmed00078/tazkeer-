'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Filter, MoreVertical, Trash2, Edit, Calendar, User, Check } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { ticketsApi } from '@/lib/api';
import { formatDate, getStatusLabel } from '@/lib/utils';
import type { TicketListResponse, Ticket, TicketStatus } from '@/types';

export default function TicketsPage() {
    const queryClient = useQueryClient();
    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState<TicketStatus | ''>('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newTicket, setNewTicket] = useState({
        title: '',
        client_name: '',
        appointment_date: '',
        notes: '',
    });

    const { data, isLoading } = useQuery<TicketListResponse>({
        queryKey: ['tickets', page, statusFilter],
        queryFn: () => ticketsApi.list({ page, per_page: 10, status: statusFilter || undefined }),
    });

    const createMutation = useMutation({
        mutationFn: ticketsApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tickets'] });
            setShowCreateModal(false);
            setNewTicket({ title: '', client_name: '', appointment_date: '', notes: '' });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => ticketsApi.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tickets'] }),
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: { status: TicketStatus } }) => ticketsApi.update(id, data),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tickets'] }),
    });

    const getBadgeVariant = (status: TicketStatus) => {
        switch (status) {
            case 'completed': return 'success';
            case 'active': return 'info';
            case 'pending': return 'warning';
            case 'cancelled': return 'error';
            default: return 'default';
        }
    };

    const statusOptions = [
        { value: '', label: 'Tous' },
        { value: 'active', label: 'Actifs' },
        { value: 'pending', label: 'En attente' },
        { value: 'completed', label: 'Complétés' },
    ];

    return (
        <div className="min-h-screen">
            <Header title="Tickets" subtitle="Suivez vos rendez-vous et demandes clients" />

            <div className="p-6 space-y-6">
                {/* Actions Bar */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                    <div className="flex gap-4 flex-1">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher..."
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value as TicketStatus | '')}
                            className="pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                        >
                            {statusOptions.map((o) => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                        </select>
                    </div>
                    <Button onClick={() => setShowCreateModal(true)}>
                        <Plus className="w-5 h-5 mr-2" />
                        Nouveau Ticket
                    </Button>
                </div>

                {/* Tickets Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {isLoading ? (
                        <div className="col-span-full py-20 flex items-center justify-center">
                            <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                        </div>
                    ) : !data?.items?.length ? (
                        <div className="col-span-full">
                            <Card>
                                <CardContent className="py-20 text-center">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                                        <Calendar className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun ticket</h3>
                                    <p className="text-gray-500 mb-6">Créez votre premier ticket</p>
                                    <Button onClick={() => setShowCreateModal(true)}>
                                        <Plus className="w-5 h-5 mr-2" />
                                        Créer un ticket
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    ) : (
                        data.items.map((ticket) => (
                            <TicketCard
                                key={ticket.id}
                                ticket={ticket}
                                getBadgeVariant={getBadgeVariant}
                                onComplete={() => updateMutation.mutate({ id: ticket.id, data: { status: 'completed' } })}
                                onDelete={() => {
                                    if (confirm('Supprimer ce ticket ?')) deleteMutation.mutate(ticket.id);
                                }}
                            />
                        ))
                    )}
                </div>

                {/* Pagination */}
                {data && data.total > 10 && (
                    <div className="flex justify-center gap-2">
                        <Button variant="outline" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                            Précédent
                        </Button>
                        <span className="px-4 py-2 text-gray-600">Page {page} sur {Math.ceil(data.total / 10)}</span>
                        <Button variant="outline" onClick={() => setPage(p => p + 1)} disabled={page * 10 >= data.total}>
                            Suivant
                        </Button>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Nouveau Ticket" size="md">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        createMutation.mutate(newTicket);
                    }}
                    className="space-y-4"
                >
                    <Input
                        label="Titre"
                        placeholder="Ex: Réunion avec les parents"
                        value={newTicket.title}
                        onChange={(e) => setNewTicket({ ...newTicket, title: e.target.value })}
                    />
                    <Input
                        label="Nom du client"
                        placeholder="Ex: Ahmed Mohammed"
                        value={newTicket.client_name}
                        onChange={(e) => setNewTicket({ ...newTicket, client_name: e.target.value })}
                    />
                    <Input
                        type="date"
                        label="Date du rendez-vous"
                        value={newTicket.appointment_date}
                        onChange={(e) => setNewTicket({ ...newTicket, appointment_date: e.target.value })}
                    />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                        <textarea
                            rows={3}
                            placeholder="Notes optionnelles..."
                            value={newTicket.notes}
                            onChange={(e) => setNewTicket({ ...newTicket, notes: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                        />
                    </div>
                    <div className="flex gap-3 justify-end">
                        <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                            Annuler
                        </Button>
                        <Button type="submit" isLoading={createMutation.isPending}>
                            Créer
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

interface TicketCardProps {
    ticket: Ticket;
    getBadgeVariant: (status: TicketStatus) => 'default' | 'success' | 'warning' | 'error' | 'info';
    onComplete: () => void;
    onDelete: () => void;
}

function TicketCard({ ticket, getBadgeVariant, onComplete, onDelete }: TicketCardProps) {
    const [showMenu, setShowMenu] = useState(false);

    return (
        <Card hover>
            <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                    <Badge variant={getBadgeVariant(ticket.status)}>{getStatusLabel(ticket.status)}</Badge>
                    <div className="relative">
                        <button onClick={() => setShowMenu(!showMenu)} className="p-1 hover:bg-gray-100 rounded">
                            <MoreVertical className="w-4 h-4 text-gray-400" />
                        </button>
                        {showMenu && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                                <div className="absolute right-0 top-full mt-1 w-36 bg-white rounded-xl shadow-lg border py-1 z-20">
                                    {ticket.status !== 'completed' && (
                                        <button
                                            onClick={() => { onComplete(); setShowMenu(false); }}
                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-emerald-600 hover:bg-emerald-50"
                                        >
                                            <Check className="w-4 h-4" />
                                            Compléter
                                        </button>
                                    )}
                                    <button
                                        onClick={() => { onDelete(); setShowMenu(false); }}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Supprimer
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{ticket.title}</h3>
                <div className="space-y-2 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span>{ticket.client_name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(ticket.appointment_date)}</span>
                    </div>
                </div>
                {ticket.notes && (
                    <p className="mt-3 text-xs text-gray-400 line-clamp-2">{ticket.notes}</p>
                )}
            </CardContent>
        </Card>
    );
}
