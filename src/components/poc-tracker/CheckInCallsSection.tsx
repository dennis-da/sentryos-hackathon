import { CheckInCall } from '@/db';

interface CheckInCallsSectionProps {
  pocId: number;
  calls: CheckInCall[];
  isSentryTeam: boolean;
}

export function CheckInCallsSection({
  pocId,
  calls,
  isSentryTeam,
}: CheckInCallsSectionProps) {
  const upcomingCalls = calls.filter((c) => !c.isCompleted);
  const completedCalls = calls.filter((c) => c.isCompleted);

  return (
    <div className="bg-[#1a1625] border border-[#362F47] rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">Check-in Calls</h2>

      {/* Upcoming Calls */}
      {upcomingCalls.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">
            Upcoming
          </h3>
          <div className="space-y-3">
            {upcomingCalls.map((call) => (
              <CallCard key={call.id} call={call} isSentryTeam={isSentryTeam} />
            ))}
          </div>
        </div>
      )}

      {/* Completed Calls */}
      {completedCalls.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">
            Completed
          </h3>
          <div className="space-y-3">
            {completedCalls.map((call) => (
              <CallCard key={call.id} call={call} isSentryTeam={isSentryTeam} />
            ))}
          </div>
        </div>
      )}

      {calls.length === 0 && (
        <p className="text-center text-gray-400 py-4">No check-in calls scheduled</p>
      )}
    </div>
  );
}

function CallCard({
  call,
  isSentryTeam,
}: {
  call: CheckInCall;
  isSentryTeam: boolean;
}) {
  const isUpcoming = !call.isCompleted;
  const callDate = new Date(call.scheduledDate);
  const isPast = callDate < new Date();
  const isToday =
    callDate.toDateString() === new Date().toDateString();

  return (
    <div
      className={`p-4 rounded-lg border ${
        isUpcoming
          ? isToday
            ? 'bg-yellow-500/10 border-yellow-500/30'
            : 'bg-[#0f0c14] border-[#362F47]'
          : 'bg-[#0f0c14] border-[#362F47] opacity-75'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-semibold text-white">{call.callType}</p>
          <p className="text-sm text-gray-400">
            {callDate.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>
        {isUpcoming ? (
          isToday ? (
            <span className="text-xs px-2 py-1 rounded bg-yellow-500/20 text-yellow-400">
              Today
            </span>
          ) : isPast ? (
            <span className="text-xs px-2 py-1 rounded bg-red-500/20 text-red-400">
              Overdue
            </span>
          ) : (
            <span className="text-xs px-2 py-1 rounded bg-blue-500/20 text-blue-400">
              Scheduled
            </span>
          )
        ) : (
          <span className="text-xs px-2 py-1 rounded bg-green-500/20 text-green-400">
            ✓ Completed
          </span>
        )}
      </div>

      {call.isCompleted && call.notes && (
        <div className="mt-3 pt-3 border-t border-[#362F47]">
          <p className="text-sm text-gray-300">{call.notes}</p>
          {call.sentiment && (
            <div className="flex items-center gap-1 mt-2">
              <span className="text-xs text-gray-500">Sentiment:</span>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={
                      star <= call.sentiment!
                        ? 'text-yellow-400'
                        : 'text-gray-600'
                    }
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {isUpcoming && isToday && (
        <div className="mt-3 pt-3 border-t border-yellow-500/30">
          <p className="text-xs text-yellow-400">
            🔔 Reminder: Check-in call scheduled for today
          </p>
        </div>
      )}
    </div>
  );
}
