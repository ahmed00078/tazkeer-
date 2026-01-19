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

const registerSchema = z.object({
    full_name: z.string().min(2, 'Nom complet requis (min 2 caractères)'),
    email: z.string().email('Email invalide'),
    phone: z.string().optional(),
    password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const { register: registerUser } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
    });

    const onSubmit = async (data: RegisterFormData) => {
        setError('');
        setIsLoading(true);
        try {
            await registerUser({
                email: data.email,
                password: data.password,
                full_name: data.full_name,
                phone: data.phone,
            });
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : "Une erreur s'est produite";
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left side - Illustration */}
            <div className="hidden lg:flex flex-1 bg-gradient-to-br from-emerald-500 to-teal-600 items-center justify-center p-12">
                <div className="max-w-lg text-white text-center">
                    <div className="w-32 h-32 bg-white/20 rounded-3xl mx-auto mb-8 flex items-center justify-center backdrop-blur-sm">
                        <MessageSquare className="w-16 h-16" />
                    </div>
                    <h2 className="text-3xl font-bold mb-4">Rejoignez Tazkeer+</h2>
                    <p className="text-lg text-white/80">
                        Créez votre compte et commencez à automatiser vos rappels WhatsApp dès aujourd&apos;hui.
                    </p>
                </div>
            </div>

            {/* Right side - Form */}
            <div className="flex-1 flex items-center justify-center px-8 py-12">
                <div className="w-full max-w-md">
                    {/* Logo */}
                    <div className="flex items-center gap-3 mb-8 lg:hidden">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                            <MessageSquare className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                                Tazkeer+
                            </h1>
                        </div>
                    </div>

                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Créer un compte</h2>
                    <p className="text-gray-500 mb-8">
                        Inscrivez-vous pour commencer à utiliser Tazkeer+
                    </p>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <Input
                            {...register('full_name')}
                            label="Nom complet"
                            placeholder="Votre nom complet"
                            error={errors.full_name?.message}
                        />

                        <Input
                            {...register('email')}
                            type="email"
                            label="Adresse email"
                            placeholder="exemple@email.com"
                            error={errors.email?.message}
                        />

                        <Input
                            {...register('phone')}
                            type="tel"
                            label="Téléphone (optionnel)"
                            placeholder="+212 6XX XXX XXX"
                            error={errors.phone?.message}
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

                        <Input
                            {...register('confirmPassword')}
                            type="password"
                            label="Confirmer le mot de passe"
                            placeholder="••••••••"
                            error={errors.confirmPassword?.message}
                        />

                        <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
                            Créer mon compte
                        </Button>
                    </form>

                    <p className="mt-8 text-center text-gray-500">
                        Déjà un compte ?{' '}
                        <Link href="/login" className="text-emerald-600 hover:text-emerald-700 font-medium">
                            Connectez-vous
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
