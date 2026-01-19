'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Lock, Globe, Bell, Eye, EyeOff, Check } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/lib/auth';
import { userApi } from '@/lib/api';

export default function SettingsPage() {
    const { user, refreshUser } = useAuth();
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');
    const [showPassword, setShowPassword] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const { register: registerProfile, handleSubmit: handleProfileSubmit, formState: { errors: profileErrors } } = useForm({
        defaultValues: {
            full_name: user?.full_name || '',
            email: user?.email || '',
            phone: user?.phone || '',
            language: user?.language || 'fr',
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
        mutationFn: (data: { full_name: string; phone: string; language: string }) => userApi.update(data),
        onSuccess: () => {
            refreshUser();
            setSuccessMessage('Profil mis à jour avec succès');
            setTimeout(() => setSuccessMessage(''), 3000);
        },
    });

    const updatePasswordMutation = useMutation({
        mutationFn: (data: { current_password: string; new_password: string }) =>
            userApi.updatePassword(data.current_password, data.new_password),
        onSuccess: () => {
            resetPassword();
            setSuccessMessage('Mot de passe mis à jour avec succès');
            setTimeout(() => setSuccessMessage(''), 3000);
        },
    });

    const onProfileSubmit = (data: { full_name: string; phone: string; language: string }) => {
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

    const tabs = [
        { id: 'profile', label: 'Profil', icon: User },
        { id: 'security', label: 'Sécurité', icon: Lock },
        { id: 'notifications', label: 'Notifications', icon: Bell },
    ];

    return (
        <div className="min-h-screen">
            <Header title="Paramètres" subtitle="Gérez vos préférences et votre compte" />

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
                                    <h2 className="text-lg font-semibold text-gray-900">Informations du profil</h2>
                                    <p className="text-sm text-gray-500">Mettez à jour vos informations personnelles</p>
                                </CardHeader>
                                <CardContent>
                                    <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-6">
                                        <div className="flex items-center gap-6 mb-8">
                                            <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                                {user?.full_name?.charAt(0) || 'U'}
                                            </div>
                                            <div>
                                                <Button type="button" variant="outline" size="sm">
                                                    Changer la photo
                                                </Button>
                                                <p className="text-xs text-gray-500 mt-1">JPG, PNG ou GIF. Max 2MB</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <Input
                                                {...registerProfile('full_name', { required: 'Nom requis' })}
                                                label="Nom complet"
                                                error={profileErrors.full_name?.message}
                                            />
                                            <Input
                                                {...registerProfile('email')}
                                                type="email"
                                                label="Adresse email"
                                                disabled
                                                className="bg-gray-50"
                                            />
                                            <Input
                                                {...registerProfile('phone')}
                                                label="Téléphone"
                                                placeholder="+212 6XX XXX XXX"
                                            />
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Langue</label>
                                                <select
                                                    {...registerProfile('language')}
                                                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                                >
                                                    <option value="fr">Français</option>
                                                    <option value="ar">العربية</option>
                                                    <option value="en">English</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="flex justify-end">
                                            <Button type="submit" isLoading={updateProfileMutation.isPending}>
                                                Enregistrer les modifications
                                            </Button>
                                        </div>
                                    </form>
                                </CardContent>
                            </Card>
                        )}

                        {activeTab === 'security' && (
                            <Card>
                                <CardHeader>
                                    <h2 className="text-lg font-semibold text-gray-900">Sécurité</h2>
                                    <p className="text-sm text-gray-500">Gérez votre mot de passe et la sécurité du compte</p>
                                </CardHeader>
                                <CardContent>
                                    <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-6 max-w-md">
                                        <div className="relative">
                                            <Input
                                                {...registerPassword('current_password', { required: 'Mot de passe actuel requis' })}
                                                type={showPassword ? 'text' : 'password'}
                                                label="Mot de passe actuel"
                                                error={passwordErrors.current_password?.message}
                                            />
                                            <button
                                                type="button"
                                                className="absolute right-3 top-9 text-gray-500"
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                        <Input
                                            {...registerPassword('new_password', {
                                                required: 'Nouveau mot de passe requis',
                                                minLength: { value: 8, message: 'Minimum 8 caractères' }
                                            })}
                                            type="password"
                                            label="Nouveau mot de passe"
                                            error={passwordErrors.new_password?.message}
                                        />
                                        <Input
                                            {...registerPassword('confirm_password', { required: 'Confirmation requise' })}
                                            type="password"
                                            label="Confirmer le nouveau mot de passe"
                                            error={passwordErrors.confirm_password?.message}
                                        />
                                        <Button type="submit" isLoading={updatePasswordMutation.isPending}>
                                            Mettre à jour le mot de passe
                                        </Button>
                                    </form>

                                    <div className="mt-8 pt-8 border-t">
                                        <h3 className="font-medium text-gray-900 mb-4">Authentification à deux facteurs</h3>
                                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                            <div>
                                                <p className="font-medium text-gray-900">2FA désactivé</p>
                                                <p className="text-sm text-gray-500">Ajoutez une couche de sécurité supplémentaire</p>
                                            </div>
                                            <Button variant="outline">Activer</Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {activeTab === 'notifications' && (
                            <Card>
                                <CardHeader>
                                    <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
                                    <p className="text-sm text-gray-500">Configurez vos préférences de notification</p>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {[
                                        { title: 'Rappels par email', desc: 'Recevez un email pour chaque rappel envoyé' },
                                        { title: 'Rapports quotidiens', desc: 'Résumé de vos activités chaque matin' },
                                        { title: 'Alertes WhatsApp', desc: 'Notifications sur les problèmes de connexion' },
                                        { title: 'Mises à jour produit', desc: 'Nouveautés et améliorations de Tazkeer+' },
                                    ].map((item, index) => (
                                        <div key={index} className="flex items-center justify-between py-3 border-b last:border-0">
                                            <div>
                                                <p className="font-medium text-gray-900">{item.title}</p>
                                                <p className="text-sm text-gray-500">{item.desc}</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input type="checkbox" className="sr-only peer" defaultChecked={index < 2} />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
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
