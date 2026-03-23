import { useContext } from 'react'
import { ToastContext } from '../components/ui/ToastContext'

export function useToast() {
  const { addToast } = useContext(ToastContext)

  return {
    toast: {
      success: (message) => addToast(message, 'success'),
      error: (message) => addToast(message, 'error'),
      info: (message) => addToast(message, 'info'),
      warning: (message) => addToast(message, 'warning'),
    }
  }
}
