import { useState } from 'react'
import { ChevronLeft, ChevronRight, HelpCircle, RotateCcw, X } from 'lucide-react'

export function RightPanel({
  sessionInfo,
  profile,
  onHelp,
  onRestart,
  mobile = false,
  isOpen = false,
  onClose,
}) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  const containerClass = mobile
    ? `fixed inset-y-0 right-0 z-50 flex flex-col w-80 max-w-[85vw] border-l border-slate-100 bg-slate-50 shadow-xl transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`
    : `hidden lg:flex flex-col border-l border-slate-100 bg-slate-50 transition-all duration-300 ${isCollapsed ? 'w-16 px-2' : 'w-72 px-6'}`

  const handleRestart = async () => {
    await onRestart()
    onClose?.()
  }

  return (
    <>
      {mobile && isOpen && (
        <button
          type="button"
          aria-label="Close session panel"
          className="fixed inset-0 z-40 bg-black/20"
          onClick={onClose}
        />
      )}

      <aside className={containerClass}>
        <div className="flex items-center justify-between py-2">
          {mobile ? (
            <p className="px-4 text-sm font-semibold text-slate-700">Session panel</p>
          ) : (
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="self-end p-2 text-slate-400 hover:text-slate-600"
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
            </button>
          )}

          {mobile && (
            <button
              onClick={onClose}
              className="mr-2 p-2 text-slate-400 hover:text-slate-600"
              aria-label="Close session panel"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {(!isCollapsed || mobile) && (
          <div className="flex-1 space-y-6 px-4 pb-6">
            <div>
              <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3">
                Session
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-700">
                  <span>Time elapsed:</span>
                  <span className="font-medium">{sessionInfo?.formattedTime || '0:00'}</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Answers:</span>
                  <span className="font-medium">{sessionInfo?.answersCount || 0}</span>
                </div>
              </div>
            </div>

            {profile && profile.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3">
                  Evidence captured
                </h3>
                <div className="flex flex-wrap gap-2">
                  {profile.map((trait) => (
                    <div
                      key={trait}
                      className="px-2 py-1 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full"
                    >
                      {trait}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3">
                Actions
              </h3>
              <div className="space-y-2">
                <button
                  onClick={handleRestart}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <RotateCcw size={16} />
                  Restart
                </button>
                <button
                  onClick={onHelp}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <HelpCircle size={16} />
                  Help
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
