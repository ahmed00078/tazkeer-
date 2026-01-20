'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Bell, MessageSquare, Ticket, CheckCircle, Smartphone, WifiOff } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { dashboardApi } from '@/lib/api';
import { ReminderBarChart, StatusPieChart } from '@/components/dashboard/Charts';
import { ActivityLog } from '@/components/dashboard/ActivityLog';

export default function DashboardPage() {
    const t = useTranslations('dashboard');
    const tStatus = useTranslations('status');

    const { data: stats, isLoading: statsLoading } = useQuery({
        queryKey: ['dashboard-stats'],
        queryFn: dashboardApi.getStats,
    });

    const { data: chartData, isLoading: chartLoading } = useQuery({
        queryKey: ['dashboard-chart'],
        queryFn: dashboardApi.getChartData,
    });

    return (
        <div className="min-h-screen">
            <Header title={t('title')} subtitle={t('subtitle')} />

            <div className="p-6 space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatsCard
                        title={t('totalReminders')}
                        value={stats?.total_reminders || 0}
                        subtitle={t('allReminders')}
                        icon={Bell}
                        color="emerald"
                        loading={statsLoading}
                    />
                    <StatsCard
                        title={t('activeReminders')}
                        value={stats?.active_reminders || 0}
                        subtitle={t('waitingToSend')}
                        icon={CheckCircle}
                        color="blue"
                        loading={statsLoading}
                    />
                    <StatsCard
                        title={t('todayTickets')}
                        value={stats?.today_tickets || 0}
                        subtitle={t('todayAppointments')}
                        icon={Ticket}
                        color="purple"
                        loading={statsLoading}
                    />
                    <StatsCard
                        title={t('sentMessages')}
                        value={stats?.sent_messages || 0}
                        subtitle={t('today')}
                        icon={MessageSquare}
                        color="amber"
                        loading={statsLoading}
                    />
                </div>

                {/* WhatsApp Status */}
                <Card className={`${stats?.whatsapp_connected ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
                    <CardContent className="flex items-center justify-between py-4">
                        <div className="flex items-center gap-4">
                            {stats?.whatsapp_connected ? (
                                <Smartphone className="w-8 h-8 text-emerald-600" />
                            ) : (
                                <WifiOff className="w-8 h-8 text-red-600" />
                            )}
                            <div>
                                <h3 className="font-semibold text-gray-900">{t('whatsappStatus')}</h3>
                                <p className={stats?.whatsapp_connected ? 'text-emerald-600' : 'text-red-600'}>
                                    {stats?.whatsapp_connected ? tStatus('connected') : tStatus('disconnected')}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <h3 className="text-lg font-semibold text-gray-900">{t('reminderStats')}</h3>
                        </CardHeader>
                        <CardContent>
                            {chartLoading ? (
                                <div className="h-[300px] flex items-center justify-center">
                                    <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                                </div>
                            ) : chartData ? (
                                <ReminderBarChart data={chartData} />
                            ) : null}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <h3 className="text-lg font-semibold text-gray-900">{t('statusDistribution')}</h3>
                        </CardHeader>
                        <CardContent>
                            {chartLoading ? (
                                <div className="h-[300px] flex items-center justify-center">
                                    <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                                </div>
                            ) : (
                                <StatusPieChart
                                    completed={stats?.completed_reminders || 0}
                                    pending={stats?.pending_reminders || 0}
                                    failed={stats?.failed_reminders || 0}
                                />
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Activity */}
                <Card>
                    <CardHeader>
                        <h3 className="text-lg font-semibold text-gray-900">{t('recentActivity')}</h3>
                    </CardHeader>
                    <CardContent>
                        <ActivityLog activities={stats?.recent_activity || []} />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
