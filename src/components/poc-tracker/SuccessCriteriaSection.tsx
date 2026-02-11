import { SuccessCriteria } from '@/db';

interface SuccessCriteriaSectionProps {
  pocId: number;
  criteria: SuccessCriteria[];
  isSentryTeam: boolean;
}

export function SuccessCriteriaSection({
  pocId,
  criteria,
  isSentryTeam,
}: SuccessCriteriaSectionProps) {
  const mustHave = criteria.filter((c) => c.priority === 'must_have');
  const niceToHave = criteria.filter((c) => c.priority === 'nice_to_have');

  return (
    <div className="bg-[#1a1625] border border-[#362F47] rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">Success Criteria</h2>
        {isSentryTeam && criteria.length === 0 && (
          <p className="text-sm text-gray-400">
            Add a Gong transcript to auto-generate criteria
          </p>
        )}
      </div>

      {criteria.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p className="mb-2">No success criteria defined yet</p>
          <p className="text-sm">
            Add Gong transcripts to automatically extract success criteria
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Must Have */}
          {mustHave.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">
                Must Have
              </h3>
              <div className="space-y-2">
                {mustHave.map((criterion) => (
                  <CriterionItem key={criterion.id} criterion={criterion} />
                ))}
              </div>
            </div>
          )}

          {/* Nice to Have */}
          {niceToHave.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">
                Nice to Have
              </h3>
              <div className="space-y-2">
                {niceToHave.map((criterion) => (
                  <CriterionItem key={criterion.id} criterion={criterion} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CriterionItem({ criterion }: { criterion: SuccessCriteria }) {
  const statusColor = {
    not_started: 'text-gray-400',
    in_progress: 'text-blue-400',
    met: 'text-green-400',
    not_met: 'text-red-400',
    partially_met: 'text-yellow-400',
  }[criterion.status || 'not_started'];

  const statusIcon = {
    not_started: '○',
    in_progress: '◐',
    met: '✓',
    not_met: '✗',
    partially_met: '◒',
  }[criterion.status || 'not_started'];

  return (
    <div className="flex items-start gap-3 p-3 bg-[#0f0c14] border border-[#362F47] rounded-lg hover:border-[#7553ff]/50 transition-colors">
      <span className={`text-xl ${statusColor} mt-0.5`}>{statusIcon}</span>
      <div className="flex-1">
        <p className="text-white">{criterion.description}</p>
        {criterion.notes && (
          <p className="text-sm text-gray-400 mt-1">{criterion.notes}</p>
        )}
      </div>
      <span
        className={`text-xs px-2 py-1 rounded ${
          criterion.status === 'met'
            ? 'bg-green-500/20 text-green-400'
            : criterion.status === 'in_progress'
            ? 'bg-blue-500/20 text-blue-400'
            : criterion.status === 'not_met'
            ? 'bg-red-500/20 text-red-400'
            : criterion.status === 'partially_met'
            ? 'bg-yellow-500/20 text-yellow-400'
            : 'bg-gray-500/20 text-gray-400'
        }`}
      >
        {criterion.status?.replace('_', ' ') || 'not started'}
      </span>
    </div>
  );
}
