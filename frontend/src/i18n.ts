import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { locales, defaultLocale, type Locale } from '@/lib/locales';

// Import messages statically - path from src/ to frontend/messages/
import fr from '../messages/fr.json';
import en from '../messages/en.json';
import ar from '../messages/ar.json';

const messages: Record<Locale, typeof fr> = {
    fr,
    en,
    ar,
};

export default getRequestConfig(async () => {
    const cookieStore = await cookies();
    const localeCookie = cookieStore.get('NEXT_LOCALE');
    const locale = (localeCookie?.value as Locale) || defaultLocale;

    // Validate locale
    const validLocale = locales.includes(locale as Locale) ? locale : defaultLocale;

    return {
        locale: validLocale,
        messages: messages[validLocale as Locale],
    };
});
