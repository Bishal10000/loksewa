import { nasuQuizzes } from './nasuQuizzes';
import { nasuQuizUpdates } from './nasuQuizUpdates';
import notesIndex from '../../data/notes-index.json';

export const studyNotes = notesIndex.map((note) => ({
  ...note,
  sections: note.sourceFile
    ? [{ id: `${note.id}-notes`, title: 'Notes' }]
    : [],
  questions: nasuQuizUpdates[note.id] ?? nasuQuizzes[note.id] ?? [],
}));
