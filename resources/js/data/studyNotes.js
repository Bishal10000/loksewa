import { nasuQuizzes } from './nasuQuizzes';
import notesIndex from '../../data/notes-index.json';

export const studyNotes = notesIndex.map((note) => ({
  ...note,
  sections: note.sourceFile
    ? [{ id: `${note.id}-notes`, title: 'Notes' }]
    : [],
  questions: nasuQuizzes[note.id] ?? [],
}));
