'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { User, Lock, Globe, Bell, Eye, EyeOff, Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/lib/auth';
import { useLocale } from '@/lib/locale';
import { userApi } from '@/lib/api';
import { locales, localeNames, type Locale } from '@/lib/locales';

export default function SettingsPage() {
    const t = useTranslations('settings');
    const tCommon = useTranslations('common');
    const { user, refreshUser } = useAuth();
    const { locale, setLocale } = useLocale();
    const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');
    const [showPassword, setShowPassword] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const { register: registerProfile, handleSubmit: handleProfileSubmit, formState: { errors: profileErrors } } = useForm({
        defaultValues: {
            full_name: user?.full_name || '',
            email: user?.email || '',
            phone: user?.phone || '',
        },
    });

    const { register: registerPassword, handleSubmit: handlePasswordSubmit, formState: { errors: passwordErrors }, reset: resetPassword } = useForm({
        defaultValues: {
            current_password: '',
            new_password: '',
            confirm_password: '',
        },
    });

    const updateProfileMutation = useMutation({
        mutationFn: (data: { full_name: string; phone: string }) => userApi.update(data),
        onSuccess: () => {
            refreshUser();
            setSuccessMessage(t('profileUpdated'));
            setTimeout(() => setSuccessMessage(''), 3000);
        },
    });

    const updatePasswordMutation = useMutation({
        mutationFn: (data: { current_password: string; new_password: string }) =>
            userApi.updatePassword(data.current_password, data.new_password),
        onSuccess: () => {
            resetPassword();
            setSuccessMessage(t('passwordUpdated'));
            setTimeout(() => setSuccessMessage(''), 3000);
        },
    });

    const onProfileSubmit = (data: { full_name: string; phone: string }) => {
        updateProfileMutation.mutate(data);
    };

    const onPasswordSubmit = (data: { current_password: string; new_password: string; confirm_password: string }) => {
        if (data.new_password !== data.confirm_password) {
            return;
        }
        updatePasswordMutation.mutate({
            current_password: data.current_password,
            new_password: data.new_password,
        });
    };

    const handleLanguageChange = (newLocale: string) => {
        setLocale(newLocale as Locale);
    };

    const tabs = [
        { id: 'profile', label: t('profile'), icon: User },
        { id: 'security', label: t('security'), icon: Lock },
        { id: 'notifications', label: t('notifications'), icon: Bell },
    ];

    return (
        <div className="min-h-screen">
            <Header title={t('title')} subtitle={t('subtitle')} />

            <div className="p-6">
                {successMessage && (
                    <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 flex items-center gap-2">
                        <Check className="w-5 h-5" />
                        {successMessage}
                    </div>
                )}

                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Sidebar */}
                    <div className="lg:w-64 flex-shrink-0">
                        <Card>
                            <CardContent className="p-2">
                                <nav className="space-y-1">
                                    {tabs.map((tab) => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id as typeof activeTab)}
                                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === tab.id
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : 'text-gray-600 hover:bg-gray-50'
                                                }`}
                                        >
                                            <tab.icon className="w-5 h-5" />
                                            <span className="font-medium">{tab.label}</span>
                                        </button>
                                    ))}
                                </nav>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                        {activeTab === 'profile' && (
                            <Card>
                                <CardHeader>
                                    <h2 className="text-lg font-semibold text-gray-900">{t('profileInfo')}</h2>
                                    <p className="text-sm text-gray-500">{t('updateProfile')}</p>
                                </CardHeader>
                                <CardContent>
                                    <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-6">
                                        <div className="flex items-center gap-6 mb-8">
                                            <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                                {user?.full_name?.charAt(0) || 'U'}
                                            </div>
                                            <div>
                                                <Button type="button" variant="outline" size="sm">
                                                    {t('changePhoto')}
                                                </Button>
                                                <p className="text-xs text-gray-500 mt-1">{t('photoHint')}</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <Input
                                                {...registerProfile('full_name', { required: true })}
                                                label={tCommon('fullName') || 'Nom complet'}
                                                error={profileErrors.full_name?.message}
                                            />
                                            <Input
                                                {...registerProfile('email')}
                                                type="email"
                                                label="Email"
                                                disabled
                                                className="bg-gray-50"
                                            />
                                            <Input
                                                {...registerProfile('phone')}
                                                label={tCommon('phone') || 'Téléphone'}
                                                placeholder="+212 6XX XXX XXX"
                                            />

                                            {/* Language Selector */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    <Globe className="w-4 h-4 inline-block ltr:mr-1 rtl:ml-1" />
                                                    {t('language')}
                                                </label>
                                                <select
                                                    value={locale}
                                                    onChange={(e) => handleLanguageChange(e.target.value)}
                                                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                                                >
                                                    {locales.map((loc) => (
                                                        <option key={loc} value={loc}>
                                                            {localeNames[loc]}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <div className="flex justify-end">
                                            <Button type="submit" isLoading={updateProfileMutation.isPending}>
                                                {t('saveChanges')}
                                            </Button>
                                        </div>
                                    </form>
                                </CardContent>
                            </Card>
                        )}

                        {activeTab === 'security' && (
                            <Card>
                                <CardHeader>
                                    <h2 className="text-lg font-semibold text-gray-900">{t('security')}</h2>
                                    <p className="text-sm text-gray-500">{t('subtitle')}</p>
                                </CardHeader>
                                <CardContent>
                                    <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-6 max-w-md">
                                        <div className="relative">
                                            <Input
                                                {...registerPassword('current_password', { required: true })}
                                                type={showPassword ? 'text' : 'password'}
                                                label={t('currentPassword')}
                                                error={passwordErrors.current_password?.message}
                                            />
                                            <button
                                                type="button"
                                                className="absolute ltr:right-3 rtl:left-3 top-9 text-gray-500"
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                        <Input
                                            {...registerPassword('new_password', {
                                                required: true,
                                                minLength: { value: 8, message: 'Minimum 8 caractères' }
                                            })}
                                            type="password"
                                            label={t('newPassword')}
                                            error={passwordErrors.new_password?.message}
                                        />
                                        <Input
                                            {...registerPassword('confirm_password', { required: true })}
                                            type="password"
                                            label={t('confirmNewPassword')}
                                            error={passwordErrors.confirm_password?.message}
                                        />
                                        <Button type="submit" isLoading={updatePasswordMutation.isPending}>
                                            {t('updatePassword')}
                                        </Button>
                                    </form>

                                    <div className="mt-8 pt-8 border-t">
                                        <h3 className="font-medium text-gray-900 mb-4">{t('twoFactor')}</h3>
                                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                            <div>
                                                <p className="font-medium text-gray-900">{t('twoFactorDisabled')}</p>
                                                <p className="text-sm text-gray-500">{t('twoFactorDesc')}</p>
                                            </div>
                                            <Button variant="outline">{t('enable')}</Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {activeTab === 'notifications' && (
                            <Card>
                                <CardHeader>
                                    <h2 className="text-lg font-semibold text-gray-900">{t('notifications')}</h2>
                                    <p className="text-sm text-gray-500">{t('subtitle')}</p>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {[
                                        { title: t('emailReminders'), desc: t('emailRemindersDesc') },
                                        { title: t('dailyReports'), desc: t('dailyReportsDesc') },
                                        { title: t('whatsappAlerts'), desc: t('whatsappAlertsDesc') },
                                        { title: t('productUpdates'), desc: t('productUpdatesDesc') },
                                    ].map((item, index) => (
                                        <div key={index} className="flex items-center justify-between py-3 border-b last:border-0">
                                            <div>
                                                <p className="font-medium text-gray-900">{item.title}</p>
                                                <p className="text-sm text-gray-500">{item.desc}</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input type="checkbox" className="sr-only peer" defaultChecked={index < 2} />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                                            </label>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
