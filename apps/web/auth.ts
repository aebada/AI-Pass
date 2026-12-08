import NextAuth, { type NextAuthResult } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import type { AuthSession } from '@ai-pass/auth-core';

declare module 'next-auth' {
  interface Session {
    authSession?: AuthSession;
  }

  interface User {
    authSession?: AuthSession;
  }
}

// Where the AI-Pass api-server (Better Auth) runs. Override in apps/web/.env.local
// with API_SERVER_URL=... if your dev:api uses a different port.
const API_SERVER_URL = (process.env.API_SERVER_URL ?? 'http://localhost:4000').replace(/\/$/, '');

// Must be one of the api-server's AUTH_TRUSTED_ORIGINS (default: http://localhost:3000).
const WEB_ORIGIN = process.env.NEXTAUTH_URL ?? 'http://localhost:3000';

interface SignInResponse {
  user?: {
    id: string;
    email: string;
    name?: string | null;
    image?: string | null;
  };
}

const nextAuth: NextAuthResult = NextAuth({
  providers: [
    Credentials({
      name: 'Email and password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = typeof credentials?.email === 'string' ? credentials.email.trim() : '';
        const password = typeof credentials?.password === 'string' ? credentials.password : '';
        if (!email || !password) return null;

        try {
          const response = await fetch(`${API_SERVER_URL}/api/auth/sign-in/email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Origin: WEB_ORIGIN },
            body: JSON.stringify({ email, password }),
            cache: 'no-store',
          });

          if (!response.ok) return null;

          const data = (await response.json()) as SignInResponse;
          if (!data.user?.id) return null;

          return {
            id: data.user.id,
            email: data.user.email,
            name: data.user.name ?? null,
            image: data.user.image ?? null,
          };
        } catch (error) {
          console.error('[auth] Could not reach the api-server at', API_SERVER_URL, error);
          return null;
        }
      },
    }),
  ],
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 60 * 60 * 24 * 7,
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return `${baseUrl}/workspace`;
    },
  },
  trustHost: true,
  secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
});

// Exported one by one (not destructured) so TypeScript can name each type.
export const handlers: NextAuthResult['handlers'] = nextAuth.handlers;
export const auth: NextAuthResult['auth'] = nextAuth.auth;
export const signIn: NextAuthResult['signIn'] = nextAuth.signIn;
export const signOut: NextAuthResult['signOut'] = nextAuth.signOut;