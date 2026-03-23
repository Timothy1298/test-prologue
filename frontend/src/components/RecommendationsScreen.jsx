function RecommendationsScreen({ recommendations, onRestart }) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          Your Career Recommendations
        </h2>
        
        <p className="text-gray-600 mb-8 text-center">
          Based on our conversation and analysis, here are your top career matches:
        </p>

        <div className="space-y-6 mb-8">
          {/* Primary Recommendation */}
          <div className="border-2 border-green-200 bg-green-50 p-6 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-green-800">🏆 Primary Recommendation</h3>
                <p className="text-green-600 font-medium">{recommendations.primary.confidence}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-800">{recommendations.primary.score}%</div>
                <div className="text-sm text-green-600">Match Score</div>
              </div>
            </div>
            
            <h4 className="text-lg font-semibold text-gray-900 mb-2">
              {recommendations.primary.specialization}
            </h4>
            <p className="text-gray-600 mb-4">
              <strong>Family:</strong> {recommendations.primary.family}
            </p>
            
            <div className="bg-white p-4 rounded">
              <h5 className="font-medium text-gray-900 mb-2">Why this fits you:</h5>
              <ul className="space-y-1">
                {recommendations.primary.reasoning.map((reason, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-green-600 mr-2">✓</span>
                    <span className="text-sm text-gray-700">{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Secondary Recommendation */}
          <div className="border border-blue-200 bg-blue-50 p-6 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-blue-800">🥈 Alternative Option</h3>
                <p className="text-blue-600 font-medium">{recommendations.secondary.confidence}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-800">{recommendations.secondary.score}%</div>
                <div className="text-sm text-blue-600">Match Score</div>
              </div>
            </div>
            
            <h4 className="text-lg font-semibold text-gray-900 mb-2">
              {recommendations.secondary.specialization}
            </h4>
            <p className="text-gray-600 mb-4">
              <strong>Family:</strong> {recommendations.secondary.family}
            </p>
            
            <div className="bg-white p-4 rounded">
              <h5 className="font-medium text-gray-900 mb-2">Why this could work:</h5>
              <ul className="space-y-1">
                {recommendations.secondary.reasoning.map((reason, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    <span className="text-sm text-gray-700">{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-6 rounded-lg mb-6">
          <h4 className="font-semibold text-gray-900 mb-3">Next Steps</h4>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• Research these career paths in more detail</li>
            <li>• Consider relevant education or certification programs</li>
            <li>• Look for internships or entry-level positions in these areas</li>
            <li>• Network with professionals in these fields</li>
          </ul>
        </div>

        <div className="text-center">
          <button
            onClick={onRestart}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
          >
            Take Interview Again
          </button>
          <p className="text-gray-500 text-sm mt-2">
            Want to explore different answers or get updated recommendations?
          </p>
        </div>
      </div>
    </div>
  )
}

export default RecommendationsScreen