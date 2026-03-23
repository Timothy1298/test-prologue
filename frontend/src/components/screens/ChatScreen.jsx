import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { FadeIn } from '../ui/FadeIn'
import { Loader } from '../ui/Loader'
import { Modal } from '../ui/Modal'
import { TypingIndicator } from '../ui/TypingIndicator'

export function ChatScreen({
  messages,
  currentQuestion,
  isLoading,
  onQuickAction,
  onSendMessage,
}) {
  const [input, setInput] = useState('')
  const [showHelp, setShowHelp] = useState(false)
  const [showExamples, setShowExamples] = useState(false)
  const [charCount, setCharCount] = useState(0)
  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim())
      setInput('')
      setCharCount(0)
      if (textareaRef.current) textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleInputChange = (e) => {
    const text = e.target.value
    setInput(text)
    setCharCount(text.length)

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }

  const handleSkip = () => {
    if (isLoading) return
    setInput('')
    setCharCount(0)
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    onQuickAction('not sure')
  }

  return (
    <FadeIn>
      <div className="card flex flex-col h-[600px]">
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                  msg.type === 'user'
                    ? 'rounded-tr-sm bg-indigo-600 text-white'
                    : msg.kind === 'question' || msg.kind === 'clarification'
                    ? 'rounded-tl-sm border border-slate-100 bg-slate-50 text-slate-900'
                    : 'rounded-tl-sm border border-slate-100 bg-white text-slate-900'
                }`}
              >
                {msg.type !== 'user' && msg.kind === 'question' && (
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 mb-2">
                    Interview question
                  </p>
                )}

                {msg.type !== 'user' && msg.kind === 'clarification' && (
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-600 mb-2">
                    Need one detail
                  </p>
                )}

                <p className="text-sm leading-relaxed">{msg.text}</p>

                {msg.kind === 'clarification' && msg.partialUnderstanding?.length > 0 && (
                  <div className="mt-3 space-y-1">
                    <p className="text-xs font-medium text-slate-700">What I already understood:</p>
                    {msg.partialUnderstanding.map((item) => (
                      <p key={item} className="text-xs text-slate-600">
                        • {item}
                      </p>
                    ))}
                  </div>
                )}

                {msg.type !== 'user' && msg.kind === 'question' && msg.why && (
                  <details className="text-xs text-slate-600 mt-3">
                    <summary className="cursor-pointer font-medium text-slate-700">
                      Why we ask this
                    </summary>
                    <p className="mt-2 pl-2">{msg.why}</p>
                  </details>
                )}

                {msg.type !== 'user' && msg.kind === 'question' && msg.examples?.length > 0 && (
                  <details className="text-xs text-slate-600 mt-3">
                    <summary className="cursor-pointer font-medium text-slate-700">
                      Example answers
                    </summary>
                    {msg.examples.map((example) => (
                      <p key={example} className="mt-2 pl-2">{example}</p>
                    ))}
                  </details>
                )}

                <p className={`text-[11px] mt-1 ${msg.type === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="border border-slate-100 rounded-2xl rounded-tl-sm bg-slate-50 px-4 py-3">
                <TypingIndicator />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-slate-100 p-3 pt-2 sticky bottom-0 bg-white">
          <form onSubmit={handleSubmit} className="space-y-2">
            <div className="flex gap-2">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Type your response here..."
                rows={1}
                disabled={isLoading}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
                style={{ minHeight: '38px', fontSize: '16px' }}
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {isLoading ? <Loader inline /> : <Send size={18} />}
              </button>
            </div>

            {charCount > 100 && (
              <p className="text-xs text-slate-400">{charCount} characters</p>
            )}

            <div className="flex gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setShowHelp(true)}
                className="px-3 py-1 text-xs text-slate-600 rounded-full bg-slate-100 hover:bg-slate-200"
              >
                help
              </button>
              <button
                type="button"
                onClick={() => setShowExamples(true)}
                disabled={!currentQuestion?.examples?.length}
                className="px-3 py-1 text-xs text-slate-600 rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                example
              </button>
              <button
                type="button"
                onClick={handleSkip}
                disabled={isLoading}
                className="px-3 py-1 text-xs text-slate-600 rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                skip
              </button>
            </div>
          </form>

          <Modal
            isOpen={showHelp}
            onClose={() => setShowHelp(false)}
            title="How to answer effectively"
          >
            <div className="space-y-3 text-sm text-slate-700">
              <p>Share genuine experiences, subjects, activities, and preferences.</p>
              <p>Specific examples help the rule engine extract stronger evidence.</p>
              {currentQuestion?.why && (
                <p>
                  <span className="font-medium text-slate-900">Why this question matters:</span>{' '}
                  {currentQuestion.why}
                </p>
              )}
              <p>If you are unsure, say so directly or use skip and the system will keep that area open.</p>
            </div>
          </Modal>

          <Modal
            isOpen={showExamples}
            onClose={() => setShowExamples(false)}
            title="Example answers"
          >
            <div className="space-y-3 text-sm text-slate-700">
              {(currentQuestion?.examples || []).map((example) => (
                <p key={example}>{example}</p>
              ))}
            </div>
          </Modal>
        </div>
      </div>
    </FadeIn>
  )
}
