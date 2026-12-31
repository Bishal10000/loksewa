import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, FileText } from 'lucide-react';
import { exams } from '../data/exams';
import { studyNotes } from '../data/studyNotes';

export default function NotesPage() {
  const { examSlug } = useParams();
  const selectedExam = exams.find((exam) => exam.slug === examSlug);
  const notes = studyNotes.filter((note) => note.examSlugs.includes(examSlug));
  const examsWithNotes = exams.filter((exam) =>
    studyNotes.some((note) => note.examSlugs.includes(exam.slug))
  );

  if (examSlug && !selectedExam) {
    return (
      <main style={{ backgroundColor: '#0A0E1A', color: '#F9FAFB' }} className="min-h-screen py-12">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h1 className="mb-3 text-3xl font-bold">Exam not found</h1>
          <Link to="/notes" style={{ color: '#DC143C' }} className="inline-flex items-center gap-2">
            <ArrowLeft size={18} />
            Browse available notes
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main style={{ backgroundColor: '#0A0E1A', color: '#F9FAFB' }} className="min-h-screen py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {selectedExam ? (
          <>
            <nav aria-label="Breadcrumb" className="mb-5 flex gap-2 text-sm">
              <Link to="/" style={{ color: '#93C5FD' }}>Home</Link>
              <span aria-hidden="true" style={{ color: '#6B7280' }}>/</span>
              <Link to="/notes" style={{ color: '#93C5FD' }}>Study notes</Link>
              <span aria-hidden="true" style={{ color: '#6B7280' }}>/</span>
              <span aria-current="page" style={{ color: '#D1D5DB' }}>{selectedExam.nameEnglish}</span>
            </nav>
            <Link
              to="/notes"
              style={{ color: '#DC143C' }}
              className="mb-6 inline-flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/10"
            >
              <ArrowLeft size={18} />
              All exams
            </Link>
            <header className="mb-10">
              <h1 className="mb-2 text-3xl font-bold sm:text-4xl">{selectedExam.nameEnglish}</h1>
              <p style={{ color: '#9CA3AF' }} className="text-lg">Study Notes</p>
            </header>

            {notes.length === 0 ? (
              <div
                style={{ backgroundColor: '#0F1624', borderColor: 'rgba(255,255,255,0.08)' }}
                className="rounded-xl border p-10 text-center"
              >
                <FileText size={42} style={{ color: 'rgba(255,255,255,0.25)' }} className="mx-auto mb-4" />
                <p style={{ color: '#9CA3AF' }}>No notes are published for this exam yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {notes.map((note) => (
                  <article
                    key={note.id}
                    style={{ backgroundColor: '#0F1624', borderColor: 'rgba(255,255,255,0.08)' }}
                    className="flex flex-col rounded-xl border p-6"
                  >
                    <div className="mb-4">
                      <span
                        style={{ backgroundColor: 'rgba(220,20,60,0.16)', color: '#DC143C' }}
                        className="rounded-full px-3 py-1 text-xs font-semibold"
                      >
                        {note.categoryLabel}
                      </span>
                    </div>
                    <h2 className="mb-3 text-xl font-bold">{note.title}</h2>
                    <Link
                      to={`/notes/${examSlug}/${note.slug}`}
                      style={{ backgroundColor: 'rgba(59,130,246,0.1)', color: '#60A5FA', borderColor: 'rgba(59,130,246,0.3)' }}
                      className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-3 font-semibold transition hover:bg-blue-500/20"
                    >
                      <BookOpen size={18} />
                      Open note
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <header className="mb-10">
              <h1 className="mb-2 text-3xl font-bold sm:text-4xl">Study Notes</h1>
              <p style={{ color: '#9CA3AF' }} className="text-lg">
                Choose an exam to open its note pages, ready for your content.
              </p>
            </header>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {examsWithNotes.map((exam) => {
                const noteCount = studyNotes.filter((note) => note.examSlugs.includes(exam.slug)).length;

                return (
                  <Link
                    key={exam.slug}
                    to={`/notes/${exam.slug}`}
                    style={{ backgroundColor: '#0F1624', borderColor: 'rgba(255,255,255,0.08)' }}
                    className="rounded-xl border p-6 transition hover:border-blue-500/50"
                  >
                    <h2 className="mb-2 text-lg font-bold">{exam.nameEnglish}</h2>
                    <p style={{ color: '#9CA3AF' }} className="mb-4 text-sm">{exam.nameNepali}</p>
                    <p style={{ color: '#6B7280' }} className="text-xs">
                      {noteCount} {noteCount === 1 ? 'note page' : 'note pages'} ready for content
                    </p>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
