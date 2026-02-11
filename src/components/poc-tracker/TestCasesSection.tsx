'use client';

import { TestCase, User } from '@/db';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface TestCasesSectionProps {
  pocId: number;
  testCases: (TestCase & { completedByUser: User | null })[];
  isSentryTeam: boolean;
}

export function TestCasesSection({
  pocId,
  testCases,
  isSentryTeam,
}: TestCasesSectionProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const router = useRouter();

  const categories = [
    { id: 'setup_configuration', label: 'Setup & Configuration', icon: '⚙️' },
    { id: 'error_monitoring', label: 'Error Monitoring', icon: '🐛' },
    { id: 'performance_tracking', label: 'Performance Tracking', icon: '⚡' },
    { id: 'integrations', label: 'Integrations', icon: '🔗' },
    { id: 'alerting_workflows', label: 'Alerting & Workflows', icon: '🔔' },
    { id: 'other', label: 'Other', icon: '📋' },
  ];

  const handleToggleComplete = async (testCaseId: number, isCompleted: boolean) => {
    try {
      await fetch(`/api/test-cases/${testCaseId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted: !isCompleted }),
      });
      router.refresh();
    } catch (error) {
      alert('Failed to update test case');
    }
  };

  const groupedTestCases = categories.map((category) => ({
    ...category,
    cases: testCases.filter((tc) => tc.category === category.id),
  }));

  const totalCases = testCases.length;
  const completedCases = testCases.filter((tc) => tc.isCompleted).length;
  const completionRate = totalCases > 0 ? Math.round((completedCases / totalCases) * 100) : 0;

  return (
    <div className="bg-[#1a1625] border border-[#362F47] rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">Test Cases</h2>
        <div className="text-sm text-gray-400">
          {completedCases} / {totalCases} completed ({completionRate}%)
        </div>
      </div>

      {testCases.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p className="mb-2">No test cases yet</p>
          <p className="text-sm">
            Add Gong transcripts to automatically generate test cases
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedTestCases.map(
            (category) =>
              category.cases.length > 0 && (
                <div key={category.id}>
                  <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                    <span>{category.icon}</span>
                    {category.label}
                    <span className="text-xs bg-[#0f0c14] px-2 py-0.5 rounded">
                      {category.cases.length}
                    </span>
                  </h3>
                  <div className="space-y-2">
                    {category.cases.map((testCase) => (
                      <div
                        key={testCase.id}
                        className="bg-[#0f0c14] border border-[#362F47] rounded-lg hover:border-[#7553ff]/50 transition-colors"
                      >
                        <div className="p-4">
                          <div className="flex items-start gap-3">
                            {/* Checkbox */}
                            <button
                              onClick={() =>
                                handleToggleComplete(testCase.id, testCase.isCompleted || false)
                              }
                              className="mt-1 flex-shrink-0"
                            >
                              <div
                                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                                  testCase.isCompleted
                                    ? 'bg-green-500 border-green-500'
                                    : 'border-gray-500 hover:border-gray-400'
                                }`}
                              >
                                {testCase.isCompleted && (
                                  <svg
                                    className="w-4 h-4 text-white"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={3}
                                      d="M5 13l4 4L19 7"
                                    />
                                  </svg>
                                )}
                              </div>
                            </button>

                            {/* Content */}
                            <div className="flex-1">
                              <div className="flex items-start justify-between gap-4">
                                <h4
                                  className={`font-semibold ${
                                    testCase.isCompleted
                                      ? 'text-gray-400 line-through'
                                      : 'text-white'
                                  }`}
                                >
                                  {testCase.title}
                                </h4>
                                {testCase.priority === 'must_have' && (
                                  <span className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400 flex-shrink-0">
                                    Must Have
                                  </span>
                                )}
                              </div>

                              {testCase.description && (
                                <p className="text-sm text-gray-400 mt-1">
                                  {testCase.description}
                                </p>
                              )}

                              {/* Expanded Details */}
                              {expandedId === testCase.id && (
                                <div className="mt-3 pt-3 border-t border-[#362F47] space-y-2">
                                  {testCase.instructions && (
                                    <div>
                                      <p className="text-xs font-semibold text-gray-400 mb-1">
                                        Instructions:
                                      </p>
                                      <p className="text-sm text-gray-300">
                                        {testCase.instructions}
                                      </p>
                                    </div>
                                  )}
                                  {testCase.expectedOutcome && (
                                    <div>
                                      <p className="text-xs font-semibold text-gray-400 mb-1">
                                        Expected Outcome:
                                      </p>
                                      <p className="text-sm text-gray-300">
                                        {testCase.expectedOutcome}
                                      </p>
                                    </div>
                                  )}
                                  {testCase.findings && (
                                    <div>
                                      <p className="text-xs font-semibold text-green-400 mb-1">
                                        Findings:
                                      </p>
                                      <p className="text-sm text-gray-300">
                                        {testCase.findings}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Completion Info */}
                              {testCase.isCompleted && testCase.completedAt && (
                                <div className="mt-2 text-xs text-gray-500">
                                  Completed{' '}
                                  {new Date(testCase.completedAt).toLocaleDateString()} by{' '}
                                  {testCase.completedByUser?.name ||
                                    testCase.completedByUser?.email ||
                                    'Unknown'}
                                </div>
                              )}

                              {/* Toggle Details Button */}
                              {(testCase.instructions ||
                                testCase.expectedOutcome ||
                                testCase.findings) && (
                                <button
                                  onClick={() =>
                                    setExpandedId(
                                      expandedId === testCase.id ? null : testCase.id
                                    )
                                  }
                                  className="mt-2 text-xs text-[#7553ff] hover:text-[#6043d6] transition-colors"
                                >
                                  {expandedId === testCase.id
                                    ? '▲ Hide Details'
                                    : '▼ Show Details'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
          )}
        </div>
      )}
    </div>
  );
}
