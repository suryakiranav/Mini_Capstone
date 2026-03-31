import React, { createContext, useContext, useState, useCallback } from 'react'

const ToastCtx = createContext(null)

const COLOR = { success: '#22c55e', error: '#ef4444', info: '#f59e0b' }

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now()
    setToasts((p) => [...p, { id, message, type }])
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 4000)
  }, [])

  return (
    <ToastCtx.Provider value={addToast}>
      {children}
      <div style={{
        position: 'fixed', bottom: 24, right: 24,
        display: 'flex', flexDirection: 'column', gap: 8, zIndex: 9999,
      }}>
        {toasts.map((t) => (
          <div key={t.id} className="fade-in" style={{
            background: 'var(--bg-card)',
            border: `1px solid ${COLOR[t.type]}40`,
            borderLeft: `3px solid ${COLOR[t.type]}`,
            padding: '10px 16px', borderRadius: 'var(--radius-md)',
            fontFamily: 'var(--font-mono)', fontSize: '0.8rem',
            color: 'var(--text-primary)', maxWidth: 320,
            boxShadow: 'var(--shadow-card)',
          }}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast() {
  return useContext(ToastCtx)
}
