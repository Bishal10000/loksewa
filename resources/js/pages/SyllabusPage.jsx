import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import StudyArticle from '../components/StudyArticle';
import { exams } from '../data/exams';
import { studySyllabus } from '../data/studySyllabus';
import syllabusContent from '../../data/syllabus.json';

export default function SyllabusPage() {
  const { examSlug } = useParams();
  const selectedExam = exams.find((exam) => exam.slug === examSlug);
  const publicExams = exams.filter((exam) => ['kharidar', 'nasu', 'sakha-adhikrit'].includes(exam.slug));

  if (examSlug && !selectedExam) {
    return (
      <main style={{ backgroundColor: '#0A0E1A', color: '#F9FAFB' }} className="min-h-screen py-12">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h1 className="mb-3 text-3xl font-bold">Exam not found</h1>
          <Link to="/syllabus" style={{ color: '#DC143C' }} className="inline-flex items-center gap-2">
            <ArrowLeft size={18} />
            Browse syllabi
          </Link>
        </div>
      </main>
    );
  }

  if (selectedExam) {
    const sections = studySyllabus[examSlug] ?? [];

    if (sections.length === 0) {
      return (
        <main style={{ backgroundColor: '#0A0E1A', color: '#F9FAFB' }} className="min-h-screen py-12">
          <div className="mx-auto max-w-4xl px-4">
            <nav aria-label="Breadcrumb" className="mb-8 text-sm">
              <Link to="/syllabus" style={{ color: '#93C5FD' }}>Syllabus</Link>
              <span aria-current="page" className="text-gray-400"> / {selectedExam.nameEnglish}</span>
            </nav>
            <h1 className="mb-4 text-3xl font-bold">{selectedExam.nameEnglish} Syllabus</h1>
            <p style={{ color: '#D1D5DB' }} className="leading-7">
              An official syllabus outline for this exam is not currently published on this site. Check the current
              Public Service Commission notice for the applicable syllabus and requirements.
            </p>
            <a href="https://psc.gov.np" className="mt-5 inline-flex text-blue-300 underline">
              Public Service Commission website
            </a>
          </div>
        </main>
      );
    }

    return (
      <StudyArticle
        title={`${selectedExam.nameEnglish} Syllabus`}
        breadcrumbs={[
          { label: 'Syllabus', to: '/syllabus' },
          { label: selectedExam.nameEnglish },
        ]}
        sections={sections}
      />
    );
  }

  return (
    <main style={{ backgroundColor: '#0A0E1A', color: '#F9FAFB' }} className="min-h-screen py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-10">
          <h1 className="mb-2 text-3xl font-bold sm:text-4xl">Syllabus</h1>
          <p style={{ color: '#9CA3AF' }} className="text-lg">
            Choose an exam to open its content area.
          </p>
        </header>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {publicExams.map((exam) => (
            <Link
              key={exam.slug}
              to={`/syllabus/${exam.slug}`}
              style={{ backgroundColor: '#0F1624', borderColor: 'rgba(255,255,255,0.08)' }}
              className="rounded-xl border p-6 transition hover:border-red-500/50"
            >
              <div className="mb-4">
                <BookOpen size={22} style={{ color: '#DC143C' }} />
              </div>
              <h2 className="mb-2 text-lg font-bold">{exam.nameEnglish}</h2>
              <p style={{ color: '#9CA3AF' }} className="text-sm">{exam.nameNepali}</p>
            </Link>
          ))}
        </div>
        <p style={{ color: '#9CA3AF' }} className="mt-8 text-sm">
          The NaSu outline lists {syllabusContent.nasu.topics.length} topics. Syllabus availability varies by exam;
          confirm current requirements with the official notice.
        </p>
      </div>
    </main>
  );
}
