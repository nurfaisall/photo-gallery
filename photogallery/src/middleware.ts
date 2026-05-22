import NextAuth from 'next-auth';
import authConfig from '@/auth.config';

// Edge-safe: no DB adapter, no bcrypt, no Credentials.authorize.
// Only JWT cookie verification + `authorized` callback.
export const { auth: middleware } = NextAuth(authConfig);
export default middleware;

export const config = {
  matcher: ['/dashboard/:path*'],
};
