import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth-helpers';

export default async function POCTrackerHomePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/signin?callbackUrl=/poc-tracker');
  }

  // Redirect based on user role
  if (user.role === 'sentry_team') {
    redirect('/poc-tracker/dashboard');
  } else {
    redirect('/poc-tracker/my-poc');
  }
}
