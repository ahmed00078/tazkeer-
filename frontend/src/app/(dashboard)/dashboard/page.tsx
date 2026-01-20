'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Bell, CheckCircle, XCircle, Ticket, Smartphone, Send } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { ActivityLog } from '@/components/dashboard/ActivityLog';
import { ReminderBarChart, StatusPieChart } from '@/components/dashboard/Charts';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { dashboardApi } from '@/lib/api';
import type { DashboardStatsResponse, ReminderChartData } from '@/types';

export default function DashboardPage() {
    const t = useTranslations('dashboard');

    const { data: statsData, isLoading: statsLoading } = useQuery<DashboardStatsResponse>({
        queryKey: ['dashboard-stats'],
        queryFn: dashboardApi.getStats,
    });

    const { data: chartData, isLoading: chartLoading } = useQuery<ReminderChartData>({
        queryKey: ['dashboard-chart'],
        queryFn: dashboardApi.getChartData,
    });

    const stats = statsData?.stats;
    const activities = statsData?.recent_activities || [];

    return (
        <div className="min-h-screen">
            <Header title={t('title')} subtitle={t('subtitle')} />

            <div className="p-6 space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatsCard
                        title={t('totalReminders')}
                        value={statsLoading ? '...' : stats?.total_reminders || 0}
                        icon={Bell}
                        color="emerald"
                        subtitle={t('allReminders')}
                    />
                    <StatsCard
                        title={t('activeReminders')}
                        value={statsLoading ? '...' : stats?.active_reminders || 0}
                        icon={CheckCircle}
                        color="blue"
                        subtitle={t('pendingSend')}
                    />
                    <StatsCard
                        title={t('todayTickets')}
                        value={statsLoading ? '...' : stats?.today_tickets || 0}
                        icon={Ticket}
                        color="purple"
                        subtitle={t('todayAppointments')}
                    />
                    <StatsCard
                        title={t('messagesSent')}
                        value={statsLoading ? '...' : stats?.messages_sent_today || 0}
                        icon={Send}
                        color="amber"
                        subtitle={t('today')}
                    />
                </div>

                {/* WhatsApp Status */}
                <Card className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0">
                    <CardContent className="flex items-center justify-between py-6">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                                <Smartphone className="w-7 h-7" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold">{t('whatsappStatus')}</h3>
                                <p className="text-white/80">
                                    {stats?.whatsapp_connected ? t('connectedReady') : t('notConnected')}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span
                                className={`w-3 h-3 rounded-full ${stats?.whatsapp_connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'
                                    }`}
                            />
                            <span className="font-medium">
                                {stats?.whatsapp_connected ? t('connected') : t('disconnected')}
                            </span>
                        </div>
                    </CardContent>
                </Card>

                {/* Charts and Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Bar Chart */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <h3 className="text-lg font-semibold text-gray-900">
                                {t('statsLast7Days')}
                            </h3>
                        </CardHeader>
                        <CardContent>
                            {chartLoading ? (
                                <div className="h-[300px] flex items-center justify-center">
                                    <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                                </div>
                            ) : chartData ? (
                                <ReminderBarChart data={chartData} />
                            ) : (
                                <div className="h-[300px] flex items-center justify-center text-gray-500">
                                    {t('noActivities')}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Pie Chart */}
                    <Card>
                        <CardHeader>
                            <h3 className="text-lg font-semibold text-gray-900">{t('statusDistribution')}</h3>
                        </CardHeader>
                        <CardContent>
                            {statsLoading ? (
                                <div className="h-[300px] flex items-center justify-center">
                                    <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                                </div>
                            ) : (
                                <StatusPieChart
                                    completed={stats?.completed_reminders || 0}
                                    pending={stats?.active_reminders || 0}
                                    failed={stats?.failed_reminders || 0}
                                />
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Activity */}
                <Card>
                    <CardHeader>
                        <h3 className="text-lg font-semibold text-gray-900">{t('recentActivities')}</h3>
                    </CardHeader>
                    <CardContent>
                        {statsLoading ? (
                            <div className="py-8 flex items-center justify-center">
                                <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                            </div>
                        ) : (
                            <ActivityLog activities={activities} />
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
