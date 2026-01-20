import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/routing';
import { Providers } from "@/components/providers";

type Locale = 'fr' | 'en' | 'ar';

const localeDirections: Record<Locale, 'ltr' | 'rtl'> = {
    fr: 'ltr',
    en: 'ltr',
    ar: 'rtl',
};

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
    children,
    params,
}: LocaleLayoutProps) {
    const { locale } = await params;

    // Validate locale
    if (!routing.locales.includes(locale as Locale)) {
        notFound();
    }

    // Enable static rendering
    setRequestLocale(locale);

    const messages = await getMessages();
    const direction = localeDirections[locale as Locale];
    const isArabic = locale === 'ar';

    return (
        <div lang={locale} dir={direction} className={isArabic ? 'font-arabic' : 'font-sans'}>
            <NextIntlClientProvider messages={messages}>
                <Providers locale={locale} messages={messages}>
                    {children}
                </Providers>
            </NextIntlClientProvider>
        </div>
    );
}
