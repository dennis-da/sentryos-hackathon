import { POC } from '@/db';

interface ProgressOverviewProps {
  poc: POC;
}

export function ProgressOverview({ poc }: ProgressOverviewProps) {
  const healthScore = poc.healthScore || 0;
  const completion = poc.completionPercentage || 0;

  const healthColor =
    healthScore >= 70
      ? 'text-green-400'
      : healthScore >= 50
      ? 'text-yellow-400'
      : 'text-red-400';

  const completionColor =
    completion >= 70
      ? 'bg-green-500'
      : completion >= 50
      ? 'bg-yellow-500'
      : 'bg-red-500';

  return (
    <div className="bg-[#1a1625] border border-[#362F47] rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-6">Progress Overview</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Completion Percentage */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-400">Test Cases Completed</span>
            <span className="text-2xl font-bold text-white">{completion}%</span>
          </div>
          <div className="w-full h-4 bg-[#0f0c14] rounded-full overflow-hidden">
            <div
              className={`h-full ${completionColor} transition-all duration-500`}
              style={{ width: `${completion}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-2 text-sm text-gray-500">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Health Score */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-400">Health Score</span>
            <span className={`text-2xl font-bold ${healthColor}`}>
              {healthScore}/100
            </span>
          </div>
          <div className="flex items-center gap-4">
            {/* Health Score Bar */}
            <div className="flex-1 h-4 bg-[#0f0c14] rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  healthScore >= 70
                    ? 'bg-green-500'
                    : healthScore >= 50
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                } transition-all duration-500`}
                style={{ width: `${healthScore}%` }}
              />
            </div>
            {/* Status Badge */}
            <div
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                healthScore >= 70
                  ? 'bg-green-500/20 text-green-400'
                  : healthScore >= 50
                  ? 'bg-yellow-500/20 text-yellow-400'
                  : 'bg-red-500/20 text-red-400'
              }`}
            >
              {healthScore >= 70
                ? 'On Track'
                : healthScore >= 50
                ? 'Needs Attention'
                : 'At Risk'}
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Based on completion rate, engagement, and timeline
          </p>
        </div>
      </div>
    </div>
  );
}
