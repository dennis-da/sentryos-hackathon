import Link from 'next/link';
import { POC, User } from '@/db';

interface POCCardProps {
  poc: POC;
  customer: User | null;
}

export function POCCard({ poc, customer }: POCCardProps) {
  const daysRemaining = getDaysRemaining(poc.endDate);
  const isAtRisk = (poc.healthScore || 0) < 50 || daysRemaining < 3;
  const isOnTrack = (poc.healthScore || 0) >= 70;

  return (
    <Link href={`/poc-tracker/pocs/${poc.id}`}>
      <div className="bg-[#1a1625] border border-[#362F47] rounded-lg p-6 hover:border-[#7553ff] transition-colors cursor-pointer group">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-white group-hover:text-[#7553ff] transition-colors">
              {poc.name}
            </h3>
            <p className="text-sm text-gray-400 mt-1">
              {customer?.name || customer?.email || 'Unknown Customer'}
            </p>
          </div>
          <StatusBadge
            isAtRisk={isAtRisk}
            isOnTrack={isOnTrack}
            status={poc.status}
          />
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-400">Progress</span>
            <span className="text-white font-semibold">
              {poc.completionPercentage}%
            </span>
          </div>
          <div className="w-full h-2 bg-[#0f0c14] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isOnTrack
                  ? 'bg-green-500'
                  : isAtRisk
                  ? 'bg-red-500'
                  : 'bg-yellow-500'
              }`}
              style={{ width: `${poc.completionPercentage}%` }}
            />
          </div>
        </div>

        {/* Health Score */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-400">Health Score</span>
          <span
            className={`text-lg font-bold ${
              isOnTrack
                ? 'text-green-400'
                : isAtRisk
                ? 'text-red-400'
                : 'text-yellow-400'
            }`}
          >
            {poc.healthScore || 0}/100
          </span>
        </div>

        {/* Timeline */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">
            {daysRemaining > 0 ? (
              <>
                {daysRemaining} day{daysRemaining !== 1 ? 's' : ''} remaining
              </>
            ) : (
              <>Ended {Math.abs(daysRemaining)} days ago</>
            )}
          </span>
          <span className="text-gray-500">
            {formatDate(poc.startDate)} - {formatDate(poc.endDate)}
          </span>
        </div>
      </div>
    </Link>
  );
}

function StatusBadge({
  isAtRisk,
  isOnTrack,
  status,
}: {
  isAtRisk: boolean;
  isOnTrack: boolean;
  status: string;
}) {
  if (status === 'completed') {
    return (
      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-500/20 text-blue-400">
        Completed
      </span>
    );
  }

  if (status === 'archived') {
    return (
      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-500/20 text-gray-400">
        Archived
      </span>
    );
  }

  if (isOnTrack) {
    return (
      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-500/20 text-green-400">
        On Track
      </span>
    );
  }

  if (isAtRisk) {
    return (
      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-500/20 text-red-400">
        At Risk
      </span>
    );
  }

  return (
    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-yellow-500/20 text-yellow-400">
      Active
    </span>
  );
}

function getDaysRemaining(endDate: Date): number {
  const now = new Date();
  const end = new Date(endDate);
  const diff = end.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
