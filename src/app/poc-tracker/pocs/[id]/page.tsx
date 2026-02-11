import { db } from '@/db';
import { pocs } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth-helpers';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function POCDetailPage({ params }: PageProps) {
  // ✅ FIXED: Properly await params Promise before accessing its properties
  const { id } = await params;
  
  // Get current user
  const user = await getCurrentUser();
  
  // Parse the POC ID
  const pocId = parseInt(id);
  
  // Validate the ID
  if (isNaN(pocId)) {
    notFound();
  }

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
        orderBy: (testCase, { asc }) => [asc(testCase.order)],
        with: {
          completedByUser: true,
        },
      },
      checkInCalls: {
        orderBy: (call, { asc }) => [asc(call.scheduled_date)],
      },
    },
  });

  if (!poc) {
    notFound();
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{poc.name}</h1>
        <div className="flex gap-4 text-sm text-gray-600">
          <span>Status: {poc.status}</span>
          <span>Health Score: {poc.health_score}</span>
          <span>Completion: {poc.completion_percentage}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer Info */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Customer</h2>
          {poc.customer && (
            <div>
              <p className="font-medium">{poc.customer.name}</p>
              <p className="text-sm text-gray-600">{poc.customer.email}</p>
            </div>
          )}
        </div>

        {/* Team Member Info */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Sentry Team Member</h2>
          {poc.sentryTeamMember && (
            <div>
              <p className="font-medium">{poc.sentryTeamMember.name}</p>
              <p className="text-sm text-gray-600">{poc.sentryTeamMember.email}</p>
            </div>
          )}
        </div>
      </div>

      {/* Success Criteria */}
      <div className="mt-6 bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Success Criteria</h2>
        {poc.successCriteria && poc.successCriteria.length > 0 ? (
          <ul className="space-y-2">
            {poc.successCriteria.map((criteria) => (
              <li key={criteria.id} className="flex items-start gap-2">
                <span className="text-sm font-medium">{criteria.status}</span>
                <span className="text-sm">{criteria.description}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">No success criteria defined</p>
        )}
      </div>

      {/* Test Cases */}
      <div className="mt-6 bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Test Cases</h2>
        {poc.testCases && poc.testCases.length > 0 ? (
          <div className="space-y-4">
            {poc.testCases.map((testCase) => (
              <div key={testCase.id} className="border-l-4 border-blue-500 pl-4">
                <h3 className="font-medium">{testCase.title}</h3>
                <p className="text-sm text-gray-600">{testCase.description}</p>
                <div className="text-xs text-gray-500 mt-1">
                  Status: {testCase.is_completed ? 'Completed' : 'Pending'}
                  {testCase.completedByUser && (
                    <span> by {testCase.completedByUser.name}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No test cases defined</p>
        )}
      </div>

      {/* Check-in Calls */}
      <div className="mt-6 bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Check-in Calls</h2>
        {poc.checkInCalls && poc.checkInCalls.length > 0 ? (
          <div className="space-y-4">
            {poc.checkInCalls.map((call) => (
              <div key={call.id} className="border-b pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{call.call_type}</p>
                    <p className="text-sm text-gray-600">
                      {call.scheduled_date?.toLocaleDateString()}
                    </p>
                  </div>
                  <span className="text-sm">
                    {call.is_completed ? '✓ Completed' : 'Scheduled'}
                  </span>
                </div>
                {call.notes && (
                  <p className="text-sm text-gray-700 mt-2">{call.notes}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No check-in calls scheduled</p>
        )}
      </div>

      {/* Notes */}
      {poc.notes && (
        <div className="mt-6 bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Notes</h2>
          <p className="text-gray-700 whitespace-pre-wrap">{poc.notes}</p>
        </div>
      )}
    </div>
  );
}