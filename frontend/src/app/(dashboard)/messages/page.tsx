'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Plus, Send, Clock, CheckCircle, XCircle, Mail } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { messagesApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { BulkMessage } from '@/types';

export default function MessagesPage() {
    const t = useTranslations('messages');
    const tStatus = useTranslations('status');
    const tCommon = useTranslations('common');
    const queryClient = useQueryClient();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newMessage, setNewMessage] = useState({ title: '', content: '', recipients: '' });

    const { data: messages, isLoading } = useQuery({
        queryKey: ['bulk-messages'],
        queryFn: () => messagesApi.list(),
    });

    const createMutation = useMutation({
        mutationFn: (data: { title: string; content: string; recipients: string[] }) =>
            messagesApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bulk-messages'] });
            setShowCreateModal(false);
            setNewMessage({ title: '', content: '', recipients: '' });
        },
    });

    const sendMutation = useMutation({
        mutationFn: (id: string) => messagesApi.send(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bulk-messages'] }),
    });

    const handleCreate = () => {
        const recipientsList = newMessage.recipients.split('\n').filter((r) => r.trim());
        createMutation.mutate({
            title: newMessage.title,
            content: newMessage.content,
            recipients: recipientsList,
        });
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'sent':
                return <CheckCircle className="w-4 h-4 text-emerald-500" />;
            case 'sending':
                return <Clock className="w-4 h-4 text-amber-500 animate-spin" />;
            case 'failed':
                return <XCircle className="w-4 h-4 text-red-500" />;
            default:
                return <Clock className="w-4 h-4 text-gray-400" />;
        }
    };

    return (
        <div className="min-h-screen">
            <Header title={t('title')} subtitle={t('subtitle')} />

            <div className="p-6 space-y-6">
                {/* Header Actions */}
                <div className="flex justify-between items-center">
                    <div></div>
                    <Button onClick={() => setShowCreateModal(true)} className="gap-2">
                        <Plus className="w-5 h-5" />
                        {t('newMessage')}
                    </Button>
                </div>

                {/* Messages List */}
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                    </div>
                ) : !messages?.items?.length ? (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">{t('noMessages')}</h3>
                            <p className="text-gray-500 mb-6">{t('createFirst')}</p>
                            <Button onClick={() => setShowCreateModal(true)}>{t('newMessage')}</Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {messages.items.map((message: BulkMessage) => (
                            <Card key={message.id} className="hover:shadow-md transition-shadow">
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <h3 className="font-semibold text-gray-900 truncate flex-1">
                                            {message.title}
                                        </h3>
                                        {getStatusIcon(message.status)}
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-gray-500 line-clamp-2 mb-4">{message.content}</p>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500">
                                            {message.total_recipients} {t('recipients')}
                                        </span>
                                        <span className="text-gray-400">{formatDate(message.created_at)}</span>
                                    </div>
                                    {message.status === 'sent' && (
                                        <div className="mt-3 flex gap-2 text-xs">
                                            <Badge variant="success">{message.sent_count} {t('sent')}</Badge>
                                            {message.failed_count > 0 && (
                                                <Badge variant="danger">{message.failed_count} {t('failed')}</Badge>
                                            )}
                                        </div>
                                    )}
                                    {message.status === 'draft' && (
                                        <Button
                                            className="w-full mt-4 gap-2"
                                            size="sm"
                                            onClick={() => sendMutation.mutate(message.id)}
                                            isLoading={sendMutation.isPending}
                                        >
                                            <Send className="w-4 h-4" />
                                            {t('send')}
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
                title={t('newMessage')}
            >
                <div className="space-y-4">
                    <Input
                        label={t('messageTitle')}
                        value={newMessage.title}
                        onChange={(e) => setNewMessage({ ...newMessage, title: e.target.value })}
                    />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t('template')}
                        </label>
                        <textarea
                            value={newMessage.content}
                            onChange={(e) => setNewMessage({ ...newMessage, content: e.target.value })}
                            rows={4}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            placeholder="Message content..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t('recipients')}
                        </label>
                        <textarea
                            value={newMessage.recipients}
                            onChange={(e) => setNewMessage({ ...newMessage, recipients: e.target.value })}
                            rows={4}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            placeholder="+212600000001&#10;+212600000002&#10;+212600000003"
                        />
                    </div>
                    <div className="flex gap-3 pt-4">
                        <Button variant="outline" className="flex-1" onClick={() => setShowCreateModal(false)}>
                            {tCommon('cancel')}
                        </Button>
                        <Button
                            className="flex-1"
                            onClick={handleCreate}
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
