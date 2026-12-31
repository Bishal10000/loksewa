import React from 'react';
import { Link } from 'react-router-dom';
import ExamList from '../components/ExamList';
import { studyNotes } from '../data/studyNotes';
import sitePages from '../../data/site-pages.json';

const publishedNasuNotes = studyNotes.filter(
  (note) => note.examSlugs.includes('nasu') && note.sourceFile
);

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900">
      <section className="hero-bg relative px-4 pb-20 pt-24 sm:pt-32">
        <div className="mx-auto max-w-7xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-red-500" aria-hidden="true" />
            <span className="text-sm text-gray-300">Independent Loksewa study resource</span>
          </div>
          <h1 className="mb-5 text-4xl font-black text-white sm:text-6xl">
            Loksewa syllabus, notes and study guides
          </h1>
          <p className="mx-auto mb-8 max-w-3xl text-lg leading-8 text-gray-300">
            Find topic-based NaSu notes, an organized syllabus outline and practical preparation guidance.
            Confirm current recruitment details with the official Public Service Commission notice.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/syllabus" className="btn-primary">Browse syllabus</Link>
            <Link to="/notes" className="btn-secondary">Explore study notes</Link>
          </div>
        </div>
      </section>

      <ExamList />

      <section id="notes" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <header className="mb-9">
          <h2 className="section-title">Published NaSu study notes</h2>
          <p className="section-subtitle">
            Topic-based reading with interactive knowledge checks where available.
          </p>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {publishedNasuNotes.map((note) => (
            <article key={note.id} className="note-card">
              <span className="note-tag generalknowledge">{note.categoryLabel}</span>
              <h3 className="mt-4 text-lg font-bold text-white">{note.title}</h3>
              <p className="mt-3 text-sm leading-6 text-gray-300">
                Read the topic notes and use the knowledge check to review key ideas.
              </p>
              <Link
                to={`/notes/nasu/${note.slug}`}
                className="mt-5 inline-flex font-semibold text-blue-200 underline underline-offset-4 hover:text-white"
              >
                Read {note.title} notes
              </Link>
            </article>
          ))}
        </div>
        <Link to="/notes/nasu" className="mt-7 inline-flex font-semibold text-blue-200 underline underline-offset-4">
          Browse all published NaSu notes
        </Link>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8" aria-labelledby="home-faq">
        <header className="mb-8">
          <h2 id="home-faq" className="text-2xl font-bold text-white sm:text-3xl">Frequently asked questions</h2>
        </header>
        <div className="space-y-4">
          {sitePages.faqs.map((faq) => (
            <article key={faq.question} className="rounded-xl border border-white/10 bg-slate-900 p-5">
              <h3 className="mb-2 text-lg font-semibold text-white">{faq.question}</h3>
              <p className="leading-7 text-gray-300">{faq.answer}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="mt-10 border-t border-white/10 bg-black/40 py-10">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <Link to="/" className="text-lg font-bold text-white">LokSewa Pathshala</Link>
            <p className="mt-3 text-sm leading-6 text-gray-400">
              An independent study resource. Not affiliated with the Public Service Commission.
            </p>
          </div>
          <nav aria-label="Exam preparation pages">
            <h2 className="font-semibold text-white">Exam preparation</h2>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li><Link to="/exams/kharidar" className="hover:text-white">Kharidar preparation</Link></li>
              <li><Link to="/exams/nasu" className="hover:text-white">Nayab Subba (NaSu) preparation</Link></li>
              <li><Link to="/exams/sakha-adhikrit" className="hover:text-white">Section Officer preparation</Link></li>
            </ul>
          </nav>
          <nav aria-label="Study resources">
            <h2 className="font-semibold text-white">Study resources</h2>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li><Link to="/syllabus" className="hover:text-white">Available syllabi</Link></li>
              <li><Link to="/notes" className="hover:text-white">Study notes</Link></li>
              <li><Link to="/guides" className="hover:text-white">Preparation guides</Link></li>
            </ul>
          </nav>
          <nav aria-label="Site information">
            <h2 className="font-semibold text-white">Site information</h2>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li><Link to="/about" className="hover:text-white">About</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
              <li><Link to="/privacy" className="hover:text-white">Privacy policy</Link></li>
              <li><a href="https://psc.gov.np" className="hover:text-white">Official PSC website</a></li>
            </ul>
          </nav>
        </div>
        <p className="mx-auto mt-8 max-w-7xl border-t border-white/10 px-4 pt-6 text-center text-xs text-gray-500 sm:px-6 lg:px-8">
          Content is provided for independent study. Verify current rules and notices with the Public Service Commission.
        </p>
      </footer>
    </main>
  );
}
