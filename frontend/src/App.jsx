import { useState } from 'react'
import { prologService } from './api/prologService'
import { AppShell } from './components/layout/AppShell'
import { ChatScreen } from './components/screens/ChatScreen'
import { ClarificationFlow } from './components/screens/ClarificationFlow'
import { RecommendationsScreen } from './components/screens/RecommendationsScreen'
import { ReflectionCard } from './components/screens/ReflectionCard'
import { WelcomeScreen } from './components/screens/WelcomeScreen'
import { Loader } from './components/ui/Loader'
import { Toast } from './components/ui/Toast'
import { useSession } from './hooks/useSession'
import { useToast } from './hooks/useToast'

function App() {
  const [currentScreen, setCurrentScreen] = useState('welcome')
  const [sessionId, setSessionId] = useState(() => crypto.randomUUID())
  const { toast } = useToast()
  const sessionInfo = useSession(sessionId)

  const [isLoading, setIsLoading] = useState(false)
  const [messages, setMessages] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [allAnswers, setAllAnswers] = useState({})
  const [reflectionData, setReflectionData] = useState(null)
  const [clarificationQuestions, setClarificationQuestions] = useState([])
  const [recommendations, setRecommendations] = useState(null)
  const [profileSummary, setProfileSummary] = useState([])
  const [pendingClarification, setPendingClarification] = useState(null)

  const createQuestionMessage = (question) => ({
    type: 'bot',
    kind: 'question',
    text: question.text,
    why: question.why,
    examples: question.examples || [],
    timestamp: new Date()
  })

  const createClarificationMessage = (text, partialUnderstanding = []) => ({
    type: 'bot',
    kind: 'clarification',
    text,
    partialUnderstanding,
    timestamp: new Date()
  })

  const createBotMessage = (text) => ({
    type: 'bot',
    kind: 'message',
    text,
    timestamp: new Date()
  })

  const applyReflectionSnapshot = (reflection) => {
    if (!reflection) return

    setProfileSummary((reflection.understood || []).slice(0, 8))
    setReflectionData({
      understood: reflection.understood || [],
      unclear: reflection.unclear || [],
      direction: reflection.direction || ''
    })
  }

  const resetLocalState = () => {
    setCurrentScreen('welcome')
    setMessages([])
    setCurrentQuestion(null)
    setAllAnswers({})
    setReflectionData(null)
    setClarificationQuestions([])
    setRecommendations(null)
    setProfileSummary([])
    setPendingClarification(null)
  }

  const completedSteps = {
    welcome: currentScreen !== 'welcome' ? ['Welcome'] : [],
    chat: ['Welcome', 'Interview'],
    reflection: ['Welcome', 'Interview', 'Reflection'],
    clarification: ['Welcome', 'Interview', 'Reflection', 'Clarify'],
    recommendations: ['Welcome', 'Interview', 'Reflection', 'Clarify', 'Results'],
  }[currentScreen] || []

  const handleStartInterview = async () => {
    try {
      setIsLoading(true)
      const firstQuestion = await prologService.queryNextQuestion(sessionId)

      if (!firstQuestion || firstQuestion.complete || !firstQuestion.id || !firstQuestion.text) {
        throw new Error('The API did not return a valid first question.')
      }

      setCurrentQuestion(firstQuestion)
      setCurrentScreen('chat')
      setMessages([createQuestionMessage(firstQuestion)])
    } catch (err) {
      console.error(err)
      toast.error('Failed to start interview. Confirm the Prolog server is running and restart Vite after code changes.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendMessage = async (message) => {
    const activeQuestionId = pendingClarification?.questionId || currentQuestion?.id

    if (!activeQuestionId) return

    const userMessage = { type: 'user', text: message, timestamp: new Date() }
    const combinedAnswer = pendingClarification
      ? [pendingClarification.originalInput, message].filter(Boolean).join('\n')
      : message

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      const result = await prologService.submitAnswer(
        sessionId,
        activeQuestionId,
        combinedAnswer
      )

      setMessages(prev => [
        ...prev,
        createBotMessage(result.acknowledgment || "Got it. That's really helpful.")
      ])

      if (result.needsClarification) {
        setPendingClarification({
          questionId: activeQuestionId,
          originalInput: combinedAnswer,
          prompt: result.clarificationPrompt
        })

        setMessages(prev => [
          ...prev,
          createClarificationMessage(
            result.clarificationPrompt,
            result.partialUnderstanding || []
          )
        ])
        toast.info('One more detail is needed before this answer is recorded.')
        return
      }

      setPendingClarification(null)

      const nextAnswers = { ...allAnswers, [activeQuestionId]: combinedAnswer }
      setAllAnswers(nextAnswers)
      sessionInfo.setAnswersCount(Object.keys(nextAnswers).length)
      applyReflectionSnapshot(result.reflection)

      if (result.complete) {
        setCurrentScreen('reflection')
        toast.success('Interview response recorded')
        return
      }

      const nextQuestion = await prologService.queryNextQuestion(sessionId)

      if (nextQuestion && !nextQuestion.complete) {
        setCurrentQuestion(nextQuestion)
        setMessages(prev => [...prev, createQuestionMessage(nextQuestion)])
      }

      toast.success('Response recorded')
    } catch (err) {
      console.error(err)
      setMessages(prev => [
        ...prev,
        createBotMessage('I could not get a response from the server. Check that the Prolog API is still running, then try again.')
      ])
      toast.error(err?.message || 'Connection error - check the frontend API/backend link')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReflectionConfirm = async (correction) => {
    try {
      setIsLoading(true)
      const reflectionAnswer = correction?.trim() || 'nothing important'
      const result = await prologService.submitAnswer(sessionId, 'reflection_correction', reflectionAnswer)

      applyReflectionSnapshot(result.reflection)

      const clarifications = await prologService.getClarifications(sessionId)
      if (clarifications && clarifications.length > 0) {
        setClarificationQuestions(clarifications)
        setCurrentScreen('clarification')
      } else {
        const recs = await prologService.getRecommendations(sessionId)
        if (recs) {
          setRecommendations(recs)
        }
        setCurrentScreen('recommendations')
      }
    } catch (err) {
      console.error(err)
      toast.error('Failed to load clarifications')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClarificationsComplete = async (answers) => {
    const payload = Object.entries(answers).map(([questionId, options]) => ({
      questionId,
      optionKeys: options.map((option) => option.key)
    }))

    setIsLoading(true)

    try {
      const result = await prologService.submitClarifications(sessionId, payload)
      applyReflectionSnapshot(result.reflection)

      const nextClarifications = await prologService.getClarifications(sessionId)
      if (nextClarifications && nextClarifications.length > 0) {
        setClarificationQuestions(nextClarifications)
        toast.success('Clarification recorded')
      } else {
        const recs = await prologService.getRecommendations(sessionId)
        if (recs) {
          setRecommendations(recs)
        }
        setCurrentScreen('recommendations')
        toast.success('Your career profile is ready!')
      }
    } catch (err) {
      console.error(err)
      toast.error('Failed to generate recommendations')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRestart = async () => {
    const oldSessionId = sessionId

    try {
      setIsLoading(true)
      await prologService.resetSession(oldSessionId)
    } catch (err) {
      console.error(err)
    } finally {
      resetLocalState()
      setSessionId(crypto.randomUUID())
      setIsLoading(false)
      toast.info('Session reset')
    }
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'welcome':
        return <WelcomeScreen onStart={handleStartInterview} />
      case 'chat':
        return (
          <ChatScreen
            messages={messages}
            currentQuestion={currentQuestion}
            isLoading={isLoading}
            onQuickAction={handleSendMessage}
            onSendMessage={handleSendMessage}
          />
        )
      case 'reflection':
        return (
          <ReflectionCard
            data={reflectionData}
            isLoading={isLoading}
            onConfirm={handleReflectionConfirm}
          />
        )
      case 'clarification':
        return (
          <ClarificationFlow
            questions={clarificationQuestions}
            isLoading={isLoading}
            onComplete={handleClarificationsComplete}
          />
        )
      case 'recommendations':
        return (
          <RecommendationsScreen
            recommendations={recommendations}
            onRestart={handleRestart}
          />
        )
      default:
        return null
    }
  }

  return (
    <>
      {currentScreen === 'welcome' ? (
        <div className="min-h-screen flex items-center justify-center p-4">
          {renderScreen()}
        </div>
      ) : (
        <AppShell
          currentStep={currentScreen === 'welcome' ? 'Welcome' :
            currentScreen === 'chat' ? 'Interview' :
            currentScreen === 'reflection' ? 'Reflection' :
            currentScreen === 'clarification' ? 'Clarify' : 'Results'}
          completedSteps={completedSteps}
          sessionInfo={sessionInfo}
          profile={profileSummary}
          onRestart={handleRestart}
        >
          {renderScreen()}
        </AppShell>
      )}

      {isLoading && currentScreen === 'welcome' && <Loader fullscreen />}
      <Toast />
    </>
  )
}

export default App
