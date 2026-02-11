'use client';

import { useEffect, useState } from 'react';

interface CountdownTimerProps {
  endDate: Date;
}

export function CountdownTimer({ endDate }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(endDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(endDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [endDate]);

  const isExpired = timeLeft.total <= 0;
  const isUrgent = timeLeft.days < 3 && !isExpired;

  return (
    <div
      className={`border-b ${
        isExpired
          ? 'bg-red-500/10 border-red-500/30'
          : isUrgent
          ? 'bg-yellow-500/10 border-yellow-500/30'
          : 'bg-[#7553ff]/10 border-[#7553ff]/30'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">
              {isExpired ? 'POC Ended' : 'Time Remaining'}
            </p>
            <div className="flex items-baseline gap-4">
              <div className="flex items-baseline gap-1">
                <span
                  className={`text-5xl font-bold ${
                    isExpired
                      ? 'text-red-400'
                      : isUrgent
                      ? 'text-yellow-400'
                      : 'text-white'
                  }`}
                >
                  {Math.abs(timeLeft.days)}
                </span>
                <span className="text-gray-400 text-lg ml-1">days</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span
                  className={`text-3xl font-bold ${
                    isExpired
                      ? 'text-red-400'
                      : isUrgent
                      ? 'text-yellow-400'
                      : 'text-white'
                  }`}
                >
                  {String(timeLeft.hours).padStart(2, '0')}
                </span>
                <span className="text-gray-400">:</span>
                <span
                  className={`text-3xl font-bold ${
                    isExpired
                      ? 'text-red-400'
                      : isUrgent
                      ? 'text-yellow-400'
                      : 'text-white'
                  }`}
                >
                  {String(timeLeft.minutes).padStart(2, '0')}
                </span>
                <span className="text-gray-400">:</span>
                <span
                  className={`text-3xl font-bold ${
                    isExpired
                      ? 'text-red-400'
                      : isUrgent
                      ? 'text-yellow-400'
                      : 'text-white'
                  }`}
                >
                  {String(timeLeft.seconds).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          {isUrgent && !isExpired && (
            <div className="flex items-center gap-2 px-4 py-2 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
              <svg
                className="w-5 h-5 text-yellow-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span className="text-yellow-400 font-semibold">Final Days!</span>
            </div>
          )}

          {isExpired && (
            <div className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-lg">
              <svg
                className="w-5 h-5 text-red-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-red-400 font-semibold">POC Period Ended</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function calculateTimeLeft(endDate: Date) {
  const total = new Date(endDate).getTime() - new Date().getTime();
  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));

  return {
    total,
    days,
    hours,
    minutes,
    seconds,
  };
}
