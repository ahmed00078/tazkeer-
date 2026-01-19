'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MessageSquare, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const loginSchema = z.object({
    email: z.string().email('Email invalide'),
    password: z.string().min(1, 'Mot de passe requis'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
    const { login } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data: LoginFormData) => {
        setError('');
        setIsLoading(true);
        try {
            await login(data.email, data.password);
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Email ou mot de passe incorrect';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left side - Form */}
            <div className="flex-1 flex items-center justify-center px-8">
                <div className="w-full max-w-md">
                    {/* Logo */}
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                            <MessageSquare className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                                Tazkeer+
                            </h1>
                            <p className="text-sm text-gray-500">Rappels WhatsApp</p>
                        </div>
                    </div>

                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Connexion</h2>
                    <p className="text-gray-500 mb-8">
                        Connectez-vous pour accéder à votre tableau de bord
                    </p>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <Input
                            {...register('email')}
                            type="email"
                            label="Adresse email"
                            placeholder="exemple@email.com"
                            error={errors.email?.message}
                        />

                        <div className="relative">
                            <Input
                                {...register('password')}
                                type={showPassword ? 'text' : 'password'}
                                label="Mot de passe"
                                placeholder="••••••••"
                                error={errors.password?.message}
                            />
                            <button
                                type="button"
                                className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                                <span className="text-sm text-gray-600">Se souvenir de moi</span>
                            </label>
                            <Link href="/forgot-password" className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">
                                Mot de passe oublié ?
                            </Link>
                        </div>

                        <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
                            Se connecter
                        </Button>
                    </form>

                    <p className="mt-8 text-center text-gray-500">
                        Pas encore de compte ?{' '}
                        <Link href="/register" className="text-emerald-600 hover:text-emerald-700 font-medium">
                            Inscrivez-vous
                        </Link>
                    </p>
                </div>
            </div>

            {/* Right side - Illustration */}
            <div className="hidden lg:flex flex-1 bg-gradient-to-br from-emerald-500 to-teal-600 items-center justify-center p-12">
                <div className="max-w-lg text-white text-center">
                    <div className="w-32 h-32 bg-white/20 rounded-3xl mx-auto mb-8 flex items-center justify-center backdrop-blur-sm">
                        <MessageSquare className="w-16 h-16" />
                    </div>
                    <h2 className="text-3xl font-bold mb-4">Gérez vos rappels efficacement</h2>
                    <p className="text-lg text-white/80">
                        Automatisez l&apos;envoi de rappels WhatsApp pour vos étudiants et clients.
                        Ne manquez plus jamais un rendez-vous ou un paiement.
                    </p>
                    <div className="mt-8 flex justify-center gap-2">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                        <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                        <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
