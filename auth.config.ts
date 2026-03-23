import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
    pages: {
        signIn: '/login',
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            const isProtected = nextUrl.pathname === '/' ||
                nextUrl.pathname.startsWith('/settings') ||
                nextUrl.pathname.startsWith('/media');

            if (isProtected && !isLoggedIn) {
                return false; // Redirect to login
            }

            return true;
        },
    },
    providers: [], // Configured in auth.ts
} satisfies NextAuthConfig;
