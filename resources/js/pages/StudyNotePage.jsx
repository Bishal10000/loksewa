import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import StudyArticle from '../components/StudyArticle';
import StudyNoteQuiz from '../components/StudyNoteQuiz';
import { exams } from '../data/exams';
import { studyNotes } from '../data/studyNotes';

const noteContentLoaders = {
  'nasu-topic-1-1': () => import('../data/study-content/topic-1-1.txt?raw').then((module) => module.default),
  'nasu-topic-1-2': () => import('../data/study-content/topic-1-2-study.txt?raw').then((module) => module.default),
  'nasu-topic-1-3': () => import('../data/study-content/topic-1-3-study.txt?raw').then((module) => module.default),
  'nasu-topic-1-4': () => import('../data/study-content/topic-1-4-study.txt?raw').then((module) => module.default),
  'nasu-topic-1-5': () => import('../data/study-content/topic-1-5-study.txt?raw').then((module) => module.default),
  'nasu-topic-1-6': () => import('../data/study-content/topic-1-6-study.txt?raw').then((module) => module.default),
  'nasu-topic-1-7': () => import('../data/study-content/topic-1-7-study.txt?raw').then((module) => module.default),
  'nasu-topic-1-8': () => import('../data/study-content/topic-1-8-study.txt?raw').then((module) => module.default),
  'nasu-topic-1-9': () => import('../data/study-content/topic-1-9.txt?raw').then((module) => module.default),
  'nasu-topic-1-10': () => import('../data/study-content/topic-1-10.txt?raw').then((module) => module.default),
  'nasu-topic-1-11': () => import('../data/study-content/topic-1-11.txt?raw').then((module) => module.default),
};

export default function StudyNotePage() {
  const { examSlug, noteSlug } = useParams();
  const exam = exams.find((item) => item.slug === examSlug);
  const note = studyNotes.find(
    (item) => item.slug === noteSlug && item.examSlugs.includes(examSlug)
  );
  const [contentState, setContentState] = useState({ noteId: null, status: 'idle', text: '' });
  const [retryCount, setRetryCount] = useState(0);
  const loadContent = note ? noteContentLoaders[note.id] : null;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [examSlug, noteSlug]);

  useEffect(() => {
    if (!note || !loadContent) {
      return undefined;
    }

    let isCurrent = true;
    setContentState({ noteId: note.id, status: 'loading', text: '' });
    loadContent()
      .then((text) => {
        if (isCurrent) {
          setContentState({ noteId: note.id, status: 'loaded', text });
        }
      })
      .catch((error) => {
        console.error(`Failed to load note content for ${note.id}`, error);
        if (isCurrent) {
          setContentState({ noteId: note.id, status: 'error', text: '' });
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [loadContent, note?.id, retryCount]);

  if (!exam || !note) {
    return (
      <main style={{ backgroundColor: '#0A0E1A', color: '#F9FAFB' }} className="min-h-screen py-12">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h1 className="mb-3 text-3xl font-bold">Study note not found</h1>
          <Link
            to={exam ? `/notes/${examSlug}` : '/notes'}
            style={{ color: '#DC143C' }}
            className="inline-flex items-center gap-2"
          >
            <ArrowLeft size={18} />
            Back to notes
          </Link>
        </div>
      </main>
    );
  }

  const contentStatus = !loadContent
    ? 'loaded'
    : contentState.noteId === note.id
      ? contentState.status
      : 'loading';
  const sections = contentStatus === 'loaded'
    ? note.sections.map((section) => ({
      ...section,
      contentText: loadContent ? contentState.text : section.contentText,
    }))
    : [];
  const examNotes = studyNotes.filter((item) => item.examSlugs.includes(examSlug));
  const noteIndex = examNotes.findIndex((item) => item.id === note.id);
  const topicNavigation = {
    examSlug,
    previous: noteIndex > 0 ? examNotes[noteIndex - 1] : null,
    next: noteIndex >= 0 && noteIndex < examNotes.length - 1 ? examNotes[noteIndex + 1] : null,
  };

  return (
    <StudyArticle
      title={note.title}
      description="© LokSewa Pathshala. These notes are for personal study; copying, reprinting, or distribution is prohibited. यी नोटहरू व्यक्तिगत अध्ययनका लागि मात्र हुन् — नक्कल, पुनर्मुद्रण वा वितरण निषेध छ।"
      breadcrumbs={[
        { label: 'Syllabus', to: '/syllabus' },
        { label: `${exam.nameEnglish} syllabus`, to: `/syllabus/${examSlug}` },
        { label: `${exam.nameEnglish} study notes`, to: `/notes/${examSlug}` },
        { label: note.title },
      ]}
      sections={sections}
      storageKey={note.id}
      topicNavigation={topicNavigation}
    >
      {contentStatus === 'loading' && (
        <p role="status" style={{ color: '#9CA3AF' }} className="mt-5 text-sm">
          Loading study notes...
        </p>
      )}
      {!note.sourceFile && (
        <p style={{ color: '#D1D5DB' }} className="mt-5 leading-7">
          Study material for this topic is not currently published on this site.
        </p>
      )}
      {contentStatus === 'error' && (
        <div
          role="alert"
          style={{ backgroundColor: 'rgba(248,113,113,0.08)', borderColor: 'rgba(248,113,113,0.25)' }}
          className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4"
        >
          <p style={{ color: '#FECACA' }} className="text-sm">
            We could not load this note. Please try again.
          </p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            style={{ color: '#FECACA' }}
            className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white/5"
          >
            Retry
          </button>
        </div>
      )}
      {contentStatus === 'loaded' && note.questions?.length > 0 && (
        <StudyNoteQuiz key={note.id} questions={note.questions ?? []} />
      )}
    </StudyArticle>
  );
}
