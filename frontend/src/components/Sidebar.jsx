function Sidebar({ messages, progress, onRestart }) {
  const getProgressLabel = (progress) => {
    if (progress < 20) return "Getting Started"
    if (progress < 50) return "Gathering Information"
    if (progress < 80) return "Analyzing Responses"
    return "Generating Recommendations"
  }

  return (
    <div className="w-80 bg-white border-l border-gray-200 p-4">
      <div className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-2">Interview Progress</h3>
        <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
          <div 
            className="bg-blue-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-600">{getProgressLabel(progress)}</p>
      </div>

      <div className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">Session Summary</h3>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Questions answered:</span>
            <span className="font-medium">{messages.filter(m => m.type === 'user').length}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Time elapsed:</span>
            <span className="font-medium">~5 min</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Current phase:</span>
            <span className="font-medium">Analysis</span>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">Quick Commands</h3>
        <div className="space-y-2">
          <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
            ❓ Help
          </button>
          <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
            📝 Summary
          </button>
          <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
            🔄 Back
          </button>
          <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
            📊 Profile
          </button>
          <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
            ❌ Exit
          </button>
        </div>
      </div>

      <div className="border-t pt-4">
        <button
          onClick={onRestart}
          className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded transition-colors"
        >
          🔄 Restart Interview
        </button>
      </div>

      <div className="mt-4 text-xs text-gray-500">
        <p>Powered by Prolog Expert System</p>
        <p>Conversational AI Career Guidance</p>
      </div>
    </div>
  )
}

export default Sidebar