import { ReactNode } from 'react';

export default function POCTrackerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-xl font-bold">POC Tracker</h1>
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}