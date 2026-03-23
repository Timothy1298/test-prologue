import { useState } from 'react'

function ChatScreen({ messages, currentQuestion, onSendMessage }) {
  const [input, setInput] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim()) {
      onSendMessage(input.trim())
      setInput('')
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl card-shadow h-[620px] flex flex-col border border-slate-100 overflow-hidden">
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-100 bg-white flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Career Interview</h2>
            <p className="text-sm text-slate-500">Next step: expressive narrative + smart interpretation</p>
          </div>
          <div className="px-3 py-1 text-xs font-semibold text-blue-700 step-badge rounded-lg">
            Conversational Mode
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl chat-bubble ${
                  message.type === 'user'
                    ? 'chat-bubble-user bg-gradient-to-br from-blue-600 via-indigo-700 to-sky-600'
                    : 'chat-bubble-bot border border-slate-200 bg-white'
                }`}
              >
                <p className="text-sm leading-relaxed">{message.text}</p>
                <p className="text-[11px] opacity-70 mt-1 text-white/80">
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}

          {/* Current Question */}
          {currentQuestion && (
            <div className="flex justify-start">
              <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-green-100 text-gray-900">
                <p className="text-sm font-medium mb-2">{currentQuestion.text}</p>
                <div className="text-xs text-gray-600">
                  <p className="mb-1"><strong>Why ask this?</strong> {currentQuestion.why}</p>
                  <p><strong>Examples:</strong> {currentQuestion.examples.join(', ')}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-4 border-t">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your response here..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              Send
            </button>
          </form>
          
          <div className="flex gap-2 mt-2">
            <button className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded">
              help
            </button>
            <button className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded">
              examples
            </button>
            <button className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded">
              back
            </button>
            <button className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded">
              summary
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatScreen