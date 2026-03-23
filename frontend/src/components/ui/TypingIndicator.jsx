export function TypingIndicator() {
  return (
    <div className="flex gap-1 items-end">
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="w-2 h-2 bg-slate-400 rounded-full"
          style={{
            animation: `typing-dot 1.4s infinite`,
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
  )
}
