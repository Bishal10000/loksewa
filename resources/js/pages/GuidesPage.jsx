import React from 'react';
import { Link, useParams } from 'react-router-dom';
import guides from '../../data/guides.json';
import NotFoundPage from './NotFoundPage';

export default function GuidesPage() {
  const { guideSlug } = useParams();
  const guide = guides.find((item) => item.slug === guideSlug);

  if (guideSlug && !guide) {
    return <NotFoundPage />;
  }

  if (guide) {
    return (
      <main style={{ backgroundColor: '#0A0E1A', color: '#F9FAFB' }} className="min-h-screen py-10 sm:py-12">
        <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-8 flex gap-2 text-sm">
            <Link to="/" style={{ color: '#93C5FD' }}>Home</Link>
            <span aria-hidden="true" style={{ color: '#6B7280' }}>/</span>
            <Link to="/guides" style={{ color: '#93C5FD' }}>Study guides</Link>
            <span aria-hidden="true" style={{ color: '#6B7280' }}>/</span>
            <span aria-current="page" style={{ color: '#D1D5DB' }}>{guide.title}</span>
          </nav>
          <header className="mb-8 border-b border-white/10 pb-8">
            <p style={{ color: '#DC143C' }} className="mb-2 text-sm font-semibold uppercase tracking-wide">Preparation guide</p>
            <h1 className="mb-4 text-3xl font-bold sm:text-4xl">{guide.title}</h1>
            <p style={{ color: '#D1D5DB' }} className="leading-8">{guide.description}</p>
          </header>
          <div className="space-y-9">
            {guide.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="mb-4 text-2xl font-bold">{section.heading}</h2>
                <div className="space-y-4">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} style={{ color: '#D1D5DB' }} className="leading-8">{renderGuideLinks(paragraph)}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
          <section aria-labelledby="related-guides" className="mt-10 rounded-xl border border-white/10 bg-slate-900 p-6">
            <h2 id="related-guides" className="mb-4 text-xl font-bold">Related resources</h2>
            <ul className="list-disc space-y-3 pl-5">
              {guide.related.map((item) => (
                <li key={item.url}>
                  <Link to={item.url} className="text-blue-200 underline decoration-blue-400/50 underline-offset-4 hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p style={{ color: '#9CA3AF' }} className="mt-5 text-sm">
              Verify current eligibility, syllabus and recruitment details at the official Public Service Commission website,
              <a href="https://psc.gov.np" className="ml-1 text-blue-200 underline">psc.gov.np</a>.
            </p>
          </section>
        </article>
      </main>
    );
  }

  return (
    <main style={{ backgroundColor: '#0A0E1A', color: '#F9FAFB' }} className="min-h-screen py-10 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm">
          <Link to="/" style={{ color: '#93C5FD' }}>Home</Link>
          <span aria-hidden="true" style={{ color: '#6B7280' }}> / </span>
          <span aria-current="page" style={{ color: '#D1D5DB' }}>Study guides</span>
        </nav>
        <header className="mb-10">
          <h1 className="mb-3 text-3xl font-bold sm:text-4xl">Loksewa study guides</h1>
          <p style={{ color: '#D1D5DB' }} className="max-w-3xl leading-7">
            Practical preparation guidance for reading an official syllabus, organizing study and comparing public-service post notices.
          </p>
        </header>
        <div className="grid gap-5 md:grid-cols-2">
          {guides.map((item) => (
            <article key={item.slug} className="rounded-xl border border-white/10 bg-slate-900 p-6">
              <h2 className="mb-3 text-xl font-bold">{item.title}</h2>
              <p style={{ color: '#D1D5DB' }} className="mb-5 leading-7">{item.description}</p>
              <Link to={`/guides/${item.slug}`} className="font-semibold text-blue-200 underline underline-offset-4">
                Read the {item.title.toLowerCase()} guide
              </Link>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

function renderGuideLinks(text) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);

  return parts.map((part, index) => {
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!match) {
      return part;
    }

    return (
      <Link key={`${match[2]}-${index}`} to={match[2]} className="text-blue-200 underline underline-offset-4">
        {match[1]}
      </Link>
    );
  });
}
