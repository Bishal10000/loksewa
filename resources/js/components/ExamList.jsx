import React, { useState } from 'react';
import ExamCard from './ExamCard';
import { exams } from '../data';

const supportedExamSlugs = new Set(['kharidar', 'nasu', 'sakha-adhikrit']);

export default function ExamList() {
  const [filter, setFilter] = useState('all');

  const supportedExams = exams.filter((exam) => supportedExamSlugs.has(exam.slug));
  const filteredExams = filter === 'all'
    ? supportedExams
    : supportedExams.filter((exam) => exam.levelCode === filter);

  return (
    <section id="exams" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      {/* Title */}
      <div className="mb-12 text-center">
        <h2 className="section-title">Exam preparation pages</h2>
        <p className="section-subtitle">Explore preparation resources for these public-service post names</p>
      </div>

      {/* Filter Chips */}
      <div className="mb-12 flex flex-wrap justify-center gap-3">
        {['all', 'assistant', 'officer'].map((level) => (
          <button
            key={level}
            onClick={() => setFilter(level)}
            className={`filter-chip capitalize ${filter === level ? 'active' : ''}`}
          >
            {level === 'all' ? 'All Positions' : level.charAt(0).toUpperCase() + level.slice(1)}
          </button>
        ))}
      </div>

      {/* Exam Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredExams.map((exam) => (
          <ExamCard key={exam.id} exam={exam} />
        ))}
      </div>
    </section>
  );
}
