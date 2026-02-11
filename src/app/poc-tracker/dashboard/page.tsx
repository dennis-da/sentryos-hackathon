import { requireSentryTeam } from '@/lib/auth-helpers';
import { db } from '@/db';
import { pocs, users } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';
import Link from 'next/link';
import { POCCard } from '@/components/poc-tracker/POCCard';
import { CreatePOCButton } from '@/components/poc-tracker/CreatePOCButton';

export default async function DashboardPage() {
  const user = await requireSentryTeam();

  // Fetch all POCs with customer info
  const allPOCs = await db
    .select({
      poc: pocs,
      customer: users,
    })
    .from(pocs)
    .leftJoin(users, eq(pocs.customerId, users.id))
    .orderBy(desc(pocs.createdAt));

  const activePOCs = allPOCs.filter((p) => p.poc.status === 'active');
  const atRiskPOCs = activePOCs.filter((p) => (p.poc.healthScore || 0) < 50);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0c14] via-[#1a1625] to-[#0f0c14]">
      {/* Header */}
      <header className="border-b border-[#362F47] bg-[#1a1625]/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">POC Success Tracker</h1>
              <p className="text-gray-400 text-sm mt-1">
                Welcome back, {user.name || user.email}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <CreatePOCButton />
              <Link
                href="/api/auth/signout"
                className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
              >
                Sign Out
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard
            label="Total POCs"
            value={allPOCs.length}
            icon="📊"
            color="bg-blue-500/10 text-blue-400"
          />
          <StatCard
            label="Active"
            value={activePOCs.length}
            icon="🚀"
            color="bg-green-500/10 text-green-400"
          />
          <StatCard
            label="At Risk"
            value={atRiskPOCs.length}
            icon="⚠️"
            color="bg-yellow-500/10 text-yellow-400"
          />
          <StatCard
            label="Avg Health Score"
            value={
              activePOCs.length > 0
                ? Math.round(
                    activePOCs.reduce((sum, p) => sum + (p.poc.healthScore || 0), 0) /
                      activePOCs.length
                  )
                : 0
            }
            icon="💯"
            color="bg-purple-500/10 text-purple-400"
            suffix="%"
          />
        </div>

        {/* POC List */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4">Active POCs</h2>
          {activePOCs.length === 0 ? (
            <div className="bg-[#1a1625] border border-[#362F47] rounded-lg p-12 text-center">
              <p className="text-gray-400 text-lg mb-4">No active POCs yet</p>
              <CreatePOCButton />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activePOCs.map((item) => (
                <POCCard
                  key={item.poc.id}
                  poc={item.poc}
                  customer={item.customer}
                />
              ))}
            </div>
          )}
        </div>

        {/* Completed POCs */}
        {allPOCs.some((p) => p.poc.status === 'completed') && (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-white mb-4">Completed POCs</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {allPOCs
                .filter((p) => p.poc.status === 'completed')
                .map((item) => (
                  <POCCard
                    key={item.poc.id}
                    poc={item.poc}
                    customer={item.customer}
                  />
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
  suffix,
}: {
  label: string;
  value: number;
  icon: string;
  color: string;
  suffix?: string;
}) {
  return (
    <div className="bg-[#1a1625] border border-[#362F47] rounded-lg p-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-400 text-sm">{label}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className={`text-3xl font-bold ${color}`}>
        {value}
        {suffix}
      </div>
    </div>
  );
}
