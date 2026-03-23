import { useContext } from 'react'
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react'
import { ToastContext } from './ToastContext'

export function Toast() {
  const { toasts, removeToast } = useContext(ToastContext)

  const typeConfig = {
    success: { bg: '#d1fae5', border: '#6ee7b7', icon: CheckCircle, color: '#059669' },
    error: { bg: '#fee2e2', border: '#fca5a5', icon: XCircle, color: '#ef4444' },
    info: { bg: '#e0e7ff', border: '#a5b4fc', icon: Info, color: '#4f46e5' },
    warning: { bg: '#fef3c7', border: '#fde047', icon: AlertTriangle, color: '#f59e0b' },
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map(toast => {
        const config = typeConfig[toast.type] || typeConfig.info
        const IconComponent = config.icon

        return (
          <div
            key={toast.id}
            className="slide-in-right"
            style={{
              background: config.bg,
              border: `1px solid ${config.border}`,
            }}
          >
            <div className="rounded-xl shadow-lg flex items-center gap-3 px-4 py-3 w-80">
              <IconComponent size={20} color={config.color} strokeWidth={2} />
              <span className="text-sm font-medium flex-1" style={{ color: config.color }}>
                {toast.message}
              </span>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
