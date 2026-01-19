'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft, Send, Save } from 'lucide-react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { remindersApi, templatesApi } from '@/lib/api';

const reminderSchema = z.object({
    appointment_date: z.string().min(1, 'Date requise'),
    school_name: z.string().min(1, 'Nom de l\'école requis'),
    student_name: z.string().min(1, 'Nom de l\'étudiant requis'),
    message: z.string().min(1, 'Message requis'),
    whatsapp_number: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Numéro WhatsApp invalide'),
    notify_before_days: z.coerce.number().min(0).max(30).default(1),
    notes: z.string().optional(),
});

type ReminderFormData = z.infer<typeof reminderSchema>;

export default function CreateReminderPage() {
    const router = useRouter();
    const [sendImmediately, setSendImmediately] = useState(false);

    const { data: templates } = useQuery({
        queryKey: ['templates'],
        queryFn: templatesApi.list,
    });

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<ReminderFormData>({
        resolver: zodResolver(reminderSchema),
        defaultValues: {
            notify_before_days: 1,
        },
    });

    const createMutation = useMutation({
        mutationFn: (data: ReminderFormData & { send_immediately: boolean }) =>
            remindersApi.create(data),
        onSuccess: () => {
            router.push('/reminders');
        },
    });

    const onSubmit = (data: ReminderFormData) => {
        createMutation.mutate({ ...data, send_immediately: sendImmediately });
    };

    const applyTemplate = (templateId: string) => {
        const template = templates?.items?.find((t: { id: string }) => t.id === templateId);
        if (template) {
            setValue('message', template.content);
        }
    };

    const message = watch('message');

    return (
        <div className="min-h-screen">
            <Header title="Nouveau Rappel" subtitle="Créez un nouveau rappel de paiement ou rendez-vous" />

            <div className="p-6">
                <Link
                    href="/reminders"
                    className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Retour aux rappels
                </Link>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Form */}
                        <Card className="lg:col-span-2">
                            <CardHeader>
                                <h2 className="text-lg font-semibold text-gray-900">Informations du Rappel</h2>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Input
                                        {...register('appointment_date')}
                                        type="date"
                                        label="Date du rendez-vous"
                                        error={errors.appointment_date?.message}
                                    />
                                    <Input
                                        {...register('notify_before_days')}
                                        type="number"
                                        label="Notifier X jours avant"
                                        min={0}
                                        max={30}
                                        error={errors.notify_before_days?.message}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Input
                                        {...register('school_name')}
                                        label="Nom de l'école"
                                        placeholder="Ex: École Primaire ABC"
                                        error={errors.school_name?.message}
                                    />
                                    <Input
                                        {...register('student_name')}
                                        label="Nom de l'étudiant"
                                        placeholder="Ex: Ahmed Mohammed"
                                        error={errors.student_name?.message}
                                    />
                                </div>

                                <Input
                                    {...register('whatsapp_number')}
                                    label="Numéro WhatsApp"
                                    placeholder="+212 6XX XXX XXX"
                                    error={errors.whatsapp_number?.message}
                                />

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Message de rappel
                                    </label>
                                    {templates?.items && templates.items.length > 0 && (
                                        <div className="mb-2">
                                            <select
                                                onChange={(e) => applyTemplate(e.target.value)}
                                                className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                            >
                                                <option value="">Utiliser un modèle...</option>
                                                {templates.items.map((t: { id: string; name: string }) => (
                                                    <option key={t.id} value={t.id}>
                                                        {t.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                    <textarea
                                        {...register('message')}
                                        rows={5}
                                        placeholder="Bonjour {name}, nous vous rappelons votre rendez-vous prévu le {date}..."
                                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                                    />
                                    {errors.message && (
                                        <p className="mt-1 text-sm text-red-500">{errors.message.message}</p>
                                    )}
                                    <p className="mt-1 text-xs text-gray-500">
                                        Variables disponibles : {'{name}'}, {'{school}'}, {'{date}'}
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Notes (optionnel)
                                    </label>
                                    <textarea
                                        {...register('notes')}
                                        rows={3}
                                        placeholder="Notes internes..."
                                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Preview and Actions */}
                        <div className="space-y-6">
                            {/* Preview */}
                            <Card>
                                <CardHeader>
                                    <h2 className="text-lg font-semibold text-gray-900">Aperçu du message</h2>
                                </CardHeader>
                                <CardContent>
                                    <div className="bg-emerald-50 rounded-xl p-4">
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                                                <span className="text-white text-sm font-medium">T+</span>
                                            </div>
                                            <span className="text-sm font-medium text-gray-900">Tazkeer+</span>
                                        </div>
                                        <p className="text-sm text-gray-700 whitespace-pre-wrap">
                                            {message || 'Votre message apparaîtra ici...'}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <Card>
                                <CardContent className="py-6 space-y-4">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={sendImmediately}
                                            onChange={(e) => setSendImmediately(e.target.checked)}
                                            className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                        />
                                        <span className="text-sm text-gray-700">Envoyer immédiatement</span>
                                    </label>

                                    <div className="flex flex-col gap-3">
                                        <Button
                                            type="submit"
                                            className="w-full"
                                            isLoading={createMutation.isPending}
                                        >
                                            {sendImmediately ? (
                                                <>
                                                    <Send className="w-5 h-5 mr-2" />
                                                    Créer et Envoyer
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-5 h-5 mr-2" />
                                                    Créer le Rappel
                                                </>
                                            )}
                                        </Button>
                                        <Button type="button" variant="outline" onClick={() => router.back()}>
                                            Annuler
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
