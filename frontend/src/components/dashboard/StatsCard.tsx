'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: LucideIcon;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    color?: 'emerald' | 'blue' | 'purple' | 'amber' | 'red';
}

export function StatsCard({ title, value, subtitle, icon: Icon, trend, color = 'emerald' }: StatsCardProps) {
    const colors = {
        emerald: {
            bg: 'from-emerald-500 to-teal-600',
            shadow: 'shadow-emerald-500/30',
            light: 'bg-emerald-50',
            text: 'text-emerald-600',
        },
        blue: {
            bg: 'from-blue-500 to-indigo-600',
            shadow: 'shadow-blue-500/30',
            light: 'bg-blue-50',
            text: 'text-blue-600',
        },
        purple: {
            bg: 'from-purple-500 to-pink-600',
            shadow: 'shadow-purple-500/30',
            light: 'bg-purple-50',
            text: 'text-purple-600',
        },
        amber: {
            bg: 'from-amber-500 to-orange-600',
            shadow: 'shadow-amber-500/30',
            light: 'bg-amber-50',
            text: 'text-amber-600',
        },
        red: {
            bg: 'from-red-500 to-rose-600',
            shadow: 'shadow-red-500/30',
            light: 'bg-red-50',
            text: 'text-red-600',
        },
    };

    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:border-emerald-200 transition-all duration-300 group">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
                    {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
                    {trend && (
                        <div className={cn(
                            'flex items-center gap-1 mt-2 text-sm font-medium',
                            trend.isPositive ? 'text-emerald-600' : 'text-red-600'
                        )}>
                            <span>{trend.isPositive ? '↑' : '↓'}</span>
                            <span>{Math.abs(trend.value)}%</span>
                            <span className="text-gray-400 font-normal">vs hier</span>
                        </div>
                    )}
                </div>
                <div className={cn(
                    'w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-300',
                    (colors[color] || colors.emerald).bg,
                    (colors[color] || colors.emerald).shadow
                )}>
                    <Icon className="w-7 h-7 text-white" />
                </div>
            </div>
        </div>
    );
}
