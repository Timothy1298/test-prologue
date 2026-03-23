function ProgressIndicator({ progress }) {
  const getProgressText = (progress) => {
    if (progress === 0) return "Ready to start"
    if (progress < 20) return "Initial questions"
    if (progress < 50) return "Gathering information"
    if (progress < 80) return "Analysis in progress"
    if (progress < 100) return "Generating recommendations"
    return "Complete"
  }

  return (
    <div className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="text-sm font-medium text-gray-900">
            Career Interview Progress
          </div>
          <div className="text-sm text-gray-600">
            {getProgressText(progress)}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="w-48 bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <span className="text-sm font-medium text-gray-900 min-w-[3rem]">
            {progress}%
          </span>
        </div>
      </div>
    </div>
  )
}

export default ProgressIndicator