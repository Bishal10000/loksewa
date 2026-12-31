import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronRight, List } from 'lucide-react';
import StudyNoteContent from './StudyNoteContent';

export default function StudyArticle({
  title,
  description,
  breadcrumbs,
  sections,
  storageKey,
  topicNavigation,
  children,
}) {
  return (
    <main style={{ backgroundColor: '#0A0E1A', color: '#F9FAFB' }} className="min-h-screen py-10 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-sm">
          <Link to="/" style={{ color: '#9CA3AF' }} className="hover:text-white">
            Home
          </Link>
          <ChevronRight size={14} style={{ color: '#6B7280' }} />
          {breadcrumbs.map((breadcrumb, index) => (
            <React.Fragment key={`${breadcrumb.label}-${index}`}>
              {index > 0 && <ChevronRight size={14} style={{ color: '#6B7280' }} />}
              {breadcrumb.to ? (
                <Link to={breadcrumb.to} style={{ color: '#9CA3AF' }} className="hover:text-white">
                  {breadcrumb.label}
                </Link>
              ) : (
                <span style={{ color: '#D1D5DB' }}>{breadcrumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>

        <header className="mb-8 border-b pb-8" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <p style={{ color: '#DC143C' }} className="mb-3 text-sm font-semibold uppercase tracking-wider">
            Study material
          </p>
          <h1 className="mb-4 text-3xl font-bold sm:text-4xl">{title}</h1>
          {description && (
            <p style={{ color: '#9CA3AF' }} className="max-w-3xl text-base leading-7 sm:text-lg">
              {description}
            </p>
          )}
        </header>

        {sections.length === 0 ? (
          children ? null : (
          <section
            aria-label="Content area"
            style={{ backgroundColor: '#0F1624', borderColor: 'rgba(255,255,255,0.18)' }}
            className="min-h-80 rounded-xl border border-dashed"
          />
          )
        ) : (
          <>
            {sections.length > 1 && (
              <nav
                aria-label="Article contents"
                style={{ backgroundColor: '#0F1624', borderColor: 'rgba(255,255,255,0.08)' }}
                className="mb-10 rounded-xl border p-5 sm:p-6"
              >
                <h2 className="mb-4 flex items-center gap-2 font-semibold">
                  <List size={18} style={{ color: '#DC143C' }} />
                  In this article
                </h2>
                <ol className="grid gap-3 sm:grid-cols-2">
                  {sections.map((section, index) => (
                    <li key={section.id}>
                      <a href={`#${section.id}`} style={{ color: '#D1D5DB' }} className="text-sm hover:text-white">
                        {/^\d+\.\d+\s/.test(section.title) ? section.title : `${index + 1}. ${section.title}`}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <article className="space-y-8">
              {sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  style={{ scrollMarginTop: '6rem', borderColor: 'rgba(255,255,255,0.1)' }}
                  className="border-b pb-8 last:border-b-0"
                >
                  <h2 className="mb-3 text-2xl font-bold">{section.title}</h2>
                  {section.description && (
                    <p style={{ color: '#9CA3AF' }} className="mb-5 text-sm">
                      {section.description}
                    </p>
                  )}
                  {section.noteUrl && (
                    <Link
                      to={section.noteUrl}
                      style={{ color: '#93C5FD' }}
                      className="mb-5 inline-flex items-center gap-2 text-sm font-semibold hover:text-white"
                    >
                      {section.notePublished === false
                        ? 'Topic page — notes not yet published'
                        : 'Open notes and knowledge check'}
                      <ArrowRight size={16} />
                    </Link>
                  )}
                  {section.paragraphs?.map((paragraph, index) => (
                    <p key={index} style={{ color: '#D1D5DB' }} className="mb-4 text-base leading-8">
                      {paragraph}
                    </p>
                  ))}
                  {section.contentText && (
                    <StudyNoteContent
                      content={section.contentText}
                      noteKey={storageKey ? `${storageKey}-${section.id}` : section.id}
                    />
                  )}
                  {section.subsections?.map((subsection) => (
                    <div key={subsection.title} className="mt-6">
                      <h3 className="mb-3 text-lg font-semibold">{subsection.title}</h3>
                      {subsection.paragraphs?.map((paragraph, index) => (
                        <p key={index} style={{ color: '#D1D5DB' }} className="mb-4 text-base leading-8">
                          {paragraph}
                        </p>
                      ))}
                      {subsection.items?.length > 0 && (
                        <ul style={{ color: '#D1D5DB' }} className="list-disc space-y-2 pl-5 text-sm leading-7">
                          {subsection.items.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                      )}
                    </div>
                  ))}
                  {!section.contentText &&
                    !section.noteUrl &&
                    (section.paragraphs?.length ?? 0) === 0 &&
                    (section.subsections?.length ?? 0) === 0 && (
                    <div
                      aria-label={`Content area for ${section.title}`}
                      style={{ backgroundColor: '#0F1624', borderColor: 'rgba(255,255,255,0.18)' }}
                      className="min-h-32 rounded-xl border border-dashed"
                    />
                  )}
                </section>
              ))}
            </article>
          </>
        )}
        {children}

        {topicNavigation?.examSlug &&
          (topicNavigation.previous || topicNavigation.next) && (
          <nav aria-label="Previous and next topic" className="study-topic-nav">
            {topicNavigation.previous ? (
              <Link
                to={`/notes/${topicNavigation.examSlug}/${topicNavigation.previous.slug}`}
                className="study-topic-nav-link"
              >
                <span>
                  <ArrowLeft size={15} />
                  Previous topic
                </span>
                <strong>{topicNavigation.previous.title}</strong>
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
            {topicNavigation.next ? (
              <Link
                to={`/notes/${topicNavigation.examSlug}/${topicNavigation.next.slug}`}
                className="study-topic-nav-link is-next"
              >
                <span>
                  Next topic
                  <ArrowRight size={15} />
                </span>
                <strong>{topicNavigation.next.title}</strong>
              </Link>
            ) : null}
          </nav>
        )}
      </div>
    </main>
  );
}
