'use client';

import { useTranslations } from 'next-intl';
import { formatRelativeTime } from '@/lib/utils';
import type { ActivityLogItem } from '@/types';
import {
    Bell,
    CheckCircle,
    MessageSquare,
    Smartphone,
    XCircle,
    Send
} from 'lucide-react';

interface ActivityLogProps {
    activities: ActivityLogItem[];
}

const actionIcons: Record<string, typeof Bell> = {
    reminder_created: Bell,
    reminder_completed: CheckCircle,
    reminder_failed: XCircle,
    whatsapp_connected: Smartphone,
    whatsapp_disconnected: Smartphone,
    whatsapp_connect_initiated: Smartphone,
    bulk_message_sending: Send,
    message_sent: MessageSquare,
};

const actionColors: Record<string, string> = {
    reminder_created: 'bg-blue-100 text-blue-600',
    reminder_completed: 'bg-emerald-100 text-emerald-600',
    reminder_failed: 'bg-red-100 text-red-600',
    whatsapp_connected: 'bg-green-100 text-green-600',
    whatsapp_disconnected: 'bg-gray-100 text-gray-600',
    whatsapp_connect_initiated: 'bg-yellow-100 text-yellow-600',
    bulk_message_sending: 'bg-purple-100 text-purple-600',
    message_sent: 'bg-blue-100 text-blue-600',
};

const actionKeys: Record<string, string> = {
    reminder_created: 'reminderCreated',
    reminder_completed: 'reminderCompleted',
    reminder_failed: 'reminderFailed',
    whatsapp_connected: 'whatsappConnected',
    whatsapp_disconnected: 'whatsappDisconnected',
    whatsapp_connect_initiated: 'whatsappConnectInitiated',
    bulk_message_sending: 'bulkMessageSending',
    message_sent: 'messageSent',
};

export function ActivityLog({ activities }: ActivityLogProps) {
    const t = useTranslations('activity');
    const tDashboard = useTranslations('dashboard');

    if (activities.length === 0) {
        return (
            <div className="text-center py-8 text-gray-500">
                {tDashboard('noActivities')}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {activities.map((activity) => {
                const Icon = actionIcons[activity.action] || Bell;
                const colorClass = actionColors[activity.action] || 'bg-gray-100 text-gray-600';
                const labelKey = actionKeys[activity.action];
                const label = labelKey ? t(labelKey) : activity.action;

                return (
                    <div
                        key={activity.id}
                        className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorClass}`}>
                            <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">{label}</p>
                            {activity.details && (
                                <p className="text-sm text-gray-500 truncate">{activity.details}</p>
                            )}
                        </div>
                        <p className="text-xs text-gray-400 whitespace-nowrap">
                            {formatRelativeTime(activity.created_at)}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}
