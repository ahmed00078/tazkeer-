'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Plus, Calendar, CheckCircle, Clock, User, Ticket as TicketIcon } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { ticketsApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { Ticket } from '@/types';

export default function TicketsPage() {
    const t = useTranslations('tickets');
    const tStatus = useTranslations('status');
    const tCommon = useTranslations('common');
    const queryClient = useQueryClient();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [filter, setFilter] = useState<string>('all');
    const [newTicket, setNewTicket] = useState({
        title: '',
        client_name: '',
        phone: '',
        appointment_date: '',
        notes: '',
    });

    const { data: tickets, isLoading } = useQuery({
        queryKey: ['tickets'],
        queryFn: () => ticketsApi.list(),
    });

    const createMutation = useMutation({
        mutationFn: (data: typeof newTicket) => ticketsApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tickets'] });
            setShowCreateModal(false);
            setNewTicket({ title: '', client_name: '', phone: '', appointment_date: '', notes: '' });
        },
    });

    const completeMutation = useMutation({
        mutationFn: (id: string) => ticketsApi.update(id, { status: 'completed' }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tickets'] }),
    });

    const filteredTickets = tickets?.items?.filter((ticket: Ticket) => {
        if (filter === 'all') return true;
        return ticket.status === filter;
    }) || [];

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return <Badge variant="success">{tStatus('completed')}</Badge>;
            case 'pending':
                return <Badge variant="warning">{tStatus('pending')}</Badge>;
            case 'active':
                return <Badge variant="default">{tStatus('active')}</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    const filterOptions = [
        { value: 'all', label: t('all') },
        { value: 'active', label: t('active') },
        { value: 'pending', label: t('pending') },
        { value: 'completed', label: t('completed') },
    ];

    return (
        <div className="min-h-screen">
            <Header title={t('title')} subtitle={t('subtitle')} />

            <div className="p-6 space-y-6">
                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                    {/* Filter Tabs */}
                    <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
                        {filterOptions.map((opt) => (
                            <button
                                key={opt.value}
                                onClick={() => setFilter(opt.value)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === opt.value
                                    ? 'bg-white text-gray-900 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    <Button onClick={() => setShowCreateModal(true)} className="gap-2">
                        <Plus className="w-5 h-5" />
                        {t('newTicket')}
                    </Button>
                </div>

                {/* Tickets Grid */}
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                    </div>
                ) : filteredTickets.length === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <TicketIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">{t('noTickets')}</h3>
                            <p className="text-gray-500 mb-6">{t('createFirst')}</p>
                            <Button onClick={() => setShowCreateModal(true)}>{t('newTicket')}</Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredTickets.map((ticket: Ticket) => (
                            <Card key={ticket.id} className="hover:shadow-md transition-shadow">
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <h3 className="font-semibold text-gray-900 truncate flex-1">
                                            {ticket.title}
                                        </h3>
                                        {getStatusBadge(ticket.status)}
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                            <User className="w-4 h-4" />
                                            <span>{ticket.client_name}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                            <Calendar className="w-4 h-4" />
                                            <span>{formatDate(ticket.appointment_date)}</span>
                                        </div>
                                    </div>

                                    {ticket.status !== 'completed' && (
                                        <Button
                                            variant="outline"
                                            className="w-full mt-4 gap-2"
                                            size="sm"
                                            onClick={() => completeMutation.mutate(ticket.id)}
                                            isLoading={completeMutation.isPending}
                                        >
                                            <CheckCircle className="w-4 h-4" />
                                            {t('complete')}
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Modal */}
            <Modal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                title={t('newTicket')}
            >
                <div className="space-y-4">
                    <Input
                        label={t('ticketTitle')}
                        value={newTicket.title}
                        onChange={(e) => setNewTicket({ ...newTicket, title: e.target.value })}
                    />
                    <Input
                        label={t('clientName')}
                        value={newTicket.client_name}
                        onChange={(e) => setNewTicket({ ...newTicket, client_name: e.target.value })}
                    />
                    <Input
                        label="WhatsApp"
                        value={newTicket.phone}
                        onChange={(e) => setNewTicket({ ...newTicket, phone: e.target.value })}
                        placeholder="+212 6XX XXX XXX"
                    />
                    <Input
                        label={t('appointmentDate')}
                        type="datetime-local"
                        value={newTicket.appointment_date}
                        onChange={(e) => setNewTicket({ ...newTicket, appointment_date: e.target.value })}
                    />
                    <div className="flex gap-3 pt-4">
                        <Button variant="outline" className="flex-1" onClick={() => setShowCreateModal(false)}>
                            {tCommon('cancel')}
                        </Button>
                        <Button
                            className="flex-1"
                            onClick={() => createMutation.mutate(newTicket)}
                            isLoading={createMutation.isPending}
                        >
                            {tCommon('create')}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
