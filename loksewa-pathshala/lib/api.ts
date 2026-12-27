import { type NoteItem } from '@/data/notes';

export type BackendStudyNote = {
  id: number;
  title: string;
  description: string;
  category: string;
  difficulty: number | string;
  file_url: string | null;
  exam_ids: string | null;
  slug: string;
  applicable_exams: string[];
  updated_at: string;
};

const defaultBackendUrl = 'http://loksewa.test';
const backendUrl = process.env.NEXT_PUBLIC_LOKSEWA_BACKEND_URL ?? defaultBackendUrl;

function mapBackendNoteToNoteItem(note: BackendStudyNote): NoteItem {
  const applicableExams = Array.isArray(note.applicable_exams)
    ? note.applicable_exams
    : typeof note.exam_ids === 'string'
    ? note.exam_ids === 'all'
      ? ['all']
      : note.exam_ids.split(',').map((value) => value.trim()).filter(Boolean)
    : [];

  const difficultyMap: Record<string | number, NoteItem['difficulty']> = {
    easy: 'easy',
    medium: 'medium',
    hard: 'advanced',
    1: 'easy',
    2: 'medium',
    3: 'advanced',
    4: 'advanced',
    5: 'advanced',
  };

  return {
    slug: note.slug ?? note.id.toString(),
    titleNepali: note.title,
    titleEnglish: note.title,
    category: note.category as NoteItem['category'],
    summary: note.description ?? '',
    applicableExams,
    updatedAt: note.updated_at ?? '',
    readingTime: note.file_url ? 'PDF note' : 'Uploaded note',
    difficulty: difficultyMap[note.difficulty] ?? 'easy',
    downloadHref: note.file_url ?? '#',
  };
}

export async function fetchNotes(): Promise<NoteItem[]> {
  const url = `${backendUrl.replace(/\/$/, '')}/api/notes`;
  const response = await fetch(url, {
    cache: 'no-store',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Notes API request failed with status ${response.status}`);
  }

  const data = (await response.json()) as BackendStudyNote[];

  if (!Array.isArray(data)) {
    throw new Error('Unexpected notes API response format');
  }

  return data.map(mapBackendNoteToNoteItem);
}
