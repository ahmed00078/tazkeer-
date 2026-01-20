import { redirect } from '@/routing';
import { routing } from '@/routing';

interface LocalePageProps {
    params: Promise<{ locale: string }>;
}

export default async function LocalePage({ params }: LocalePageProps) {
    const { locale } = await params;

    // Validate and redirect to dashboard
    if (routing.locales.includes(locale as 'fr' | 'en' | 'ar')) {
        redirect({ href: '/dashboard', locale: locale as 'fr' | 'en' | 'ar' });
    }

    redirect({ href: '/dashboard', locale: 'fr' });
}
