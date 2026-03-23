import NextAuth from 'next-auth';
import { authConfig } from './auth.config';
import { supabase } from '@/lib/supabase';

export const { auth, signIn, signOut, handlers } = NextAuth({
    ...authConfig,
    session: { strategy: 'jwt' },
    providers: [
        {
            id: 'dynamics',
            name: 'Dynamics',
            type: 'oauth',
            authorization: {
                url: process.env.DYNAMICS_IDP_URL
                    ? `${process.env.DYNAMICS_IDP_URL}/api/oauth/authorize`
                    : 'http://localhost:3001/api/oauth/authorize',
                params: { response_type: 'code' },
            },
            token: process.env.DYNAMICS_IDP_URL
                ? `${process.env.DYNAMICS_IDP_URL}/api/oauth/token`
                : 'http://localhost:3001/api/oauth/token',
            userinfo: process.env.DYNAMICS_IDP_URL
                ? `${process.env.DYNAMICS_IDP_URL}/api/oauth/userinfo`
                : 'http://localhost:3001/api/oauth/userinfo',
            clientId: process.env.DYNAMICS_CLIENT_ID,
            clientSecret: process.env.DYNAMICS_CLIENT_SECRET,
            profile(profile) {
                return {
                    id: profile.sub,
                    email: profile.email,
                    name: profile.name,
                    image: profile.picture,
                    username: profile.username,
                };
            },
        },
    ],
    callbacks: {
        async signIn({ user, account, profile }) {
            if (account?.provider === 'dynamics' && profile) {
                const ssoId = (profile as any).sub || user.id;

                // JIT Provisioning: create stream_config if it doesn't exist
                const { data } = await supabase
                    .from('stream_config')
                    .select('id')
                    .eq('sso_id', ssoId)
                    .single();

                if (!data) {
                    await supabase.from('stream_config').insert({
                        sso_id: ssoId,
                        stream_key: '',
                        rtmp_url: '',
                        bitrate: 8000,
                        audio_overlay_enabled: true,
                        audio_volume: 35,
                        playlist: [],
                        is_active: false,
                    });
                }
            }
            return true;
        },
        async jwt({ token, account, profile }) {
            if (account?.provider === 'dynamics' && profile) {
                token.ssoId = (profile as any).sub;
                token.username = (profile as any).username;
            }
            return token;
        },
        async session({ session, token }) {
            if (token) {
                session.user.id = token.ssoId as string;
                (session.user as any).ssoId = token.ssoId as string;
                (session.user as any).username = token.username as string;
            }
            return session;
        },
    },
});
