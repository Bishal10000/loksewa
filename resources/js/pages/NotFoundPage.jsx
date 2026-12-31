import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main style={{ backgroundColor: '#0A0E1A', color: '#F9FAFB' }} className="min-h-[65vh] py-16">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <p style={{ color: '#DC143C' }} className="mb-3 text-sm font-semibold uppercase tracking-wide">404</p>
        <h1 className="mb-4 text-3xl font-bold">Page not found</h1>
        <p style={{ color: '#D1D5DB' }} className="mb-7 leading-7">
          This page is not available. Browse the published syllabus, notes or study guides instead.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/" className="rounded-lg bg-red-700 px-4 py-3 font-semibold text-white hover:bg-red-600">Go to home</Link>
          <Link to="/syllabus" className="rounded-lg border border-white/20 px-4 py-3 font-semibold text-white hover:bg-white/10">Browse syllabus</Link>
          <Link to="/notes" className="rounded-lg border border-white/20 px-4 py-3 font-semibold text-white hover:bg-white/10">Browse study notes</Link>
        </div>
      </div>
    </main>
  );
}
