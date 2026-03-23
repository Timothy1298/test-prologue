const API_BASE = import.meta.env.VITE_API_BASE || '/api'

async function apiCall(endpoint, method = 'GET', body = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  }

  if (body) {
    options.body = JSON.stringify(body)
  }

  const response = await fetch(`${API_BASE}${endpoint}`, options)
  if (!response.ok) {
    let message = `HTTP ${response.status}`
    const contentType = response.headers.get('content-type') || ''

    if (contentType.includes('application/json')) {
      const data = await response.json()
      message = data.error || message
    } else {
      const text = await response.text()
      if (text) message = text
    }

    throw new Error(message)
  }

  return await response.json()
}

export const prologService = {
  queryNextQuestion(sessionId) {
    return apiCall('/question', 'POST', { sessionId })
  },

  submitAnswer(sessionId, questionId, answer) {
    return apiCall('/answer', 'POST', { sessionId, questionId, answer })
  },

  resetSession(sessionId) {
    return apiCall('/reset', 'POST', { sessionId })
  },

  getReflection(sessionId) {
    return apiCall(`/reflection?sessionId=${encodeURIComponent(sessionId)}`)
  },

  getClarifications(sessionId) {
    return apiCall(`/clarify?sessionId=${encodeURIComponent(sessionId)}`)
  },

  submitClarifications(sessionId, answers) {
    return apiCall('/clarify', 'POST', { sessionId, answers })
  },

  getRecommendations(sessionId) {
    return apiCall(`/recommend?sessionId=${encodeURIComponent(sessionId)}`)
  }
}
