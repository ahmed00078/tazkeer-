'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Smartphone, QrCode, Phone, Clock, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { whatsappApi } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import type { WhatsAppStatusResponse } from '@/types';

export default function WhatsAppPage() {
    const queryClient = useQueryClient();

    const { data: status, isLoading } = useQuery<WhatsAppStatusResponse>({
        queryKey: ['whatsapp-status'],
        queryFn: whatsappApi.getStatus,
        refetchInterval: 5000, // Poll every 5 seconds
    });

    const connectMutation = useMutation({
        mutationFn: whatsappApi.connect,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['whatsapp-status'] });
        },
    });

    const disconnectMutation = useMutation({
        mutationFn: whatsappApi.disconnect,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['whatsapp-status'] });
        },
    });

    const isConnected = status?.is_connected;
    const isConnecting = status?.status === 'connecting';

    return (
        <div className="min-h-screen">
            <Header
                title="WhatsApp"
                subtitle="Gérez votre connexion WhatsApp pour l'envoi de messages"
            />

            <div className="p-6 space-y-6">
                {/* Connection Status Card */}
                <Card className={isConnected ? 'border-emerald-200 bg-emerald-50/50' : ''}>
                    <CardContent className="p-8">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center ${isConnected
                                        ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/30'
                                        : 'bg-gray-200'
                                    }`}>
                                    <Smartphone className={`w-10 h-10 ${isConnected ? 'text-white' : 'text-gray-500'}`} />
                                </div>
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <h2 className="text-2xl font-bold text-gray-900">WhatsApp Business</h2>
                                        <Badge variant={isConnected ? 'success' : isConnecting ? 'warning' : 'error'}>
                                            {isConnected ? 'Connecté' : isConnecting ? 'Connexion...' : 'Déconnecté'}
                                        </Badge>
                                    </div>
                                    {isConnected && status?.phone_number && (
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <Phone className="w-4 h-4" />
                                            <span>{status.phone_number}</span>
                                        </div>
                                    )}
                                    {status?.last_connected_at && (
                                        <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                            <Clock className="w-4 h-4" />
                                            <span>Dernière connexion: {formatDateTime(status.last_connected_at)}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                {isConnected ? (
                                    <Button
                                        variant="danger"
                                        onClick={() => disconnectMutation.mutate()}
                                        isLoading={disconnectMutation.isPending}
                                    >
                                        <WifiOff className="w-5 h-5 mr-2" />
                                        Déconnecter
                                    </Button>
                                ) : (
                                    <Button
                                        onClick={() => connectMutation.mutate()}
                                        isLoading={connectMutation.isPending || isConnecting}
                                    >
                                        <Wifi className="w-5 h-5 mr-2" />
                                        Connecter
                                    </Button>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* QR Code Section */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-900">Scanner le QR Code</h3>
                            {isConnecting && (
                                <Button variant="ghost" size="sm" onClick={() => connectMutation.mutate()}>
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Actualiser
                                </Button>
                            )}
                        </CardHeader>
                        <CardContent>
                            {isConnected ? (
                                <div className="text-center py-12">
                                    <div className="w-16 h-16 bg-emerald-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                                        <Wifi className="w-8 h-8 text-emerald-600" />
                                    </div>
                                    <h4 className="text-lg font-medium text-gray-900 mb-2">
                                        WhatsApp est connecté
                                    </h4>
                                    <p className="text-gray-500">
                                        Vous pouvez maintenant envoyer des messages
                                    </p>
                                </div>
                            ) : isConnecting ? (
                                <div className="text-center py-8">
                                    <div className="w-64 h-64 bg-gray-100 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                                        <QrCode className="w-32 h-32 text-gray-400" />
                                    </div>
                                    <p className="text-gray-600 font-medium mb-2">
                                        Scannez ce QR code avec WhatsApp
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Ouvrez WhatsApp sur votre téléphone &gt; Menu &gt; Appareils connectés &gt; Lier un appareil
                                    </p>
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                                        <QrCode className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <h4 className="text-lg font-medium text-gray-900 mb-2">
                                        Non connecté
                                    </h4>
                                    <p className="text-gray-500 mb-6">
                                        Cliquez sur &quot;Connecter&quot; pour générer un QR code
                                    </p>
                                    <Button onClick={() => connectMutation.mutate()}>
                                        Générer le QR Code
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Instructions */}
                    <Card>
                        <CardHeader>
                            <h3 className="text-lg font-semibold text-gray-900">Instructions de connexion</h3>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-4">
                                <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 font-semibold flex-shrink-0">
                                    1
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-900">Ouvrez WhatsApp</h4>
                                    <p className="text-sm text-gray-500">
                                        Sur votre téléphone, ouvrez l&apos;application WhatsApp
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 font-semibold flex-shrink-0">
                                    2
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-900">Accédez aux paramètres</h4>
                                    <p className="text-sm text-gray-500">
                                        Appuyez sur Menu (⋮) ou Paramètres &gt; Appareils connectés
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 font-semibold flex-shrink-0">
                                    3
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-900">Lier un appareil</h4>
                                    <p className="text-sm text-gray-500">
                                        Appuyez sur &quot;Lier un appareil&quot; et scannez le QR code
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 font-semibold flex-shrink-0">
                                    4
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-900">C&apos;est fait !</h4>
                                    <p className="text-sm text-gray-500">
                                        Votre WhatsApp est maintenant connecté à Tazkeer+
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-200">
                                <p className="text-sm text-amber-800">
                                    <strong>Note :</strong> Gardez votre téléphone connecté à Internet pour que WhatsApp reste actif.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
