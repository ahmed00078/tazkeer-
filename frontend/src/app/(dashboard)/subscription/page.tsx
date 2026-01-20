'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { CreditCard, Check, Star, Zap, Shield, BarChart3, Code, Clock } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { subscriptionApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { Subscription } from '@/types';

export default function SubscriptionPage() {
    const t = useTranslations('subscription');

    const { data: subscription, isLoading } = useQuery<Subscription>({
        queryKey: ['subscription'],
        queryFn: subscriptionApi.getCurrent,
    });

    const features = [
        {
            icon: Star,
            name: t('unlimitedWhatsApp'),
            included: subscription?.features?.unlimited_whatsapp || false,
            description: t('unlimitedWhatsAppDesc')
        },
        {
            icon: Shield,
            name: t('prioritySupport'),
            included: subscription?.features?.priority_support || false,
            description: t('prioritySupportDesc')
        },
        {
            icon: BarChart3,
            name: t('analyticsDashboard'),
            included: subscription?.features?.analytics_dashboard || true,
            description: t('analyticsDashboardDesc')
        },
        {
            icon: Code,
            name: t('apiAccess'),
            included: subscription?.features?.api_access || false,
            description: t('apiAccessDesc')
        },
    ];

    const plans = [
        {
            name: t('free'),
            price: '0',
            period: t('forever'),
            features: ['100 rappels/mois', '10 messages en masse', 'Tableau de bord basique', 'Support email'],
            current: subscription?.plan_type === 'free',
        },
        {
            name: t('pro'),
            price: '99',
            period: `MAD${t('perMonth')}`,
            features: ['Rappels illimités', 'Messages illimités', 'Tableau de bord avancé', 'Support prioritaire', 'Accès API'],
            current: subscription?.plan_type === 'pro',
            recommended: true,
        },
        {
            name: t('enterprise'),
            price: t('custom'),
            period: '',
            features: ['Tout de Pro', 'Multi-utilisateurs', 'Formation dédiée', 'Intégration personnalisée', 'SLA garanti'],
            current: subscription?.plan_type === 'enterprise',
        },
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Header title={t('title')} subtitle={t('subtitle')} />

            <div className="p-6 space-y-6">
                {/* Current Subscription Status */}
                <Card className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0">
                    <CardContent className="p-8">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                                    <CreditCard className="w-8 h-8" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <h2 className="text-2xl font-bold">{t('currentPlan')} {subscription?.plan_type?.toUpperCase() || 'FREE'}</h2>
                                        {subscription?.is_active && (
                                            <Badge variant="success" className="bg-white/20 text-white">
                                                {t('active')}
                                            </Badge>
                                        )}
                                    </div>
                                    {subscription?.end_date && (
                                        <p className="text-white/80">
                                            {t('expiresOn')} {formatDate(subscription.end_date)}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="text-end">
                                {subscription?.days_remaining !== null && subscription?.days_remaining !== undefined && (
                                    <div className="flex items-center gap-2 text-white/80">
                                        <Clock className="w-5 h-5" />
                                        <span className="text-lg font-semibold">{subscription.days_remaining} {t('daysRemaining')}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Features Grid */}
                <Card>
                    <CardHeader>
                        <h3 className="text-lg font-semibold text-gray-900">{t('featuresIncluded')}</h3>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {features.map((feature) => (
                                <div
                                    key={feature.name}
                                    className={`flex items-start gap-4 p-4 rounded-xl ${feature.included ? 'bg-emerald-50' : 'bg-gray-50'
                                        }`}
                                >
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${feature.included ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-200 text-gray-400'
                                        }`}>
                                        <feature.icon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-medium text-gray-900">{feature.name}</h4>
                                            {feature.included ? (
                                                <Check className="w-4 h-4 text-emerald-600" />
                                            ) : (
                                                <span className="text-xs text-gray-400">{t('notIncluded')}</span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-500">{feature.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Usage Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card>
                        <CardContent className="py-6 text-center">
                            <p className="text-3xl font-bold text-gray-900">
                                {subscription?.features?.max_reminders || 100}
                            </p>
                            <p className="text-sm text-gray-500">{t('maxReminders')}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="py-6 text-center">
                            <p className="text-3xl font-bold text-gray-900">
                                {subscription?.features?.max_bulk_messages || 10}
                            </p>
                            <p className="text-sm text-gray-500">{t('maxBulkMessages')}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="py-6 text-center">
                            <p className="text-3xl font-bold text-emerald-600">∞</p>
                            <p className="text-sm text-gray-500">{t('messageTemplates')}</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Plans */}
                <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-6">{t('choosePlan')}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {plans.map((plan) => (
                            <Card
                                key={plan.name}
                                className={`relative ${plan.recommended ? 'border-2 border-emerald-500 shadow-lg' : ''}`}
                            >
                                {plan.recommended && (
                                    <div className="absolute -top-3 start-1/2 -translate-x-1/2 rtl:translate-x-1/2">
                                        <Badge variant="success" className="bg-emerald-500 text-white px-3">
                                            {t('recommended')}
                                        </Badge>
                                    </div>
                                )}
                                <CardContent className="p-6">
                                    <h4 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h4>
                                    <div className="mb-6">
                                        <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                                        {plan.period && <span className="text-gray-500 ms-1">{plan.period}</span>}
                                    </div>
                                    <ul className="space-y-3 mb-6">
                                        {plan.features.map((feature) => (
                                            <li key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                                                <Check className="w-4 h-4 text-emerald-500" />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                    <Button
                                        variant={plan.current ? 'secondary' : plan.recommended ? 'primary' : 'outline'}
                                        className="w-full"
                                        disabled={plan.current}
                                    >
                                        {plan.current ? t('currentPlanBtn') : t('choosePlanBtn')}
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
