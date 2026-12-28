 
import NextAuth from 'next-auth';
import type { NextAuthConfig } from 'next-auth';
import { cookies } from 'next/headers';
import { PrismaAdapter } from '@auth/prisma-adapter';
import CredentialsProvider from 'next-auth/providers/credentials';

import { authConfig } from '@/auth.config';
import { prisma } from '@/db/prisma';
import { compare } from '@/lib/encrypt';
import { sendLoginWelcome, sendRegisterWelcome } from '@/email';
import { consumeRateLimit } from '@/lib/rate-limit';

export const config = {
  trustHost: true,
  pages: {
    signIn: '/sign-in',
    error: '/sign-in',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60,
  },
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      credentials: {
        email: { type: 'email' },
        password: { type: 'password' },
      },
      async authorize(credentials, request) {
        if (credentials == null) return null;

        const email = String(credentials.email || '').toLowerCase();
        const ip =
          request?.headers?.get('x-forwarded-for')?.split(',')[0]?.trim() ||
          request?.headers?.get('x-real-ip') ||
          'unknown';

        if (!consumeRateLimit(`signin:${ip}:${email}`, 10, 15 * 60 * 1000)) {
          return null;
        }

        // Find user in database
        const user = await prisma.user.findFirst({
          where: {
            email: credentials.email as string,
          },
        });
        // Check if user exists and password is correct
        if (user && user.password) {
          const isMatch = await compare(credentials.password as string, user.password);
          // If password is correct, return user object
          if (isMatch) {
            return {
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role,
            };
          }
        }
        // If user doesn't exist or password is incorrect, return null
        return null;
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async session({ session, user, trigger, token }: any) {
      // Set the user id on the session
      session.user.id = token.sub;
      session.user.role = token.role;
      session.user.name = token.name;

      // If there is an update, set the name on the session
      if (trigger === 'update') {
        session.user.name = user.name;
      }
      return session;
    },
    async jwt({ token, user, trigger, session }: any) {
      if (user) {
        // Assign user properties to the token
        token.id = user.id;
        token.role = user.role;

        if (trigger === 'signIn' || trigger === 'signUp') {
          const cookiesObject = await cookies();
          const sessionCartId = cookiesObject.get('sessionCartId')?.value;

          if (sessionCartId) {
            const sessionCart = await prisma.cart.findFirst({
              where: { sessionCartId },
            });

            // @TODO: Merge guest cart with user cart after login
            if (sessionCart) {
              // Overwrite any existing user cart
              await prisma.cart.deleteMany({
                where: { userId: user.id },
              });

              // Assign the guest cart to the logged-in user
              await prisma.cart.update({
                where: { id: sessionCart.id },
                data: { userId: user.id },
              });
            }
          }

          // Send welcome email after successful sign-in
          if (trigger === 'signIn' && user.email) {
            try {
              await sendLoginWelcome({ email: user.email });
            } catch (error) {
              console.error('Failed to send login welcome email', error);
            }
          }

          // Send welcome email after successful sign-up
          if (trigger === 'signUp' && user.email && user.name) {
            try {
              await sendRegisterWelcome({ email: user.email, name: user.name });
            } catch (error) {
              console.error('Failed to send registration welcome email', error);
            }
          }
        }
      }

      // Handle session updates (e.g., name change)
      if (session?.user.name && trigger === 'update') {
        token.name = session.user.name;
      }

      return token;
    },
  },
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(config);
