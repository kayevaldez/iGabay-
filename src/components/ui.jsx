import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import { STATUS_LABEL } from '../roles'
import { PASSWORD_RULES } from '../utils'

export function Notice({ kind = 'warn', title, children }) {
  return (
    <div className={`notice${kind === 'ok' ? ' notice-ok' : ''}`} role={kind === 'ok' ? 'status' : 'alert'}>
      {title && <strong>{title}</strong>}
      {children && <div>{children}</div>}
    </div>
  )
}

export function StatusBadge({ status, needsAction }) {
  const key = needsAction && status === 'counselor absent' ? 'needs-action' : status.replace(' ', '-')
  const text = needsAction && status === 'counselor absent' ? 'Needs action' : STATUS_LABEL[status] || status
  return <span className={`badge badge-${key}`}>{text}</span>
}

export function EmptyState({ icon = 'calendar', title, children, action }) {
  return (
    <div className="card empty">
      <span className="ico"><Icon name={icon} /></span>
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {action && <div style={{ marginTop: 10 }}>{action}</div>}
    </div>
  )
}

export function Loading({ label = 'Loading…' }) {
  return <div className="loading" role="status" aria-live="polite"><span className="spinner" aria-hidden="true" />{label}</div>
}

export function Field({ label, error, hint, children, id }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <small className="err" role="alert">{error}</small> : hint && <small>{hint}</small>}
    </div>
  )
}

export function Chips({ items, value, onChange }) {
  return (
    <div className="chips" role="tablist">
      {items.map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={value === key} className={`chip${value === key ? ' on' : ''}`} onClick={() => onChange(key)}>{label}</button>)}
    </div>
  )
}

// Pop-up window. It closes with Escape and with the X button.
export function Modal({ title, subtitle, onClose, children, footer, size = '' }) {
  useEffect(() => {
    const f = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [onClose])
  return (
    <div className="overlay">
      <div className={`modal ${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
          <button type="button" className="x" aria-label="Close" onClick={onClose}><Icon name="x" size={16} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

// Short message at the top right. It closes by itself after a few seconds.
export function Toast({ children, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3500); return () => clearTimeout(t) }, [onDone])
  return <div className="toast" role="status"><Icon name="check" size={16} />{children}</div>
}

// Password box with a show/hide button
export function PasswordInput({ id, value, onChange, autoComplete, invalid }) {
  const [show, setShow] = useState(false)
  return (
    <div className={`pw${invalid ? ' bad' : ''}`}>
      <input id={id} className="input" type={show ? 'text' : 'password'} autoComplete={autoComplete} value={value} onChange={(e) => onChange(e.target.value)} />
      <button type="button" className="eye" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} onClick={() => setShow(!show)}><Icon name="eye" size={16} /></button>
    </div>
  )
}

// The password rules with a check mark. Rules that fail turn amber once "showFail" is true.
export function PasswordRules({ value, showFail }) {
  return (
    <ul className="rules" aria-label="Password rules">
      {PASSWORD_RULES.map(([label, test]) => {
        const ok = test(value)
        return <li key={label} className={ok ? 'ok' : showFail ? 'fail' : ''}>{ok ? '✓ ' : ''}{label}</li>
      })}
    </ul>
  )
}

// Six boxes for a verification code. Typing moves to the next box; pasting fills all of them.
export function CodeInput({ value, onChange, invalid }) {
  const refs = useRef([])
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '')
  const set = (i, ch) => {
    const next = digits.slice(); next[i] = ch
    onChange(next.join(''))
    if (ch && i < 5) refs.current[i + 1].focus()
  }
  return (
    <div className={`code${invalid ? ' bad' : ''}`} role="group" aria-label="Verification code">
      {digits.map((d, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el }} inputMode="numeric" maxLength={1} aria-label={`Digit ${i + 1}`} value={d}
          onChange={(e) => set(i, e.target.value.replace(/\D/g, '').slice(-1))}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1].focus() }}
          onPaste={(e) => { const t = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6); if (t) { e.preventDefault(); onChange(t); refs.current[Math.min(t.length, 5)].focus() } }} />
      ))}
    </div>
  )
}
