import { useEffect, useState } from 'react'

const messages = [
  'Consulting the knowledge base...',
  'Applying inference rules...',
  'Matching your profile...',
]

export function Loader({ fullscreen = false, inline = false }) {
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    if (fullscreen) {
      const interval = setInterval(() => {
        setMessageIndex(prev => (prev + 1) % messages.length)
      }, 2000)
      return () => clearInterval(interval)
    }
  }, [fullscreen])

  if (fullscreen) {
    return (
      <div className="fixed inset-0 bg-white/95 flex items-center justify-center z-50 flex-col gap-4">
        <div
          className="w-10 h-10 border-4 border-slate-200 border-t-indigo-600 rounded-full"
          style={{
            animation: 'pulse-ring 1.5s ease-in-out infinite',
          }}
        />
        <p className="text-slate-500 text-sm font-medium">{messages[messageIndex]}</p>
      </div>
    )
  }

  if (inline) {
    return (
      <div
        className="w-5 h-5 border-2 border-slate-200 border-t-indigo-600 rounded-full"
        style={{
          animation: 'pulse-ring 1.5s ease-in-out infinite',
        }}
      />
    )
  }

  return null
}
