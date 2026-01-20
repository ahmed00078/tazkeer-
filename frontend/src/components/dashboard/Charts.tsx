'use client';

import { useTranslations } from 'next-intl';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
} from 'recharts';

interface ReminderChartProps {
    data: {
        labels: string[];
        completed: number[];
        pending: number[];
        failed: number[];
    };
}

export function ReminderBarChart({ data }: ReminderChartProps) {
    const t = useTranslations('status');

    const chartData = data.labels.map((label, index) => ({
        name: label,
        [t('completed')]: data.completed[index],
        [t('pending')]: data.pending[index],
        [t('failed')]: data.failed[index],
    }));

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                <Tooltip
                    contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '12px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                />
                <Bar dataKey={t('completed')} fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey={t('pending')} fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey={t('failed')} fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    );
}

interface StatusPieChartProps {
    completed: number;
    pending: number;
    failed: number;
}

export function StatusPieChart({ completed, pending, failed }: StatusPieChartProps) {
    const t = useTranslations('status');
    const tDashboard = useTranslations('dashboard');
    const total = completed + pending + failed;

    if (total === 0) {
        return (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
                {tDashboard('noActivities')}
            </div>
        );
    }

    const data = [
        { name: t('completed'), value: completed, color: '#10b981' },
        { name: t('pending'), value: pending, color: '#f59e0b' },
        { name: t('failed'), value: failed, color: '#ef4444' },
    ].filter((item) => item.value > 0);

    return (
        <ResponsiveContainer width="100%" height={300}>
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                </Pie>
                <Tooltip
                    contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '12px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );
}
