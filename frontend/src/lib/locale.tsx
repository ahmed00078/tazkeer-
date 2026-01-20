'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { locales, localeDirections, defaultLocale, type Locale } from '@/lib/locales';

interface LocaleContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    direction: 'ltr' | 'rtl';
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

export function LocaleProvider({ children }: { children: ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>(defaultLocale);
    const [direction, setDirection] = useState<'ltr' | 'rtl'>('ltr');

    useEffect(() => {
        // Read locale from cookie on mount
        const savedLocale = document.cookie
            .split('; ')
            .find((row) => row.startsWith('NEXT_LOCALE='))
            ?.split('=')[1] as Locale | undefined;

        if (savedLocale && locales.includes(savedLocale)) {
            setLocaleState(savedLocale);
            setDirection(localeDirections[savedLocale]);
            document.documentElement.dir = localeDirections[savedLocale];
            document.documentElement.lang = savedLocale;
        }
    }, []);

    const setLocale = (newLocale: Locale) => {
        // Save to cookie
        document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000`;
        setLocaleState(newLocale);
        setDirection(localeDirections[newLocale]);
        document.documentElement.dir = localeDirections[newLocale];
        document.documentElement.lang = newLocale;
        // Reload to apply new locale
        window.location.reload();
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
