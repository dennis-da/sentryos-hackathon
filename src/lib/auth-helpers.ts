import { getServerSession } from 'next-auth';
import { authOptions } from './auth';
import { redirect } from 'next/navigation';

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  return session?.user;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/auth/signin');
  }
  return user;
}

export async function requireSentryTeam() {
  const user = await requireAuth();
  if (user.role !== 'sentry_team') {
    redirect('/unauthorized');
  }
  return user;
}

export function isSentryTeam(user?: { role: string }) {
  return user?.role === 'sentry_team';
}

export function isCustomer(user?: { role: string }) {
  return user?.role === 'customer';
}
