import { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { DrizzleAdapter } from '@auth/drizzle-adapter';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

const isDev = process.env.NODE_ENV === 'development';

export const authOptions: NextAuthOptions = {
  adapter: DrizzleAdapter(db) as any,
  providers: [
    // Dev bypass - only in development
    ...(isDev
      ? [
          CredentialsProvider({
            name: 'Dev Login',
            credentials: {
              email: { label: 'Email', type: 'email', placeholder: 'Enter any email' },
              role: { label: 'Role', type: 'text' },
            },
            async authorize(credentials) {
              if (!credentials?.email) return null;

              // Find or create user
              let user = await db.query.users.findFirst({
                where: eq(users.email, credentials.email),
              });

              if (!user) {
                const [newUser] = await db
                  .insert(users)
                  .values({
                    email: credentials.email,
                    name: credentials.email.split('@')[0],
                    role: credentials.role === 'sentry_team' ? 'sentry_team' : 'customer',
                  })
                  .returning();
                user = newUser;
              }

              return {
                id: user.id.toString(),
                email: user.email,
                name: user.name,
                role: user.role,
              };
            },
          }),
        ]
      : []),
    // Google OAuth
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async session({ session, user, token }) {
      if (session.user) {
        // For credentials provider, use token data
        if (token?.sub) {
          session.user.id = token.sub;
          session.user.role = (token.role as 'sentry_team' | 'customer') || 'customer';
        } else if (user) {
          // For OAuth providers, fetch from database
          const dbUser = await db.query.users.findFirst({
            where: eq(users.id, parseInt(user.id)),
          });
          session.user.id = user.id;
          session.user.role = dbUser?.role || 'customer';
        }
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      return token;
    },
    async signIn({ user, account, profile }) {
      // Auto-assign role on first sign-in if not set
      if (user.email && !user.id) {
        // Check if this is a Sentry team email (customize this logic)
        const isSentryTeam = user.email.endsWith('@sentry.io');

        // The adapter will create the user, but we'll update the role after
        return true;
      }
      return true;
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: isDev ? 'jwt' : 'database',
  },
};
