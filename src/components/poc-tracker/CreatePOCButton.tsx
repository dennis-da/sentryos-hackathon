'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';

export function CreatePOCButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      customerEmail: formData.get('customerEmail'),
      startDate: formData.get('startDate'),
      endDate: formData.get('endDate'),
    };

    try {
      const res = await fetch('/api/pocs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const poc = await res.json();
        router.push(`/poc-tracker/pocs/${poc.id}`);
        router.refresh();
      } else {
        alert('Failed to create POC');
      }
    } catch (error) {
      alert('Error creating POC');
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate default dates
  const today = new Date().toISOString().split('T')[0];
  const twoWeeksLater = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

  return (
    <>
      <button
        onClick={() => {
          console.log('Button clicked!');
          setIsOpen(true);
        }}
        className="px-4 py-2 bg-[#7553ff] hover:bg-[#6043d6] text-white font-semibold rounded-lg transition-colors"
      >
        + New POC
      </button>

      {isOpen && mounted && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" style={{ zIndex: 9999 }}>
          <div className="bg-[#1a1625] rounded-lg shadow-2xl border border-[#362F47] max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#362F47]">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Create New POC</h2>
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
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* POC Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-semibold text-gray-300 mb-2"
                >
                  POC Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  placeholder="e.g., Acme Corp - Error Monitoring POC"
                  className="w-full px-4 py-2 bg-[#0f0c14] border border-[#362F47] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#7553ff]"
                />
              </div>

              {/* Customer Email */}
              <div>
                <label
                  htmlFor="customerEmail"
                  className="block text-sm font-semibold text-gray-300 mb-2"
                >
                  Customer Email
                </label>
                <input
                  type="email"
                  id="customerEmail"
                  name="customerEmail"
                  required
                  placeholder="customer@company.com"
                  className="w-full px-4 py-2 bg-[#0f0c14] border border-[#362F47] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#7553ff]"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Will create a new customer account if it doesn't exist
                </p>
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="startDate"
                    className="block text-sm font-semibold text-gray-300 mb-2"
                  >
                    Start Date
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    name="startDate"
                    required
                    defaultValue={today}
                    className="w-full px-4 py-2 bg-[#0f0c14] border border-[#362F47] rounded-lg text-white focus:outline-none focus:border-[#7553ff]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="endDate"
                    className="block text-sm font-semibold text-gray-300 mb-2"
                  >
                    End Date
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    name="endDate"
                    required
                    defaultValue={twoWeeksLater}
                    className="w-full px-4 py-2 bg-[#0f0c14] border border-[#362F47] rounded-lg text-white focus:outline-none focus:border-[#7553ff]"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#362F47]">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-2 bg-[#7553ff] hover:bg-[#6043d6] text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Creating...' : 'Create POC'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
