'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { GongTranscript } from '@/db';

interface GongTranscriptsSectionProps {
  pocId: number;
  transcripts: GongTranscript[];
}

export function GongTranscriptsSection({
  pocId,
  transcripts,
}: GongTranscriptsSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsAnalyzing(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      pocId,
      content: formData.get('content'),
      callDate: formData.get('callDate'),
      participants: formData.get('participants'),
      callType: formData.get('callType'),
    };

    try {
      const res = await fetch('/api/gong-transcripts/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setIsOpen(false);
        router.refresh();
      } else {
        alert('Failed to analyze transcript');
      }
    } catch (error) {
      alert('Error analyzing transcript');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="bg-[#1a1625] border border-[#362F47] rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-white">Gong Transcripts</h2>
          <span className="px-2 py-0.5 text-xs rounded bg-purple-500/20 text-purple-400">
            Internal Only
          </span>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="px-3 py-1.5 text-sm bg-[#7553ff] hover:bg-[#6043d6] text-white font-semibold rounded transition-colors"
        >
          + Add Transcript
        </button>
      </div>

      {transcripts.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p className="mb-2">No transcripts yet</p>
          <p className="text-sm">
            Add Gong call transcripts to analyze customer needs with AI
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {transcripts.map((transcript) => (
            <div
              key={transcript.id}
              className="bg-[#0f0c14] border border-[#362F47] rounded-lg p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-white">{transcript.callType}</p>
                  <p className="text-sm text-gray-400">
                    {transcript.participants}
                  </p>
                </div>
                <span className="text-sm text-gray-500">
                  {transcript.callDate
                    ? new Date(transcript.callDate).toLocaleDateString()
                    : 'No date'}
                </span>
              </div>
              <p className="text-sm text-gray-300 line-clamp-3">
                {transcript.content.substring(0, 200)}...
              </p>
              {transcript.metadata && (
                <div className="mt-3 pt-3 border-t border-[#362F47]">
                  <p className="text-xs text-green-400 mb-1">
                    ✓ AI Analysis Complete
                  </p>
                  <p className="text-xs text-gray-500">
                    Extracted insights saved to success criteria
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Transcript Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1625] rounded-lg shadow-2xl border border-[#362F47] max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#362F47]">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">
                  Add Gong Transcript
                </h2>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <p className="text-gray-400 text-sm mt-2">
                Paste a Gong call transcript and AI will extract success criteria,
                pain points, and requirements
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Call Type */}
              <div>
                <label
                  htmlFor="callType"
                  className="block text-sm font-semibold text-gray-300 mb-2"
                >
                  Call Type
                </label>
                <select
                  id="callType"
                  name="callType"
                  required
                  className="w-full px-4 py-2 bg-[#0f0c14] border border-[#362F47] rounded-lg text-white focus:outline-none focus:border-[#7553ff]"
                >
                  <option value="Discovery Call">Discovery Call</option>
                  <option value="Technical Deep Dive">Technical Deep Dive</option>
                  <option value="Stakeholder Meeting">Stakeholder Meeting</option>
                  <option value="Follow-up">Follow-up</option>
                </select>
              </div>

              {/* Call Date */}
              <div>
                <label
                  htmlFor="callDate"
                  className="block text-sm font-semibold text-gray-300 mb-2"
                >
                  Call Date
                </label>
                <input
                  type="date"
                  id="callDate"
                  name="callDate"
                  className="w-full px-4 py-2 bg-[#0f0c14] border border-[#362F47] rounded-lg text-white focus:outline-none focus:border-[#7553ff]"
                />
              </div>

              {/* Participants */}
              <div>
                <label
                  htmlFor="participants"
                  className="block text-sm font-semibold text-gray-300 mb-2"
                >
                  Participants
                </label>
                <input
                  type="text"
                  id="participants"
                  name="participants"
                  placeholder="e.g., John Doe (Customer), Jane Smith (Sentry)"
                  className="w-full px-4 py-2 bg-[#0f0c14] border border-[#362F47] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#7553ff]"
                />
              </div>

              {/* Transcript Content */}
              <div>
                <label
                  htmlFor="content"
                  className="block text-sm font-semibold text-gray-300 mb-2"
                >
                  Transcript
                </label>
                <textarea
                  id="content"
                  name="content"
                  required
                  rows={12}
                  placeholder="Paste the Gong call transcript here..."
                  className="w-full px-4 py-2 bg-[#0f0c14] border border-[#362F47] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#7553ff] font-mono text-sm"
                />
                <p className="text-sm text-gray-500 mt-2">
                  AI will analyze this transcript to extract success criteria and
                  requirements
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#362F47]">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isAnalyzing}
                  className="px-4 py-2 text-gray-300 hover:text-white transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="px-6 py-2 bg-[#7553ff] hover:bg-[#6043d6] text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Analyzing with AI...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                      Analyze with Claude
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
