'use client';

import Link from 'next/link';
import { Home } from 'lucide-react';

// Global 404 page (when no locale is detected)
export default function GlobalNotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
            <div className="max-w-md w-full text-center space-y-8">
                <div>
                    <h1 className="text-9xl font-extrabold text-emerald-600">404</h1>
                    <h2 className="mt-6 text-3xl font-bold text-gray-900 tracking-tight">
                        Page Not Found / Page Non Trouvée
                    </h2>
                    <p className="mt-2 text-lg text-gray-600">
                        The page you are looking for does not exist.
                        <br />
                        La page que vous recherchez n'existe pas.
                    </p>
                </div>

                <div className="mt-8">
                    <Link href="/">
                        <button className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-emerald-600 text-white hover:bg-emerald-700 h-11 px-8 gap-2 w-full sm:w-auto">
                            <Home className="w-4 h-4" />
                            Return Home / Retour à l'accueil
                        </button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
