import React from 'react';
import { Link } from 'react-router-dom';
import sitePages from '../../data/site-pages.json';

export default function StaticInfoPage({ pageKey }) {
  const page = sitePages[pageKey];
  const title = page?.title ?? 'Page not found';

  return (
    <main style={{ backgroundColor: '#0A0E1A', color: '#F9FAFB' }} className="min-h-screen py-10 sm:py-12">
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm">
          <Link to="/" style={{ color: '#93C5FD' }}>Home</Link>
          <span aria-hidden="true" style={{ color: '#6B7280' }}> / </span>
          <span aria-current="page" style={{ color: '#D1D5DB' }}>{title}</span>
        </nav>
        <h1 className="mb-6 text-3xl font-bold sm:text-4xl">{title}</h1>
        <div className="space-y-5">
          {(page?.paragraphs ?? []).map((paragraph) => (
            <p key={paragraph} style={{ color: '#D1D5DB' }} className="leading-8">{paragraph}</p>
          ))}
        </div>
      </article>
    </main>
  );
}
