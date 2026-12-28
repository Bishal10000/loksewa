import React, { useCallback, useMemo, useState } from 'react';
import { Check, RefreshCw, RotateCcw, Shuffle, X } from 'lucide-react';

const QUIZ_SIZE = 10;

function shuffle(items) {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

function buildQuiz(questions) {
  const selected = shuffle(questions).slice(0, Math.min(QUIZ_SIZE, questions.length));

  return selected.map((question, questionIndex) => {
    const shuffledOptions = shuffle(
      question.options.map((text, originalIndex) => ({
        text,
        isCorrect: originalIndex === question.answerIndex,
      }))
    );

    return {
      key: `${questionIndex}-${question.prompt}`,
      prompt: question.prompt,
      explanation: question.explanation,
      options: shuffledOptions,
      answerIndex: shuffledOptions.findIndex((option) => option.isCorrect),
    };
  });
}

export default function StudyNoteQuiz({ questions = [] }) {
  const totalBankSize = questions.length;
  const [attempt, setAttempt] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const quizQuestions = useMemo(
    () => buildQuiz(questions),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [questions, attempt]
  );

  const restartQuiz = useCallback(() => {
    setSelectedAnswers({});
    setAttempt((current) => current + 1);
  }, []);

  const answeredCount = Object.keys(selectedAnswers).length;
  const score = quizQuestions.reduce(
    (total, question, index) => total + (selectedAnswers[index] === question.answerIndex ? 1 : 0),
    0
  );
  const isComplete = answeredCount === quizQuestions.length && quizQuestions.length > 0;
  const progressPercent = quizQuestions.length > 0
    ? Math.round((answeredCount / quizQuestions.length) * 100)
    : 0;
  const scorePercent = isComplete ? Math.round((score / quizQuestions.length) * 100) : 0;

  if (totalBankSize === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="knowledge-check-title"
      style={{ backgroundColor: '#101827', borderColor: 'rgba(255,255,255,0.09)' }}
      className="study-quiz mt-10 rounded-2xl border p-5 sm:p-8"
    >
      <header className="study-quiz-header mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p style={{ color: '#93C5FD' }} className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider">
            <Shuffle size={15} />
            Quick knowledge check
          </p>
          <h2 id="knowledge-check-title" className="text-2xl font-bold">Test what you have read</h2>
          <p style={{ color: '#9CA3AF' }} className="mt-2 text-sm">
            {quizQuestions.length} randomized questions from this topic. Choose an answer to see feedback and an explanation.
          </p>
        </div>
        <div className="study-quiz-score" aria-live="polite">
          <span>
            Score: <strong>{score}</strong> / {quizQuestions.length}
          </span>
          <span>
            Answered: {answeredCount} / {quizQuestions.length}
          </span>
        </div>
      </header>

      <div className="study-quiz-progress" aria-hidden="true">
        <span style={{ width: `${progressPercent}%` }} />
      </div>

      {isComplete && (
        <div
          role="status"
          aria-live="polite"
          className={`study-quiz-summary ${scorePercent >= 60 ? 'is-pass' : 'is-retry'}`}
        >
          <div>
            <p className="study-quiz-summary-title">
              {scorePercent >= 80
                ? 'Excellent! You have mastered this topic.'
                : scorePercent >= 60
                  ? 'Good work! Review the missed questions below.'
                  : 'Keep going! Read the notes once more and try a fresh set.'}
            </p>
            <p className="study-quiz-summary-score">
              You scored {score} out of {quizQuestions.length} ({scorePercent}%).
            </p>
          </div>
        </div>
      )}

      <ol className="space-y-5">
        {quizQuestions.map((question, questionIndex) => {
          const selectedAnswer = selectedAnswers[questionIndex];
          const isAnswered = selectedAnswer !== undefined;
          const isCorrect = selectedAnswer === question.answerIndex;

          return (
            <li
              key={question.key}
              style={{ backgroundColor: '#0B1220', borderColor: 'rgba(255,255,255,0.08)' }}
              className="study-quiz-question rounded-xl border p-4 sm:p-6"
            >
              <p style={{ color: '#9CA3AF' }} className="mb-3 text-xs font-semibold uppercase tracking-wider">
                Question {questionIndex + 1} of {quizQuestions.length}
              </p>
              <h3 className="mb-5 text-lg font-semibold leading-7">{question.prompt}</h3>

              <div className="grid gap-3 sm:grid-cols-2">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selectedAnswer === optionIndex;
                  const isCorrectOption = optionIndex === question.answerIndex;
                  const stateClass = isAnswered && isCorrectOption
                    ? 'is-correct'
                    : isSelected
                      ? 'is-wrong'
                      : '';

                  return (
                    <button
                      key={option.text}
                      type="button"
                      disabled={isAnswered}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedAnswers((answers) => ({ ...answers, [questionIndex]: optionIndex }))}
                      className={`study-quiz-option ${stateClass}`}
                    >
                      <span className="study-quiz-option-letter">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span className="study-quiz-option-text">{option.text}</span>
                      {isAnswered && isCorrectOption && (
                        <Check size={18} aria-hidden="true" className="study-quiz-option-icon" />
                      )}
                      {isSelected && !isCorrectOption && (
                        <X size={18} aria-hidden="true" className="study-quiz-option-icon" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`study-quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`}
                >
                  <strong>
                    {isCorrect ? 'Correct.' : `Not quite. The answer is ${question.options[question.answerIndex].text}.`}
                  </strong>{' '}
                  {question.explanation}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="study-quiz-actions">
        {answeredCount > 0 && !isComplete && (
          <button type="button" onClick={restartQuiz} className="study-quiz-button">
            <RotateCcw size={15} />
            Start over
          </button>
        )}
        <button type="button" onClick={restartQuiz} className="study-quiz-button is-primary">
          <RefreshCw size={15} />
          {answeredCount > 0 ? 'New shuffled quiz' : 'Shuffle and start'}
        </button>
      </div>
    </section>
  );
}
