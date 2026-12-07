import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../state'
import { SAMPLE_CODE } from '../data/mock'
import { CodeInput, Field, Notice, PasswordInput, PasswordRules, Toast } from '../components/ui'
import Icon from '../components/Icon'
import { maskEmail, maskMobile, passwordOk } from '../utils'

// Forgot password: find the account, choose where to send the code, enter the code, set a new password (Figma W01 to W05)
export default function Forgot() {
  const { findAccount, byId, contactsOf, resetPassword } = useApp()
  const go = useNavigate()
  const [step, setStep] = useState('find')
  const [who, setWho] = useState('')
  const [userId, setUserId] = useState(null)
  const [via, setVia] = useState(null)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState(false)
  const [toast, setToast] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [error, setError] = useState('')
  const [pwErrors, setPwErrors] = useState({})
  const [findError, setFindError] = useState('')

  const user = userId ? byId(userId) : null
  const options = user ? [
    { key: 'email', icon: 'mail', title: 'Email', text: maskEmail((contactsOf(user.id).find((c) => c.kind === 'gmail') || { value: user.email }).value) },
    ...contactsOf(user.id).filter((c) => c.kind === 'mobile').slice(0, 1).map((c) => ({ key: 'mobile', icon: 'phone', title: 'Contact number', text: maskMobile(c.value) })),
    ...(!contactsOf(user.id).some((c) => c.kind === 'mobile') && user.contactNumber ? [{ key: 'mobile', icon: 'phone', title: 'Contact number', text: maskMobile(user.contactNumber) }] : []),
  ].filter(Boolean) : []
  const chosen = options.find((o) => o.key === via)

  const find = (e) => {
    e.preventDefault()
    if (!who.trim()) { setFindError('Enter your email or username.'); return }
    const id = findAccount(who)
    if (!id) { setFindError('We could not find an active account with that email or username.'); return }
    setFindError(''); setUserId(id); setStep('choose')
  }
  const verify = () => {
    if (code === SAMPLE_CODE) { setCodeError(false); setStep('new') } else setCodeError(true)
  }
  const save = (e) => {
    e.preventDefault()
    const next = {}
    if (!passwordOk(pw)) next.pw = 'Your password does not meet all the rules.'
    if (pw !== pw2) next.pw2 = 'Passwords do not match.'
    setPwErrors(next)
    setError(next.pw && next.pw2 ? 'It does not meet all requirements, and the two new passwords do not match.' : next.pw ? 'It does not meet all requirements.' : next.pw2 ? 'The two new passwords do not match.' : '')
    if (Object.keys(next).length) return
    resetPassword(userId, pw)
    go('/login', { replace: true })
  }

  return (
    <div className="auth">
      {toast && <Toast onDone={() => setToast('')}>{toast}</Toast>}
      {step === 'find' && (
        <form className="auth-card" onSubmit={find} noValidate>
          <span className="ico"><Icon name="key" /></span><h1>Forgot password</h1>
          <p className="help">Enter your email or username. We will send a code to your registered contact.</p>
          {findError && <Notice title="Account not found">{findError}</Notice>}
          <Field id="who" label="Email or username"><input id="who" className="input" value={who} onChange={(e) => setWho(e.target.value)} /></Field>
          <button className="btn" type="submit">Continue</button>
          <Link className="link" to="/login">Back to sign in</Link>
        </form>
      )}
      {step === 'choose' && (
        <div className="auth-card">
          <span className="ico"><Icon name="key" /></span><h1>Verify your identity</h1>
          <p className="help">Where should we send your code? Choose a registered contact.</p>
          <div>{options.map((o) => (
            <button key={o.key} type="button" className="pick" onClick={() => { setVia(o.key); setCode(''); setCodeError(false); setStep('code') }}>
              <span className="ico"><Icon name={o.icon} /></span><span><b>{o.title}</b><small>{o.text}</small></span><Icon name="arrow" size={16} />
            </button>
          ))}</div>
          <button type="button" className="link" style={{ alignSelf: 'flex-start' }} onClick={() => { setStep('find'); setUserId(null) }}>Back</button>
        </div>
      )}
      {step === 'code' && chosen && (
        <div className="auth-card">
          <span className="ico"><Icon name="key" /></span><h1>Enter the code</h1>
          <p className="help">We sent a 6-digit code to your registered {chosen.key === 'email' ? 'email' : 'contact number'}.</p>
          <p className="masked">{chosen.text}</p>
          {codeError && <Notice title="Incorrect or expired code">Check the code, or resend a new one.</Notice>}
          <CodeInput value={code} onChange={(v) => { setCode(v); setCodeError(false) }} invalid={codeError} />
          <p className="help">Sample code for this demo: <b>{SAMPLE_CODE}</b></p>
          <button className="btn" disabled={code.length < 6} onClick={verify}>Verify code</button>
          <p className="help">Didn't receive code? <button type="button" className="link" onClick={() => { setCode(''); setCodeError(false); setToast('New code sent') }}>Resend code</button></p>
          <button type="button" className="link" style={{ alignSelf: 'flex-start' }} onClick={() => setStep('choose')}>Choose another way</button>
        </div>
      )}
      {step === 'new' && (
        <form className="auth-card" onSubmit={save} noValidate>
          <span className="ico"><Icon name="key" /></span><h1>Set a new password</h1>
          {error && <Notice title="Check your new password">{error}</Notice>}
          <Field id="np" label="New password" error={pwErrors.pw}><PasswordInput id="np" autoComplete="new-password" value={pw} onChange={setPw} invalid={Boolean(pwErrors.pw)} /></Field>
          <Field id="np2" label="Retype new password" error={pwErrors.pw2}><PasswordInput id="np2" autoComplete="new-password" value={pw2} onChange={setPw2} invalid={Boolean(pwErrors.pw2)} /></Field>
          <PasswordRules value={pw} showFail={Boolean(pwErrors.pw)} />
          <button className="btn" type="submit">Change password</button>
        </form>
      )}
    </div>
  )
}
