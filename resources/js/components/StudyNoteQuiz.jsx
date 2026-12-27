import React, { useState } from 'react';

export default function StudyNoteQuiz({ questions }) {
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const answeredCount = Object.keys(selectedAnswers).length;
  const score = questions.reduce(
    (total, question, index) => total + (selectedAnswers[index] === question.answerIndex ? 1 : 0),
    0
  );

  if (questions.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="knowledge-check-title"
      style={{ backgroundColor: '#101827', borderColor: 'rgba(255,255,255,0.09)' }}
      className="mt-10 rounded-2xl border p-5 sm:p-8"
    >
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p style={{ color: '#93C5FD' }} className="mb-2 text-sm font-semibold uppercase tracking-wider">
            Quick knowledge check
          </p>
          <h2 id="knowledge-check-title" className="text-2xl font-bold">Test what you have read</h2>
          <p style={{ color: '#9CA3AF' }} className="mt-2 text-sm">
            Choose an answer to see feedback and a short explanation.
          </p>
        </div>
        <div
          aria-live="polite"
          style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: '#D1D5DB' }}
          className="rounded-lg px-4 py-2 text-sm font-medium"
        >
          Score: {score} / {questions.length}
          <span style={{ color: '#9CA3AF' }} className="ml-2">
            Answered: {answeredCount} / {questions.length}
          </span>
        </div>
      </header>

      <ol className="space-y-5">
        {questions.map((question, questionIndex) => {
          const selectedAnswer = selectedAnswers[questionIndex];
          const isAnswered = selectedAnswer !== undefined;
          const isCorrect = selectedAnswer === question.answerIndex;

          return (
            <li
              key={`${questionIndex}-${question.prompt}`}
              style={{ backgroundColor: '#0B1220', borderColor: 'rgba(255,255,255,0.08)' }}
              className="rounded-xl border p-4 sm:p-6"
            >
              <p style={{ color: '#9CA3AF' }} className="mb-3 text-xs font-semibold uppercase tracking-wider">
                Question {questionIndex + 1} of {questions.length}
              </p>
              <h3 className="mb-5 text-lg font-semibold leading-7">{question.prompt}</h3>

              <div className="grid gap-3 sm:grid-cols-2">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selectedAnswer === optionIndex;
                  const isCorrectOption = optionIndex === question.answerIndex;
                  const optionStyle = isAnswered && isCorrectOption
                    ? { backgroundColor: 'rgba(16,185,129,0.12)', borderColor: 'rgba(16,185,129,0.5)', color: '#A7F3D0' }
                    : isSelected
                      ? { backgroundColor: 'rgba(248,113,113,0.12)', borderColor: 'rgba(248,113,113,0.5)', color: '#FECACA' }
                      : { backgroundColor: 'rgba(255,255,255,0.035)', borderColor: 'rgba(255,255,255,0.1)', color: '#D1D5DB' };

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={isAnswered}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedAnswers((answers) => ({ ...answers, [questionIndex]: optionIndex }))}
                      style={optionStyle}
                      className="flex min-h-12 items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition hover:border-blue-400/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:cursor-default"
                    >
                      <span
                        style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                      >
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  role="status"
                  aria-live="polite"
                  style={{
                    backgroundColor: isCorrect ? 'rgba(16,185,129,0.09)' : 'rgba(248,113,113,0.09)',
                    borderColor: isCorrect ? 'rgba(16,185,129,0.25)' : 'rgba(248,113,113,0.25)',
                    color: isCorrect ? '#A7F3D0' : '#FECACA',
                  }}
                  className="mt-5 rounded-lg border px-4 py-3 text-sm leading-6"
                >
                  <strong>{isCorrect ? 'Correct.' : `Not quite. The answer is ${question.options[question.answerIndex]}.`}</strong>{' '}
                  {question.explanation}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {answeredCount > 0 && (
        <button
          type="button"
          onClick={() => setSelectedAnswers({})}
          style={{ color: '#93C5FD' }}
          className="mt-5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
        >
          Try again
        </button>
      )}
    </section>
  );
}
