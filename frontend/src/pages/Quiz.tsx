import { useState, type ComponentProps, type SubmitEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { submitQuiz } from '@/api/client'
import AttemptHistory from '@/components/quiz/AttemptHistory'
import QuizFeedback from '@/components/quiz/QuizFeedback'
import QuizQuestion from '@/components/quiz/QuizQuestion'
import { ErrorState, LoadingState } from '@/components/RequestState'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth-context-value'
import { useModule } from '@/hooks/use-modules'
import { useQuiz } from '@/hooks/use-quiz'
import {
  answerValuesFromAttempt,
  buildAnswers,
  formatAttemptDate,
  isAnswered,
  unansweredQuestions,
  type AnswerValues,
} from '@/lib/quiz-answers'
import type { AttemptDetail, SubmissionResult } from '@/types/types'

export default function Quiz() {
  const { moduleId, quizId } = useParams()
  return <QuizAttempt key={`${moduleId}/${quizId}`} />
}

function QuizAttempt() {
  const { moduleId, quizId } = useParams()
  const navigate = useNavigate()
  const { state: auth } = useAuth()
  const numericModuleId = Number(moduleId)
  const validModuleId =
    Number.isSafeInteger(numericModuleId) && numericModuleId > 0
  const { quiz, loading, error, retry } = useQuiz(
    numericModuleId,
    validModuleId,
  )
  const { module } = useModule(numericModuleId, validModuleId)
  const [values, setValues] = useState<AnswerValues>({})
  const [attemptedSubmit, setAttemptedSubmit] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [result, setResult] = useState<SubmissionResult | null>(null)
  const [past, setPast] =
    useState<ComponentProps<typeof QuizFeedback>['past']>()

  if (!validModuleId) {
    return <ErrorState error={new Error('Quiz not found.')} />
  }

  if (loading) {
    return <LoadingState message="Loading quiz..." />
  }

  if (error || !quiz) {
    return (
      <ErrorState error={error ?? new Error('Quiz not found.')} retry={retry} />
    )
  }

  if (quiz.id !== Number(quizId)) {
    return <ErrorState error={new Error('Quiz not found.')} />
  }

  const unanswered = unansweredQuestions(quiz.questions, values)
  const lastLessonId = module?.lessons.at(-1)?.id
  const firstLessonId = module?.lessons[0]?.id

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!quiz || submitting || auth.status !== 'authenticated') return
    setAttemptedSubmit(true)
    setSubmitError(null)

    if (unanswered.length > 0) {
      document.getElementById(`question-${unanswered[0].id}`)?.focus()
      return
    }

    setSubmitting(true)
    try {
      setResult(
        await submitQuiz(
          quiz.id,
          { answers: buildAnswers(quiz.questions, values) },
          { csrfToken: auth.user.csrf_token },
        ),
      )
    } catch {
      setSubmitError('Unable to submit your answers. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function restart() {
    setValues({})
    setAttemptedSubmit(false)
    setSubmitError(null)
    setResult(null)
    setPast(undefined)
  }

  function reviewAttempt(attempt: AttemptDetail) {
    setValues(answerValuesFromAttempt(attempt))
    setResult(attempt.result)
    setPast({
      submittedAt: formatAttemptDate(attempt),
      quizChanged: attempt.quiz_changed,
    })
  }

  if (result) {
    return (
      <QuizFeedback
        quiz={quiz}
        values={values}
        result={result}
        past={past}
        onRetry={restart}
        onBack={() =>
          void navigate(
            firstLessonId == null
              ? `/modules/${moduleId}`
              : `/modules/${moduleId}/lessons/${firstLessonId}`,
          )
        }
      />
    )
  }

  const unansweredIds = new Set(unanswered.map((question) => question.id))

  return (
    <section className="max-w-4xl px-12 py-10">
      <h1 className="text-4xl font-semibold text-slate-700">
        Module {moduleId} Quiz
      </h1>
      <h4 className="py-3 text-sm text-gray-500">
        For multiple choice questions, select one. For free response questions,
        type in your answer. You can view feedback upon submission.
      </h4>
      {auth.status === 'authenticated' ? (
        <AttemptHistory quizId={quiz.id} onReview={reviewAttempt} />
      ) : null}
      <form noValidate onSubmit={handleSubmit} className="mt-8 space-y-12">
        <fieldset disabled={submitting} className="space-y-12">
          {quiz.questions.map((question, index) => (
            <QuizQuestion
              key={question.id}
              question={question}
              number={index + 1}
              value={values[question.id] ?? ''}
              invalid={attemptedSubmit && !isAnswered(values[question.id])}
              onChange={(value) =>
                setValues((current) => ({ ...current, [question.id]: value }))
              }
            />
          ))}
        </fieldset>
        {attemptedSubmit && unansweredIds.size > 0 ? (
          <p role="alert" className="text-base text-destructive">
            Answer every question before submitting. Unanswered:{' '}
            {quiz.questions
              .flatMap((question, index) =>
                unansweredIds.has(question.id) ? [index + 1] : [],
              )
              .join(', ')}
            .
          </p>
        ) : null}
        {submitError ? (
          <p role="alert" className="text-base text-destructive">
            {submitError}
          </p>
        ) : null}
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={lastLessonId == null}
            onClick={() =>
              void navigate(`/modules/${moduleId}/lessons/${lastLessonId}`)
            }
          >
            Previous
          </Button>
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit'}
          </Button>
        </div>
      </form>
    </section>
  )
}
