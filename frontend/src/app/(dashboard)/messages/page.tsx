'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Send, MoreVertical, Users, Trash2, Edit, Calendar } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { messagesApi } from '@/lib/api';
import { formatDateTime, getStatusLabel } from '@/lib/utils';
import type { BulkMessageListResponse, BulkMessage, MessageStatus } from '@/types';

export default function MessagesPage() {
    const queryClient = useQueryClient();
    const [page, setPage] = useState(1);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newMessage, setNewMessage] = useState({ title: '', message_template: '' });

    const { data, isLoading } = useQuery<BulkMessageListResponse>({
        queryKey: ['bulk-messages', page],
        queryFn: () => messagesApi.list({ page, per_page: 10 }),
    });

    const createMutation = useMutation({
        mutationFn: (data: { title: string; message_template: string }) => messagesApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bulk-messages'] });
            setShowCreateModal(false);
            setNewMessage({ title: '', message_template: '' });
        },
    });

    const sendMutation = useMutation({
        mutationFn: (id: string) => messagesApi.send(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bulk-messages'] });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => messagesApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bulk-messages'] });
        },
    });

    const getBadgeVariant = (status: MessageStatus) => {
        switch (status) {
            case 'completed':
                return 'success';
            case 'draft':
                return 'default';
            case 'scheduled':
                return 'info';
            case 'sending':
                return 'warning';
            case 'failed':
                return 'error';
            default:
                return 'default';
        }
    };

    return (
        <div className="min-h-screen">
            <Header title="Messages en Masse" subtitle="Envoyez des messages WhatsApp à plusieurs destinataires" />

            <div className="p-6 space-y-6">
                {/* Actions Bar */}
                <div className="flex justify-between items-center">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Rechercher un message..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>
                    <Button onClick={() => setShowCreateModal(true)}>
                        <Plus className="w-5 h-5 mr-2" />
                        Nouveau Message
                    </Button>
                </div>

                {/* Messages List */}
                <div className="space-y-4">
                    {isLoading ? (
                        <div className="py-20 flex items-center justify-center">
                            <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                        </div>
                    ) : !data?.items?.length ? (
                        <Card>
                            <CardContent className="py-20 text-center">
                                <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                                    <Send className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun message</h3>
                                <p className="text-gray-500 mb-6">Créez votre premier message en masse</p>
                                <Button onClick={() => setShowCreateModal(true)}>
                                    <Plus className="w-5 h-5 mr-2" />
                                    Créer un message
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        data.items.map((message) => (
                            <MessageCard
                                key={message.id}
                                message={message}
                                getBadgeVariant={getBadgeVariant}
                                onSend={() => sendMutation.mutate(message.id)}
                                onDelete={() => {
                                    if (confirm('Êtes-vous sûr de vouloir supprimer ce message ?')) {
                                        deleteMutation.mutate(message.id);
                                    }
                                }}
                                isSending={sendMutation.isPending}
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
                        <span className="px-4 py-2 text-gray-600">
                            Page {page} sur {Math.ceil(data.total / 10)}
                        </span>
                        <Button variant="outline" onClick={() => setPage(p => p + 1)} disabled={page * 10 >= data.total}>
                            Suivant
                        </Button>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Nouveau Message" size="lg">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        createMutation.mutate(newMessage);
                    }}
                    className="space-y-4"
                >
                    <Input
                        label="Titre du message"
                        placeholder="Ex: Rappel de paiement janvier"
                        value={newMessage.title}
                        onChange={(e) => setNewMessage({ ...newMessage, title: e.target.value })}
                    />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Modèle de message</label>
                        <textarea
                            rows={5}
                            placeholder="Bonjour {name}, nous vous rappelons..."
                            value={newMessage.message_template}
                            onChange={(e) => setNewMessage({ ...newMessage, message_template: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                        />
                        <p className="mt-1 text-xs text-gray-500">Variables: {'{name}'}, {'{phone}'}, {'{date}'}</p>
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

interface MessageCardProps {
    message: BulkMessage;
    getBadgeVariant: (status: MessageStatus) => 'default' | 'success' | 'warning' | 'error' | 'info';
    onSend: () => void;
    onDelete: () => void;
    isSending: boolean;
}

function MessageCard({ message, getBadgeVariant, onSend, onDelete, isSending }: MessageCardProps) {
    const [showMenu, setShowMenu] = useState(false);

    return (
        <Card hover>
            <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-gray-900">{message.title}</h3>
                            <Badge variant={getBadgeVariant(message.status)}>
                                {getStatusLabel(message.status)}
                            </Badge>
                        </div>
                        <p className="text-sm text-gray-500 line-clamp-2 mb-3">{message.message_template}</p>
                        <div className="flex items-center gap-6 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                <span>{message.recipients?.length || 0} destinataires</span>
                            </div>
                            {message.scheduled_at && (
                                <div className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    <span>Planifié: {formatDateTime(message.scheduled_at)}</span>
                                </div>
                            )}
                            {message.status === 'completed' && (
                                <div className="flex items-center gap-2">
                                    <span className="text-emerald-600">{message.sent_count} envoyés</span>
                                    {message.failed_count > 0 && (
                                        <span className="text-red-600">{message.failed_count} échoués</span>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {(message.status === 'draft' || message.status === 'scheduled') && (
                            <Button size="sm" onClick={onSend} isLoading={isSending}>
                                <Send className="w-4 h-4 mr-1" />
                                Envoyer
                            </Button>
                        )}
                        <div className="relative">
                            <button
                                onClick={() => setShowMenu(!showMenu)}
                                className="p-2 hover:bg-gray-100 rounded-lg"
                            >
                                <MoreVertical className="w-5 h-5 text-gray-400" />
                            </button>
                            {showMenu && (
                                <>
                                    <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                                    <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-xl shadow-lg border py-1 z-20">
                                        <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                            <Edit className="w-4 h-4" />
                                            Modifier
                                        </button>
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
                </div>
            </CardContent>
        </Card>
    );
}
