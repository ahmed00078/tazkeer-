'use client';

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
    const chartData = data.labels.map((label, index) => ({
        name: label,
        Complétés: data.completed[index],
        'En attente': data.pending[index],
        Échoués: data.failed[index],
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
                <Bar dataKey="Complétés" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="En attente" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Échoués" fill="#ef4444" radius={[4, 4, 0, 0]} />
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
    const total = completed + pending + failed;

    if (total === 0) {
        return (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
                Aucune donnée disponible
            </div>
        );
    }

    const data = [
        { name: 'Complétés', value: completed, color: '#10b981' },
        { name: 'En attente', value: pending, color: '#f59e0b' },
        { name: 'Échoués', value: failed, color: '#ef4444' },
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
