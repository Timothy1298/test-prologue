function ReflectionCard({ data, onConfirm }) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Interview Reflection
        </h2>
        
        <p className="text-gray-600 mb-6 text-center">
          Based on our conversation, here's what I understand about you:
        </p>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-semibold text-green-800 mb-3">✓ What I Understood</h3>
            <ul className="space-y-2">
              {data.understood.map((item, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-green-600 mr-2">•</span>
                  <span className="text-sm text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="font-semibold text-yellow-800 mb-3">❓ Areas Needing Clarification</h3>
            <ul className="space-y-2">
              {data.unclear.map((item, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-yellow-600 mr-2">•</span>
                  <span className="text-sm text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg mb-6">
          <p className="text-sm text-blue-800">
            <strong>Current Direction:</strong> You seem to be leaning toward technical and analytical careers. 
            I'm seeing strong indicators for Computing/IT and Engineering fields.
          </p>
        </div>

        <div className="text-center">
          <p className="text-gray-600 mb-4">
            Does this reflection accurately capture what you've shared?
          </p>
          
          <div className="flex gap-4 justify-center">
            <button
              onClick={onConfirm}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
            >
              Yes, that sounds right
            </button>
            <button
              onClick={onConfirm}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
            >
              Mostly correct, continue
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReflectionCard