import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileText } from 'lucide-react';

export default function ExamCard({ exam }) {
  const getLevelColor = (level) => {
    const colors = {
      assistant: '#DC143C',
      officer: '#1E40AF',
      technical: '#0891B2',
    };
    return colors[level] || '#F9FAFB';
  };

  return (
    <div className="exam-card group relative">
      {/* Colored Top Bar */}
      <div
        className="exam-card-topbar absolute top-0 left-0 h-1"
        style={{ background: getLevelColor(exam.levelCode), width: '100%', borderRadius: '16px 16px 0 0' }}
      ></div>

      {/* Header */}
      <div className="exam-card-header mt-3">
        <div className="flex-1">
          <h3 lang="ne" className="exam-card h3 font-bold">{exam.name}</h3>
          <p lang="en" className="text-sm text-gray-400">{exam.en}</p>
        </div>
      </div>

      <p className="my-4 text-sm leading-6 text-gray-300">
        Browse the available syllabus outline, published study notes and general preparation guidance.
      </p>

      <div className="flex gap-3 mt-4">
        <Link
          to={`/syllabus/${exam.slug}`}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition"
          style={{
            backgroundColor: 'rgba(220,20,60,0.1)',
            color: '#DC143C',
            border: '1px solid rgba(220,20,60,0.3)'
          }}
        >
          <BookOpen size={18} />
          Syllabus
        </Link>
        <Link
          to={`/notes/${exam.slug}`}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition"
          style={{
            backgroundColor: 'rgba(59,130,246,0.1)',
            color: '#3B82F6',
            border: '1px solid rgba(59,130,246,0.3)'
          }}
        >
          <FileText size={18} />
          Notes
        </Link>
      </div>
    </div>
  );
}
