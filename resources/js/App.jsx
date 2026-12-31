import React, { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import SeoHead from './components/SeoHead';

const HomePage = lazy(() => import('./pages/HomePage'));
const SyllabusPage = lazy(() => import('./pages/SyllabusPage'));
const NotesPage = lazy(() => import('./pages/NotesPage'));
const StudyNotePage = lazy(() => import('./pages/StudyNotePage'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const ExamLandingPage = lazy(() => import('./pages/ExamLandingPage'));
const GuidesPage = lazy(() => import('./pages/GuidesPage'));
const StaticInfoPage = lazy(() => import('./pages/StaticInfoPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function PageLoading() {
  return (
    <main role="status" aria-label="Loading page" className="min-h-screen bg-slate-950 px-4 py-16">
      <div className="mx-auto max-w-5xl animate-pulse space-y-5">
        <div className="h-4 w-32 rounded bg-slate-800" />
        <div className="h-10 w-2/3 rounded bg-slate-800" />
        <div className="h-5 w-full rounded bg-slate-900" />
        <div className="h-5 w-5/6 rounded bg-slate-900" />
      </div>
    </main>
  );
}

export default function App() {
  return (
    <>
      <SeoHead />
      <Header />
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/syllabus" element={<SyllabusPage />} />
          <Route path="/syllabus/:examSlug" element={<SyllabusPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/notes/:examSlug/:noteSlug" element={<StudyNotePage />} />
          <Route path="/notes/:examSlug" element={<NotesPage />} />
          <Route path="/exams/:examSlug" element={<ExamLandingPage />} />
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/guides/:guideSlug" element={<GuidesPage />} />
          <Route path="/about" element={<StaticInfoPage pageKey="about" />} />
          <Route path="/contact" element={<StaticInfoPage pageKey="contact" />} />
          <Route path="/privacy" element={<StaticInfoPage pageKey="privacy" />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}
