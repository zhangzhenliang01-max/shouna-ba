import { createContext, useCallback, useContext, useRef, useState } from 'react'
import type { ReactNode } from 'react'

interface ConfirmOptions {
  title: string
  content?: string
  okText?: string
  cancelText?: string
  danger?: boolean
}

interface UIContextValue {
  toast: (msg: string) => void
  confirm: (opts: ConfirmOptions) => Promise<boolean>
}

const UIContext = createContext<UIContextValue>(null as unknown as UIContextValue)
export const useUI = () => useContext(UIContext)

export function UIProvider({ children }: { children: ReactNode }) {
  const [toastMsg, setToastMsg] = useState('')
  const timer = useRef<number>(0)
  const [dialog, setDialog] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null)

  const toast = useCallback((msg: string) => {
    setToastMsg(msg)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToastMsg(''), 2000)
  }, [])

  const confirm = useCallback(
    (opts: ConfirmOptions) => new Promise<boolean>((resolve) => setDialog({ ...opts, resolve })),
    [],
  )

  const close = (v: boolean) => {
    dialog?.resolve(v)
    setDialog(null)
  }

  return (
    <UIContext.Provider value={{ toast, confirm }}>
      {children}
      {toastMsg && <div className="toast">{toastMsg}</div>}
      {dialog && (
        <div className="mask center" onClick={() => close(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <h3>{dialog.title}</h3>
            {dialog.content && <p>{dialog.content}</p>}
            <div className="dialog-btns">
              <button className="btn ghost" onClick={() => close(false)}>
                {dialog.cancelText ?? '取消'}
              </button>
              <button className={`btn ${dialog.danger ? 'danger' : 'primary'}`} onClick={() => close(true)}>
                {dialog.okText ?? '确定'}
              </button>
            </div>
          </div>
        </div>
      )}
    </UIContext.Provider>
  )
}
