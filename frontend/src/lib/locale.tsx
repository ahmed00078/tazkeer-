'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { locales, localeDirections, defaultLocale, type Locale } from '@/lib/locales';

interface LocaleContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    direction: 'ltr' | 'rtl';
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

interface LocaleProviderProps {
    children: ReactNode;
    initialLocale?: string;
}

export function LocaleProvider({ children, initialLocale }: LocaleProviderProps) {
    const router = useRouter();
    const pathname = usePathname();
    const [locale, setLocaleState] = useState<Locale>((initialLocale as Locale) || defaultLocale);
    const [direction, setDirection] = useState<'ltr' | 'rtl'>(localeDirections[(initialLocale as Locale) || defaultLocale]);

    useEffect(() => {
        // Extract locale from pathname
        const pathLocale = pathname.split('/')[1] as Locale;
        if (locales.includes(pathLocale)) {
            setLocaleState(pathLocale);
            setDirection(localeDirections[pathLocale]);
            document.documentElement.dir = localeDirections[pathLocale];
            document.documentElement.lang = pathLocale;
        }
    }, [pathname]);

    const setLocale = (newLocale: Locale) => {
        // Get current path without locale prefix
        const pathParts = pathname.split('/');
        pathParts[1] = newLocale;
        const newPath = pathParts.join('/');

        setLocaleState(newLocale);
        setDirection(localeDirections[newLocale]);
        document.documentElement.dir = localeDirections[newLocale];
        document.documentElement.lang = newLocale;

        // Navigate to new locale path
        router.push(newPath);
    };

    return (
        <LocaleContext.Provider value={{ locale, setLocale, direction }}>
            {children}
        </LocaleContext.Provider>
    );
}

export function useLocale() {
    const context = useContext(LocaleContext);
    if (context === undefined) {
        throw new Error('useLocale must be used within a LocaleProvider');
    }
    return context;
}
