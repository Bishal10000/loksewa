import syllabusContent from '../../data/syllabus.json';

export const studySyllabus = {
  nasu: syllabusContent.nasu.topics.map((topic) => ({
    id: topic.id,
    title: `${topic.id} ${topic.title}`,
    noteUrl: topic.noteUrl,
    notePublished: topic.notePublished,
    paragraphs: [],
    subsections: topic.subtopics
      ? [{ title: 'Syllabus points', items: topic.subtopics }]
      : [],
  })),
};
