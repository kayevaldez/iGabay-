import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../state'
import { Field, Modal, Notice, PasswordInput, PasswordRules } from '../components/ui'
import { passwordOk, universityEmail } from '../utils'

const YEARS = ['1st year', '2nd year', '3rd year', '4th year']
const EMPTY = { fullName: '', email: '', course: '', sex: '', yearLevel: '', contact: '', password: '', confirm: '' }

// Student sign up (Figma: Sign Up, Account Created and the error screens)
export default function SignUp() {
  const { signUp } = useApp()
  const go = useNavigate()
  const [f, setF] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [banner, setBanner] = useState(null)
  const [used, setUsed] = useState(false)
  const [agree, setAgree] = useState(false)
  const [showNotice, setShowNotice] = useState(false)
  const [done, setDone] = useState(false)
  const set = (k) => (v) => setF({ ...f, [k]: v })
  const input = (k) => (e) => set(k)(e.target.value)

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    const missing = []
    const need = (key, label, text) => { if (!String(f[key]).trim()) { next[key] = text; missing.push(label) } }
    need('fullName', 'Full name', 'Full name is required.'); need('email', 'University email', 'University email is required.'); need('course', 'Course', 'Course is required.')
    need('sex', 'Sex', 'Choose your sex.'); need('yearLevel', 'Year level', 'Choose your year level.'); need('contact', 'Contact number', 'Contact number is required.')
    need('password', 'Password', 'Password is required.'); need('confirm', 'Confirm password', 'Confirm your password.')
    if (f.fullName.length > 100) next.fullName = 'Full name can be up to 100 characters.'
    if (f.email.trim() && !universityEmail(f.email)) next.email = 'Use your university email (name@msunaawan.edu.ph).'
    if (f.contact.trim() && !/^09\d{9}$/.test(f.contact.trim())) next.contact = 'Enter 11 digits that start with 09 (example: 09171234567).'
    if (f.password && !passwordOk(f.password)) next.password = 'Your password does not meet all the rules.'
    if (f.password && f.confirm && f.password !== f.confirm) next.confirm = 'Passwords do not match.'
    if (!agree) next.agree = 'Please agree to the Data Privacy Notice to create an account.'
    setErrors(next); setUsed(false)
    if (missing.length) setBanner({ title: 'Please complete the required fields', text: missing.join(', ') + '.' })
    else if (next.email && !universityEmail(f.email)) setBanner({ title: 'Only @msunaawan.edu.ph emails can sign up', text: 'Use your university email address.' })
    else if (next.password || next.confirm) setBanner({ title: 'Check your password', text: next.password ? 'It does not meet all the rules.' : 'The two passwords do not match.' })
    else if (next.contact) setBanner({ title: 'Check your contact number', text: next.contact })
    else setBanner(null)
    if (Object.keys(next).length) return
    const r = signUp(f)
    if (!r.ok) { setUsed(true); setBanner({ title: 'This email is already registered', text: 'Sign in instead, or use another email.' }); setErrors({ email: 'This email is already registered.' }); return }
    setDone(true)
  }

  if (done) {
    return (
      <div className="auth"><div className="auth-card">
        <span className="ico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg></span>
        <h1>Account created</h1>
        <p className="help">Your iGabay account is ready. Sign in with {f.email.trim().toLowerCase()} and your password.</p>
        <button className="btn" onClick={() => go('/login')}>Go to sign in</button>
      </div></div>
    )
  }

  return (
    <div className="auth">
      <form className="auth-card wide" onSubmit={submit} noValidate>
        <div><div className="brand" style={{ padding: 0, color: 'var(--green-dark)' }}>iGabay</div><h1>Create your account</h1><p className="help">For MSU Naawan students. Use your university email.</p></div>
        {banner && <Notice title={banner.title}>{banner.text}</Notice>}
        {used && <div className="row"><Link className="btn btn-outline btn-sm" to="/login">Sign in instead</Link><button type="button" className="btn btn-outline btn-sm" onClick={() => { set('email')(''); setUsed(false); setBanner(null); setErrors({}) }}>Use another email</button></div>}
        <Field id="fullName" label="Full name" error={errors.fullName} hint="Up to 100 characters"><input id="fullName" className="input" maxLength={120} value={f.fullName} onChange={input('fullName')} /></Field>
        <Field id="email" label="University email" error={errors.email}><input id="email" className="input" type="text" placeholder="name@msunaawan.edu.ph" autoComplete="email" value={f.email} onChange={input('email')} /></Field>
        <div className="form2">
          <Field id="course" label="Course" error={errors.course}><input id="course" className="input" value={f.course} onChange={input('course')} /></Field>
          <Field id="contact" label="Contact number" error={errors.contact} hint="11 digits, starts with 09"><input id="contact" className="input" inputMode="numeric" maxLength={11} value={f.contact} onChange={(e) => set('contact')(e.target.value.replace(/\D/g, ''))} /></Field>
          <Field id="sex" label="Sex" error={errors.sex}><select id="sex" className="input" value={f.sex} onChange={input('sex')}><option value="">Select</option><option>Female</option><option>Male</option></select></Field>
          <Field id="yearLevel" label="Year level" error={errors.yearLevel}><select id="yearLevel" className="input" value={f.yearLevel} onChange={input('yearLevel')}><option value="">Select</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</select></Field>
          <Field id="password" label="Password" error={errors.password}><PasswordInput id="password" autoComplete="new-password" value={f.password} onChange={set('password')} invalid={Boolean(errors.password)} /></Field>
          <Field id="confirm" label="Confirm password" error={errors.confirm}><PasswordInput id="confirm" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} invalid={Boolean(errors.confirm)} /></Field>
        </div>
        <PasswordRules value={f.password} showFail={Boolean(errors.password)} />
        <div className="field">
          <label className="agree">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>I have read and agree to the <button type="button" className="link" onClick={() => setShowNotice(true)}>Data Privacy Notice</button>.</span>
          </label>
          {errors.agree && <small className="err" role="alert">{errors.agree}</small>}
        </div>
        <div className="row"><Link className="btn btn-outline" to="/login">Back to sign in</Link><button className="btn" type="submit">Create account</button></div>
      </form>
      {showNotice && (
        <Modal
          size="small"
          title="Data Privacy Notice"
          subtitle="Sample text for the demo"
          onClose={() => setShowNotice(false)}
          footer={<><button type="button" className="btn btn-outline" onClick={() => setShowNotice(false)}>Close</button><button type="button" className="btn" onClick={() => { setAgree(true); setShowNotice(false) }}>I agree</button></>}
        >
          <p style={{ marginTop: 0 }}>iGabay uses your name, university email, course, sex, year level and contact number to create your account and to book counseling appointments.</p>
          <p>Your information is used only by the Office of Guidance, Counseling and Career Services (OGCCS) for guidance services.</p>
          <p>In this demo, your information stays in your browser session. It is not sent to a server.</p>
          <p className="help">This is sample text. The official Data Privacy Notice will replace it.</p>
        </Modal>
      )}
    </div>
  )
}