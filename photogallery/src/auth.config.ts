import type { NextAuthConfig } from 'next-auth';
import Google from 'next-auth/providers/google';

// Edge-safe config. Providers yang butuh DB / bcrypt / Node-only modules
// (Credentials authorize, PrismaAdapter, events) ditambahkan di `src/lib/auth.ts`.
const googleEnabled = !!(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

export default {
  pages: { signIn: '/login' },
  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 },
  providers: googleEnabled
    ? [
        Google({
          clientId: process.env.AUTH_GOOGLE_ID,
          clientSecret: process.env.AUTH_GOOGLE_SECRET,
          allowDangerousEmailAccountLinking: true,
        }),
      ]
    : [],
  callbacks: {
    authorized({ auth, request }) {
      const isAuth = !!auth?.user;
      const path = request.nextUrl.pathname;
      if (path.startsWith('/dashboard')) return isAuth;
      return true;
    },
  },
} satisfies NextAuthConfig;
