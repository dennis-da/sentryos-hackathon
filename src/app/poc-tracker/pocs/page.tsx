import { db } from '@/db';
import { pocs } from '@/db/schema';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth-helpers';

export default async function POCsListPage() {
  const user = await getCurrentUser();

  // Fetch all POCs with basic info
  const allPocs = await db.query.pocs.findMany({
    with: {
      customer: true,
      sentryTeamMember: true,
    },
    orderBy: (pocs, { desc }) => [desc(pocs.created_at)],
  });

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">POC Tracker</h1>
        <p className="text-gray-600">Manage and track all proof-of-concepts</p>
      </div>

      {allPocs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allPocs.map((poc) => (
            <Link
              key={poc.id}
              href={`/poc-tracker/pocs/${poc.id}`}
              className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow"
            >
              <h2 className="text-xl font-semibold mb-2">{poc.name}</h2>
              <div className="space-y-1 text-sm text-gray-600">
                <p>Status: {poc.status}</p>
                <p>Health Score: {poc.health_score || 'N/A'}</p>
                <p>Completion: {poc.completion_percentage || 0}%</p>
                {poc.customer && (
                  <p className="mt-2 text-xs">Customer: {poc.customer.name}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white p-12 rounded-lg shadow text-center">
          <p className="text-gray-500 text-lg">No POCs found</p>
          <p className="text-gray-400 text-sm mt-2">
            Create a new POC to get started
          </p>
        </div>
      )}
    </div>
  );
}