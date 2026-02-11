import { requireAuth } from '@/lib/auth-helpers';
import { db } from '@/db';
import { pocs, users, testCases, successCriteria, comments, gongTranscripts, checkInCalls } from '@/db/schema';
import { eq, and, isNull } from 'drizzle-orm';
import { notFound, redirect } from 'next/navigation';
import { CountdownTimer } from '@/components/poc-tracker/CountdownTimer';
import { ProgressOverview } from '@/components/poc-tracker/ProgressOverview';
import { SuccessCriteriaSection } from '@/components/poc-tracker/SuccessCriteriaSection';
import { TestCasesSection } from '@/components/poc-tracker/TestCasesSection';
import { CommentsSection } from '@/components/poc-tracker/CommentsSection';
import { GongTranscriptsSection } from '@/components/poc-tracker/GongTranscriptsSection';
import { CheckInCallsSection } from '@/components/poc-tracker/CheckInCallsSection';
import Link from 'next/link';

export default async function POCDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  const resolvedParams = await params;
  const pocId = parseInt(resolvedParams.id);

  // Fetch POC with all related data
  const poc = await db.query.pocs.findFirst({
    where: eq(pocs.id, pocId),
    with: {
      customer: true,
      sentryTeamMember: true,
      successCriteria: {
        orderBy: (criteria, { asc }) => [asc(criteria.order)],
      },
      testCases: {
        orderBy: (cases, { asc }) => [asc(cases.order)],
        with: {
          completedByUser: true,
        },
      },
      checkInCalls: {
        orderBy: (calls, { asc }) => [asc(calls.scheduledDate)],
      },
    },
  });

  if (!poc) {
    notFound();
  }

  // Authorization check - customers can only see their own POCs
  if (user.role === 'customer' && poc.customer.id !== parseInt(user.id)) {
    redirect('/unauthorized');
  }

  const isSentryTeam = user.role === 'sentry_team';

  // Fetch comments (filter internal comments for customers)
  const allComments = await db.query.comments.findMany({
    where: isSentryTeam
      ? eq(comments.pocId, pocId)
      : and(eq(comments.pocId, pocId), eq(comments.isInternal, false)),
    with: {
      user: true,
      testCase: true,
    },
    orderBy: (comments, { desc }) => [desc(comments.createdAt)],
  });

  // Fetch Gong transcripts (Sentry team only)
  const transcripts = isSentryTeam
    ? await db.query.gongTranscripts.findMany({
        where: eq(gongTranscripts.pocId, pocId),
        orderBy: (transcripts, { desc }) => [desc(transcripts.createdAt)],
      })
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0c14] via-[#1a1625] to-[#0f0c14]">
      {/* Header */}
      <header className="border-b border-[#362F47] bg-[#1a1625]/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href={isSentryTeam ? '/poc-tracker/dashboard' : '/poc-tracker/my-poc'}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ← Back
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white">{poc.name}</h1>
                <p className="text-gray-400 text-sm mt-1">
                  {poc.customer.name || poc.customer.email}
                  {isSentryTeam && (
                    <span className="ml-2 px-2 py-0.5 text-xs rounded bg-purple-500/20 text-purple-400">
                      Internal View
                    </span>
                  )}
                </p>
              </div>
            </div>
            <Link
              href="/api/auth/signout"
              className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
            >
              Sign Out
            </Link>
          </div>
        </div>
      </header>

      {/* Countdown Timer - Always Visible */}
      <CountdownTimer endDate={poc.endDate} />

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Progress Overview */}
        <ProgressOverview poc={poc} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          {/* Main Content - 2 columns */}
          <div className="lg:col-span-2 space-y-8">
            {/* Success Criteria */}
            <SuccessCriteriaSection
              pocId={pocId}
              criteria={poc.successCriteria}
              isSentryTeam={isSentryTeam}
            />

            {/* Test Cases */}
            <TestCasesSection
              pocId={pocId}
              testCases={poc.testCases}
              isSentryTeam={isSentryTeam}
            />

            {/* Gong Transcripts - Sentry Team Only */}
            {isSentryTeam && (
              <GongTranscriptsSection
                pocId={pocId}
                transcripts={transcripts}
              />
            )}
          </div>

          {/* Sidebar - 1 column */}
          <div className="space-y-8">
            {/* Check-in Calls */}
            <CheckInCallsSection
              pocId={pocId}
              calls={poc.checkInCalls}
              isSentryTeam={isSentryTeam}
            />

            {/* Comments */}
            <CommentsSection
              pocId={pocId}
              comments={allComments}
              currentUserId={parseInt(user.id)}
              isSentryTeam={isSentryTeam}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
