// API Types for Tazkeer+

// User types
export interface User {
    id: string;
    email: string;
    full_name: string;
    phone: string | null;
    language: string;
    two_factor_enabled: boolean;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface UserUpdate {
    full_name?: string;
    phone?: string;
    language?: string;
    two_factor_enabled?: boolean;
}

// Auth types
export interface LoginRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
}

export interface Token {
    access_token: string;
    token_type: string;
}

// Reminder types
export type ReminderStatus = 'pending' | 'sent' | 'completed' | 'failed' | 'cancelled';

export interface Reminder {
    id: string;
    user_id: string;
    appointment_date: string;
    school_name: string;
    student_name: string;
    message: string;
    whatsapp_number: string;
    notify_before_days: number;
    notes: string | null;
    status: ReminderStatus;
    sent_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface ReminderCreate {
    appointment_date: string;
    school_name: string;
    student_name: string;
    message: string;
    whatsapp_number: string;
    notify_before_days?: number;
    notes?: string;
    send_immediately?: boolean;
}

export interface ReminderUpdate {
    appointment_date?: string;
    school_name?: string;
    student_name?: string;
    message?: string;
    whatsapp_number?: string;
    notify_before_days?: number;
    notes?: string;
    status?: ReminderStatus;
}

export interface ReminderListResponse {
    items: Reminder[];
    total: number;
    page: number;
    per_page: number;
}

// Ticket types
export type TicketStatus = 'active' | 'pending' | 'completed' | 'cancelled';

export interface Ticket {
    id: string;
    user_id: string;
    title: string;
    client_name: string;
    appointment_date: string;
    status: TicketStatus;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export interface TicketCreate {
    title: string;
    client_name: string;
    appointment_date: string;
    notes?: string;
}

export interface TicketUpdate {
    title?: string;
    client_name?: string;
    appointment_date?: string;
    notes?: string;
    status?: TicketStatus;
}

export interface TicketListResponse {
    items: Ticket[];
    total: number;
    page: number;
    per_page: number;
}

// WhatsApp types
export type WhatsAppStatus = 'disconnected' | 'connecting' | 'connected' | 'failed';

export interface WhatsAppStatusResponse {
    is_connected: boolean;
    phone_number: string | null;
    last_connected_at: string | null;
    status: WhatsAppStatus;
}

export interface WhatsAppQRCodeResponse {
    qr_code: string;
    expires_at: string;
}

// Bulk Message types
export type MessageStatus = 'draft' | 'scheduled' | 'sending' | 'completed' | 'failed' | 'cancelled';

export interface Recipient {
    phone_number: string;
    name?: string;
    variables?: Record<string, string>;
}

export interface BulkMessage {
    id: string;
    user_id: string;
    title: string;
    message_template: string;
    recipients: Recipient[];
    status: MessageStatus;
    sent_count: number;
    failed_count: number;
    scheduled_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface BulkMessageCreate {
    title: string;
    message_template: string;
    recipients?: Recipient[];
    scheduled_at?: string;
}

export interface BulkMessageListResponse {
    items: BulkMessage[];
    total: number;
    page: number;
    per_page: number;
}

// Subscription types
export interface Subscription {
    id: string;
    user_id: string;
    plan_type: string;
    start_date: string;
    end_date: string | null;
    is_active: boolean;
    features: {
        unlimited_whatsapp?: boolean;
        priority_support?: boolean;
        analytics_dashboard?: boolean;
        api_access?: boolean;
        max_reminders?: number;
        max_bulk_messages?: number;
    };
    days_remaining: number | null;
    created_at: string;
}

// Dashboard types
export interface DashboardStats {
    total_reminders: number;
    active_reminders: number;
    completed_reminders: number;
    failed_reminders: number;
    total_tickets: number;
    today_tickets: number;
    whatsapp_connected: boolean;
    messages_sent_today: number;
}

export interface ActivityLogItem {
    id: string;
    action: string;
    details: string | null;
    created_at: string;
}

export interface DashboardStatsResponse {
    stats: DashboardStats;
    recent_activities: ActivityLogItem[];
}

export interface ReminderChartData {
    labels: string[];
    completed: number[];
    pending: number[];
    failed: number[];
}

// Message Template types
export interface MessageTemplate {
    id: string;
    user_id: string;
    name: string;
    content: string;
    variables: string[];
    created_at: string;
    updated_at: string;
}

export interface MessageTemplateCreate {
    name: string;
    content: string;
    variables?: string[];
}

export interface MessageTemplateListResponse {
    items: MessageTemplate[];
    total: number;
}
