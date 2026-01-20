'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Smartphone, Wifi, WifiOff, RefreshCw, QrCode, Check, Info } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { whatsappApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { WhatsAppStatus } from '@/types';

export default function WhatsAppPage() {
    const t = useTranslations('whatsapp');
    const queryClient = useQueryClient();
    const [showQR, setShowQR] = useState(false);

    const { data: status, isLoading, refetch } = useQuery<WhatsAppStatus>({
        queryKey: ['whatsapp-status'],
        queryFn: whatsappApi.getStatus,
        refetchInterval: 5000,
    });

    const connectMutation = useMutation({
        mutationFn: whatsappApi.connect,
        onSuccess: () => {
            setShowQR(true);
            queryClient.invalidateQueries({ queryKey: ['whatsapp-status'] });
        },
    });

    const disconnectMutation = useMutation({
        mutationFn: whatsappApi.disconnect,
        onSuccess: () => {
            setShowQR(false);
            queryClient.invalidateQueries({ queryKey: ['whatsapp-status'] });
        },
    });

    const isConnected = status?.is_connected;

    return (
        <div className="min-h-screen">
            <Header title={t('title')} subtitle={t('subtitle')} />

            <div className="p-6 space-y-6">
                {/* Status Card */}
                <Card className={`border-2 ${isConnected ? 'border-emerald-500 bg-emerald-50/50' : 'border-gray-200'}`}>
                    <CardContent className="flex items-center justify-between py-6">
                        <div className="flex items-center gap-6">
                            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isConnected ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-500'
                                }`}>
                                <Smartphone className="w-8 h-8" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <h2 className="text-xl font-bold text-gray-900">{t('business')}</h2>
                                    <Badge variant={isConnected ? 'success' : 'default'}>
                                        {isConnected ? (
                                            <><Wifi className="w-3 h-3 me-1" /> {t('connected')}</>
                                        ) : (
                                            <><WifiOff className="w-3 h-3 me-1" /> {t('disconnected')}</>
                                        )}
                                    </Badge>
                                </div>
                                <p className="text-gray-500">
                                    {isConnected
                                        ? `${t('lastConnected')}: ${status?.last_connected ? formatDate(status.last_connected) : '-'}`
                                        : t('scanQR')
                                    }
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                onClick={() => refetch()}
                                className="gap-2"
                            >
                                <RefreshCw className="w-4 h-4" />
                                {t('refresh')}
                            </Button>
                            {isConnected ? (
                                <Button
                                    variant="secondary"
                                    onClick={() => disconnectMutation.mutate()}
                                    isLoading={disconnectMutation.isPending}
                                >
                                    {t('disconnect')}
                                </Button>
                            ) : (
                                <Button
                                    onClick={() => connectMutation.mutate()}
                                    isLoading={connectMutation.isPending}
                                    className="gap-2"
                                >
                                    <QrCode className="w-5 h-5" />
                                    {t('connect')}
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* QR Code Section */}
                    <Card>
                        <CardHeader>
                            <h3 className="text-lg font-semibold text-gray-900">{t('scanQR')}</h3>
                            <p className="text-sm text-gray-500">{t('scanWithWhatsApp')}</p>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center py-8">
                            {isConnected ? (
                                <div className="text-center">
                                    <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Check className="w-12 h-12 text-emerald-600" />
                                    </div>
                                    <h4 className="text-lg font-semibold text-gray-900 mb-2">{t('isConnected')}</h4>
                                    <p className="text-gray-500">{t('canSendMessages')}</p>
                                </div>
                            ) : showQR && status?.qr_code ? (
                                <div className="p-4 bg-white rounded-2xl shadow-lg">
                                    <img
                                        src={`data:image/png;base64,${status.qr_code}`}
                                        alt="WhatsApp QR Code"
                                        className="w-64 h-64"
                                    />
                                </div>
                            ) : (
                                <div className="text-center">
                                    <div className="w-64 h-64 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                                        <QrCode className="w-24 h-24 text-gray-300" />
                                    </div>
                                    <Button onClick={() => connectMutation.mutate()} isLoading={connectMutation.isPending}>
                                        {t('generateQR')}
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Instructions */}
                    <Card>
                        <CardHeader>
                            <h3 className="text-lg font-semibold text-gray-900">{t('instructions')}</h3>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {[
                                { step: 1, title: t('step1Title'), desc: t('step1Desc') },
                                { step: 2, title: t('step2Title'), desc: t('step2Desc') },
                                { step: 3, title: t('step3Title'), desc: t('step3Desc') },
                                { step: 4, title: t('step4Title'), desc: t('step4Desc') },
                            ].map((item) => (
                                <div key={item.step} className="flex gap-4">
                                    <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0">
                                        {item.step}
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-gray-900">{item.title}</h4>
                                        <p className="text-sm text-gray-500">{item.desc}</p>
                                    </div>
                                </div>
                            ))}

                            <div className="mt-6 p-4 bg-amber-50 rounded-xl flex gap-3">
                                <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-amber-800">
                                    {t('keepConnected')}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
