import { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { FadeIn } from '../ui/FadeIn'

export function ClarificationFlow({
  questions,
  isLoading,
  onComplete,
}) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})

  useEffect(() => {
    setCurrentIndex(0)
    setSelectedAnswers({})
  }, [questions])

  const currentQuestion = questions[currentIndex]
  const selectedForQuestion = selectedAnswers[currentQuestion?.id] || []
  const isAnswered = selectedForQuestion.length > 0

  const handleToggle = (option) => {
    setSelectedAnswers((prev) => {
      const existing = prev[currentQuestion.id] || []
      const isSelected = existing.some((item) => item.key === option.key)
      const nextSelection = isSelected
        ? existing.filter((item) => item.key !== option.key)
        : [...existing, option]

      return {
        ...prev,
        [currentQuestion.id]: nextSelection
      }
    })
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      onComplete(selectedAnswers)
    }
  }

  if (!currentQuestion) return null

  return (
    <FadeIn>
      <div className="max-w-2xl mx-auto">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900">
              Clarifying questions
            </h2>
            <div className="step-badge">
              {currentIndex + 1} of {questions.length}
            </div>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2 mb-8">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>

          <h3 className="text-lg font-medium text-slate-900 mb-2">
            {currentQuestion.text}
          </h3>
          <p className="text-sm text-slate-600 mb-6">
            Select all that apply.
          </p>

          <div className="space-y-2 mb-8">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedForQuestion.some((item) => item.key === option.key)

              return (
                <button
                  key={option.key || idx}
                  onClick={() => handleToggle(option)}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-600'
                        : 'border-slate-300'
                    }`}
                  >
                    {isSelected && (
                      <CheckCircle2 size={16} className="text-white" />
                    )}
                  </div>
                  <span className={`font-medium ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>
                    {option.label}
                  </span>
                </button>
              )
            })}
          </div>

          {Object.entries(selectedAnswers).length > 0 && (
            <div className="mb-8">
              <p className="text-xs font-semibold text-slate-600 uppercase mb-2">
                Your answers
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(selectedAnswers).flatMap(([questionId, answers]) =>
                  answers.map((answer) => (
                    <div
                      key={`${questionId}-${answer.key}`}
                      className="px-3 py-1 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full"
                    >
                      {answer.label}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0 || isLoading}
              className="text-slate-600 hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              ← Previous
            </button>

            <span className="text-sm text-slate-500">
              {Object.keys(selectedAnswers).length} of {questions.length} answered
            </span>

            <button
              onClick={handleNext}
              disabled={!isAnswered || isLoading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {currentIndex === questions.length - 1 ? 'Complete' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </FadeIn>
  )
}
