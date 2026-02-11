'use client';

import { Comment, User, TestCase } from '@/db';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface CommentsSectionProps {
  pocId: number;
  comments: (Comment & { user: User; testCase: TestCase | null })[];
  currentUserId: number;
  isSentryTeam: boolean;
}

export function CommentsSection({
  pocId,
  comments,
  currentUserId,
  isSentryTeam,
}: CommentsSectionProps) {
  const [newComment, setNewComment] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmitting(true);
    try {
      await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pocId,
          content: newComment,
          isInternal: isSentryTeam && isInternal,
        }),
      });

      setNewComment('');
      setIsInternal(false);
      router.refresh();
    } catch (error) {
      alert('Failed to post comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#1a1625] border border-[#362F47] rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">Comments</h2>

      {/* Comment Form */}
      <form onSubmit={handleSubmit} className="mb-6">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Share updates, questions, or feedback..."
          rows={3}
          className="w-full px-4 py-2 bg-[#0f0c14] border border-[#362F47] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#7553ff] text-sm"
        />
        <div className="flex items-center justify-between mt-2">
          {isSentryTeam && (
            <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
              <input
                type="checkbox"
                checked={isInternal}
                onChange={(e) => setIsInternal(e.target.checked)}
                className="rounded border-gray-500"
              />
              Internal note (customer won't see this)
            </label>
          )}
          <div className="flex-1" />
          <button
            type="submit"
            disabled={!newComment.trim() || isSubmitting}
            className="px-4 py-2 bg-[#7553ff] hover:bg-[#6043d6] text-white text-sm font-semibold rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Posting...' : 'Post Comment'}
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-center text-gray-400 py-4">No comments yet</p>
        ) : (
          comments.map((comment) => (
            <div
              key={comment.id}
              className={`p-4 rounded-lg ${
                comment.isInternal
                  ? 'bg-purple-500/10 border border-purple-500/30'
                  : 'bg-[#0f0c14] border border-[#362F47]'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#7553ff] flex items-center justify-center text-white text-sm font-semibold">
                    {comment.user.name?.[0] || comment.user.email[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">
                      {comment.user.name || comment.user.email}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(comment.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                {comment.isInternal && (
                  <span className="text-xs px-2 py-0.5 rounded bg-purple-500/20 text-purple-400">
                    Internal
                  </span>
                )}
              </div>

              {/* Content */}
              <p className="text-gray-300 text-sm whitespace-pre-wrap">
                {comment.content}
              </p>

              {/* Test Case Reference */}
              {comment.testCase && (
                <div className="mt-2 pt-2 border-t border-[#362F47]">
                  <p className="text-xs text-gray-500">
                    Re: {comment.testCase.title}
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
