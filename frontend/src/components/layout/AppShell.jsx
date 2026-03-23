import { useState } from 'react'
import { Menu } from 'lucide-react'
import { RightPanel } from './RightPanel'
import { StepStepper } from './StepStepper'
import { Modal } from '../ui/Modal'

export function AppShell({
  children,
  currentStep,
  completedSteps,
  sessionInfo,
  profile,
  onRestart,
}) {
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  const handleRestart = async () => {
    setMobilePanelOpen(false)
    await onRestart()
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <div className="flex-1 flex flex-col overflow-hidden">
        <nav className="no-print h-14 border-b border-slate-100 bg-white flex items-center justify-between px-4 sticky top-0 z-40">
          <div className="text-xl font-bold" style={{ fontFamily: "'Fraunces', serif", fontStyle: 'italic' }}>
            <span className="text-indigo-600">CareerIQ</span>
          </div>

          <div className="flex-1 flex justify-center">
            <StepStepper currentStep={currentStep} completedSteps={completedSteps} />
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600">
              <span>{sessionInfo?.formattedTime || '0:00'}</span>
            </div>
            <button
              onClick={() => setMobilePanelOpen(true)}
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg"
              aria-label="Open session panel"
            >
              <Menu size={20} />
            </button>
          </div>
        </nav>

        <div className="flex-1 overflow-auto">
          <div className="max-w-2xl mx-auto px-4 py-10">
            {children}
          </div>
        </div>
      </div>

      <RightPanel
        sessionInfo={sessionInfo}
        profile={profile}
        onHelp={() => setHelpOpen(true)}
        onRestart={handleRestart}
      />

      <RightPanel
        mobile
        isOpen={mobilePanelOpen}
        onClose={() => setMobilePanelOpen(false)}
        sessionInfo={sessionInfo}
        profile={profile}
        onHelp={() => setHelpOpen(true)}
        onRestart={handleRestart}
      />

      <Modal
        isOpen={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Interview help"
      >
        <div className="space-y-3 text-sm text-slate-700">
          <p>Answer in natural language. Subjects, activities, dislikes, and real examples all help.</p>
          <p>If you feel mixed or uncertain, say so directly. The system will preserve that uncertainty instead of forcing a false conclusion.</p>
          <p>During clarifications, select all options that genuinely apply.</p>
        </div>
      </Modal>
    </div>
  )
}
