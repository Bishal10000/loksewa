import React from 'react';
import { Link, useParams } from 'react-router-dom';
import examPages from '../../data/exam-pages.json';
import NotFoundPage from './NotFoundPage';

export default function ExamLandingPage() {
  const { examSlug } = useParams();
  const exam = examPages.find((item) => item.slug === examSlug);

  if (!exam) {
    return <NotFoundPage />;
  }

  return (
    <main style={{ backgroundColor: '#0A0E1A', color: '#F9FAFB' }} className="min-h-screen py-10 sm:py-12">
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 flex gap-2 text-sm">
          <Link to="/" style={{ color: '#93C5FD' }}>Home</Link>
          <span aria-hidden="true" style={{ color: '#6B7280' }}>/</span>
          <span aria-current="page" style={{ color: '#D1D5DB' }}>{exam.title}</span>
        </nav>
        <header className="mb-8 border-b border-white/10 pb-8">
          <p lang="ne" style={{ color: '#DC143C' }} className="mb-2 text-sm font-semibold">{exam.nameNepali}</p>
          <h1 className="mb-4 text-3xl font-bold sm:text-4xl">{exam.title} Loksewa Preparation</h1>
          <p style={{ color: '#D1D5DB' }} className="leading-8">{exam.description}</p>
        </header>
        <div className="space-y-6">
          {exam.paragraphs.map((paragraph) => (
            <p key={paragraph} style={{ color: '#D1D5DB' }} className="leading-8">{paragraph}</p>
          ))}
        </div>
        <section aria-labelledby="exam-resources" className="mt-10 rounded-xl border border-white/10 bg-slate-900 p-6">
          <h2 id="exam-resources" className="mb-4 text-xl font-bold">Study resources</h2>
          <div className="flex flex-wrap gap-3">
            <Link to={`/syllabus/${exam.slug}`} className="rounded-lg bg-red-700 px-4 py-3 font-semibold text-white hover:bg-red-600">
              View {exam.title} syllabus
            </Link>
            <Link to={`/notes/${exam.slug}`} className="rounded-lg border border-blue-400/40 px-4 py-3 font-semibold text-blue-200 hover:bg-blue-900/30">
              Browse {exam.title} notes
            </Link>
          </div>
        </section>
      </article>
    </main>
  );
}
