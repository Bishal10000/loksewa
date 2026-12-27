import { studyNotes } from './studyNotes';

export const studySyllabus = {
  nasu: studyNotes
    .filter((note) => note.examSlugs.includes('nasu'))
    .map((note) => ({
      id: note.id,
      title: note.title,
      noteUrl: `/notes/nasu/${note.slug}`,
      paragraphs: [],
    })),
};
