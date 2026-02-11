import { requireAuth } from '@/lib/auth-helpers';
import { db } from '@/db';
import { pocs } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';

export default async function MyPOCPage() {
  const user = await requireAuth();

  // Find customer's POC
  const customerPOC = await db.query.pocs.findFirst({
    where: eq(pocs.customerId, parseInt(user.id)),
  });

  if (!customerPOC) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f0c14] via-[#1a1625] to-[#0f0c14] flex items-center justify-center">
        <div className="max-w-md text-center">
          <div className="bg-[#1a1625] border border-[#362F47] rounded-lg p-8">
            <div className="w-16 h-16 bg-[#7553ff] rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">No POC Found</h1>
            <p className="text-gray-400 mb-6">
              You don't have an active POC yet. Your Sentry team member will create
              one for you soon.
            </p>
            <a
              href="/api/auth/signout"
              className="inline-block px-4 py-2 bg-[#7553ff] hover:bg-[#6043d6] text-white font-semibold rounded transition-colors"
            >
              Sign Out
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Redirect to their POC
  redirect(`/poc-tracker/pocs/${customerPOC.id}`);
}
