import { useState } from 'react'

function WelcomeScreen({ onStart }) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">
          Conversational Career Interview and Guidance Expert System
        </h1>
        
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Discover your ideal career path through a natural conversation. 
          Share your experiences, interests, and preferences, and let our 
          intelligent system guide you to the perfect career match.
        </p>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-blue-50 p-6 rounded-lg">
            <div className="text-2xl mb-2">💬</div>
            <h3 className="font-semibold text-gray-900 mb-2">Natural Conversation</h3>
            <p className="text-gray-600 text-sm">
              Tell your story in your own words, not rigid questionnaires
            </p>
          </div>
          
          <div className="bg-green-50 p-6 rounded-lg">
            <div className="text-2xl mb-2">🎯</div>
            <h3 className="font-semibold text-gray-900 mb-2">Personalized Guidance</h3>
            <p className="text-gray-600 text-sm">
              Get career recommendations based on your unique profile
            </p>
          </div>
          
          <div className="bg-purple-50 p-6 rounded-lg">
            <div className="text-2xl mb-2">🔍</div>
            <h3 className="font-semibold text-gray-900 mb-2">Smart Analysis</h3>
            <p className="text-gray-600 text-sm">
              AI-powered interpretation of your responses with confidence scoring
            </p>
          </div>
        </div>

        <button
          onClick={onStart}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg text-lg transition-colors"
        >
          Start Your Career Interview
        </button>

        <p className="text-gray-500 text-sm mt-4">
          Takes about 10-15 minutes • No preparation needed
        </p>
      </div>
    </div>
  )
}

export default WelcomeScreen