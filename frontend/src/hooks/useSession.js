import { useEffect, useRef, useState } from 'react'

export function useSession(sessionId) {
  const [elapsed, setElapsed] = useState(0)
  const [answersCount, setAnswersCount] = useState(0)
  const startTimeRef = useRef(Date.now())

  useEffect(() => {
    startTimeRef.current = Date.now()
    setElapsed(0)
    setAnswersCount(0)

    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000))
    }, 1000)

    return () => clearInterval(interval)
  }, [sessionId])

  useEffect(() => {
    localStorage.setItem(`session_${sessionId}`, JSON.stringify({
      sessionId,
      startTime: new Date(startTimeRef.current).toISOString(),
      answersCount,
    }))
  }, [sessionId, answersCount])

  const formattedTime = () => {
    const mins = Math.floor(elapsed / 60)
    const secs = elapsed % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return {
    formattedTime: formattedTime(),
    elapsed,
    answersCount,
    setAnswersCount,
  }
}
