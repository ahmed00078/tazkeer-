import createMiddleware from 'next-intl/middleware';
import { routing } from './routing';

export default createMiddleware(routing);

export const config = {
    // Match all pathnames except for API routes, static files, etc.
    matcher: ['/', '/(fr|en|ar)/:path*']
};
