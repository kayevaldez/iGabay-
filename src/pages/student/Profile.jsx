import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../state'
import { SAMPLE_CODE } from '../../data/mock'
import Shell from '../../components/Shell'
import Icon from '../../components/Icon'
import { CodeInput, Field, Modal, Notice, PasswordInput, PasswordRules, Toast } from '../../components/ui'
import { fmtMobile, fmtShort, fullName, initials, mobileDigits, maskEmail, maskMobile, passwordOk, usernameOf, universityEmail, validMobile } from '../../utils'

function Avatar({ user, large }) {
  return <span className={`avatar${large ? ' lg' : ''}`} aria-hidden="true">{user.avatar ? <img src={user.avatar} alt="" /> : initials(user)}</span>
}

// Student profile settings: Manage Account and Login and Recovery (Figma PS01 to PS20)
export default function Profile({ tab = 'manage' }) {
  const app = useApp()
  const { user, contactsOf, updateProfile, usernameTaken, addContact, deleteContact, checkCurrentPassword, changePassword } = app
  const [toast, setToast] = useState('')
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ fullName: '', username: '', avatar: undefined })
  const [errors, setErrors] = useState({})
  const [pictureError, setPictureError] = useState('')
  const file = useRef(null)
  // contact pop-ups
  const [modal, setModal] = useState(null)
  const [value, setValue] = useState('')
  const [code, setCode] = useState('')
  const [modalError, setModalError] = useState('')
  // change password
  const [cp, setCp] = useState({ cur: '', next: '', again: '' })
  const [pwErrors, setPwErrors] = useState({})
  const [pwBanner, setPwBanner] = useState(null)
  const [showFail, setShowFail] = useState(false)
  const [choose, setChoose] = useState(false)
  const [verify, setVerify] = useState(null) // the contact that gets the code
  const [vcode, setVcode] = useState('')
  const [vError, setVError] = useState(false)
  const contacts = contactsOf(user.id)

  const startEdit = () => { setForm({ fullName: fullName(user), username: usernameOf(user), avatar: undefined }); setErrors({}); setPictureError(''); setEditing(true) }
  const saveProfile = (e) => {
    e.preventDefault()
    const next = {}
    if (!form.fullName.trim()) next.fullName = 'Full name is required.'
    else if (form.fullName.length > 100) next.fullName = 'Full name can be up to 100 characters.'
    if (!form.username.trim()) next.username = 'Username is required.'
    else if (/\s/.test(form.username.trim())) next.username = 'Username cannot have spaces.'
    else if (usernameTaken(user.id, form.username)) next.username = 'That username is already taken.'
    setErrors(next)
    if (Object.keys(next).length) return
    updateProfile(user.id, form)
    setEditing(false); setToast('Profile updated.')
  }
  const pickPicture = (e) => {
    const f = e.target.files[0]
    if (!f) return
    if (!f.type.startsWith('image/') || f.size > 150 * 1024) { setPictureError('Choose a picture (JPG or PNG) under 150 KB.'); return }
    const r = new FileReader()
    r.onload = () => { setPictureError(''); setForm((x) => ({ ...x, avatar: r.result })) }
    r.readAsDataURL(f)
  }

  const closeModal = () => { setModal(null); setValue(''); setCode(''); setModalError('') }
  const sendCode = () => {
    if (modal.type === 'gmail') {
      if (!universityEmail(value)) { setModalError('gmail'); return }
      if (contacts.some((c) => c.kind === 'gmail' && c.value.toLowerCase() === value.trim().toLowerCase())) { setModalError('used'); return }
    } else if (!validMobile(value)) { setModalError('mobile'); return }
    setModalError(''); setModal({ ...modal, step: 2 })
  }
  const confirmCode = () => {
    if (code !== SAMPLE_CODE) { setModalError('code'); return }
    const gmail = modal.type === 'gmail'
    addContact(user.id, modal.type, gmail ? value.trim().toLowerCase() : mobileDigits(value.replace(/[\s-]/g, '')))
    closeModal(); setToast(gmail ? 'University email added and verified.' : 'Mobile number added and verified.')
  }
  const remove = () => {
    const c = modal.contact
    deleteContact(user.id, c.id); closeModal(); setToast(c.kind === 'gmail' ? 'Email address deleted.' : 'Mobile number deleted.')
  }

  const submitPassword = (e) => {
    e.preventDefault()
    const errs = {}
    if (!cp.cur) errs.cur = 'Enter your current password.'
    else if (!checkCurrentPassword(user.id, cp.cur)) errs.cur = 'Current password is incorrect.'
    const rulesOk = passwordOk(cp.next), same = cp.next === cp.again && cp.again !== ''
    if (!rulesOk) errs.next = 'Your new password does not meet all the rules.'
    if (!same) errs.again = 'Passwords do not match.'
    setPwErrors(errs); setShowFail(!rulesOk)
    if (errs.cur === 'Current password is incorrect.') setPwBanner({ title: 'Current password is incorrect', text: 'Check your current password and try again.' })
    else if (errs.cur) setPwBanner({ title: 'Enter your current password', text: 'We need it to confirm it is you.' })
    else if (errs.next || errs.again) setPwBanner({ title: 'Check your new password', text: !rulesOk && !same ? 'It does not meet all requirements, and the two new passwords do not match.' : !rulesOk ? 'It does not meet all requirements.' : 'The two new passwords do not match.' })
    else setPwBanner(null)
    if (Object.keys(errs).length) return
    setChoose(true)
  }
  const sendVerify = (contact) => { setChoose(false); setVerify(contact); setVcode(''); setVError(false) }
  const finishPassword = () => {
    if (vcode !== SAMPLE_CODE) { setVError(true); return }
    changePassword(user.id, cp.cur, cp.next) // signs out and shows the message on the sign in page
  }

  // PS14: full page code check
  if (verify) {
    const text = verify.kind === 'gmail' ? maskEmail(verify.value) : maskMobile(verify.value)
    return (
      <div className="auth">
        {toast && <Toast onDone={() => setToast('')}>{toast}</Toast>}
        <div className="auth-card">
          <span className="ico"><Icon name="key" /></span><h1>Verify Your Identity</h1>
          <p className="help">We sent a verification code to your registered contact information.</p>
          <p className="masked">{text}</p>
          {vError && <Notice title="Incorrect or expired code">Check the code, or resend a new one.</Notice>}
          <CodeInput value={vcode} onChange={(v) => { setVcode(v); setVError(false) }} invalid={vError} />
          <p className="help">Sample code for this demo: <b>{SAMPLE_CODE}</b></p>
          <button className="btn" disabled={vcode.length < 6} onClick={finishPassword}>Verify</button>
          <p className="help">Didn't get the code? <button type="button" className="link" onClick={() => { setVcode(''); setVError(false); setToast('New code sent') }}>Resend Code</button></p>
          <button type="button" className="link" style={{ alignSelf: 'flex-start' }} onClick={() => setVerify(null)}>Cancel</button>
        </div>
      </div>
    )
  }

  const rowOf = (c) => (
    <div className="contact" key={c.id}>
      <span className="ico"><Icon name={c.kind === 'gmail' ? 'mail' : 'phone'} /></span>
      <div><b>{c.kind === 'gmail' ? c.value : fmtMobile(c.value)}</b><small>{c.kind === 'gmail' ? 'University email' : 'Mobile number'} · Added {fmtShort(c.addedAt)}</small></div>
      <button className="btn btn-outline btn-sm" onClick={() => setModal({ type: 'delete', contact: c })}><Icon name="trash" size={14} />{c.kind === 'gmail' ? 'Delete Email Address' : 'Delete Mobile Number'}</button>
    </div>
  )
  const gmailErr = modal && modal.type === 'gmail' && modalError
  const codeErr = modalError === 'code'

  return (
    <Shell role="student">
      {toast && <Toast onDone={() => setToast('')}>{toast}</Toast>}
      <div className="page" style={{ maxWidth: 1100 }}>
        <div><p className="eyebrow">Profile settings</p><h1>Your profile</h1></div>
        <div className="settings">
          <nav className="card subnav" aria-label="Account settings">
            <small>ACCOUNT SETTINGS</small>
            <Link to="/student/profile" className={tab === 'manage' ? 'on' : ''} aria-current={tab === 'manage' ? 'page' : undefined}><Icon name="user" size={16} />Manage Account</Link>
            <Link to="/student/profile/login" className={tab === 'login' ? 'on' : ''} aria-current={tab === 'login' ? 'page' : undefined}><Icon name="key" size={16} />Login and Recovery</Link>
          </nav>

          {tab === 'manage' && !editing && (
            <section className="card">
              <div className="card-head"><h2>Manage Account</h2><button className="btn btn-outline btn-sm" onClick={startEdit}><Icon name="pencil" size={14} />Edit profile</button></div>
              <div className="row" style={{ gap: 16, margin: '10px 0 16px' }}><Avatar user={user} large /><div><b style={{ fontSize: '1.1rem' }}>{fullName(user)}</b><div className="muted">@{usernameOf(user)}</div></div></div>
              <dl className="kv"><dt>Full name</dt><dd>{fullName(user)}</dd><dt>Username</dt><dd>{usernameOf(user)}</dd><dt>Account created</dt><dd>{fmtShort(user.createdAt)}</dd><dt>Account status</dt><dd><span className="badge badge-active">Active</span></dd></dl>
            </section>
          )}

          {tab === 'manage' && editing && (
            <form className="card stack" onSubmit={saveProfile} noValidate>
              <h2 style={{ margin: 0 }}>Edit profile</h2>
              {Object.keys(errors).length > 0 && <Notice title="Please complete the required fields">{errors.fullName && errors.username ? 'Full name and username cannot be blank.' : errors.fullName || errors.username}</Notice>}
              <div className="row" style={{ gap: 14 }}>
                <span className="avatar lg" aria-hidden="true">{(form.avatar !== undefined ? form.avatar : user.avatar) ? <img src={form.avatar !== undefined ? form.avatar : user.avatar} alt="" /> : initials(user)}</span>
                <div><input ref={file} type="file" accept="image/*" hidden onChange={pickPicture} aria-label="Upload new picture" />
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => file.current.click()}><Icon name="camera" size={14} />Upload new picture</button>
                  {pictureError && <p className="help" style={{ color: 'var(--amber-head)' }} role="alert">{pictureError}</p>}</div>
              </div>
              <div className="form2">
                <Field id="fullName" label="Full name" error={errors.fullName} hint="Up to 100 characters"><input id="fullName" className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></Field>
                <Field id="username" label="Username" error={errors.username}><input id="username" className="input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></Field>
              </div>
              <dl className="kv"><dt>Account created</dt><dd>{fmtShort(user.createdAt)}</dd><dt>Account status</dt><dd><span className="badge badge-active">Active</span></dd></dl>
              <div className="row"><button type="button" className="btn btn-outline" onClick={() => setEditing(false)}>Cancel</button><button className="btn" type="submit">Save changes</button></div>
            </form>
          )}

          {tab === 'login' && (
            <div className="stack">
              <section className="card">
                <div className="card-head"><div><h2>Contact Information</h2><small>Used to send verification codes.</small></div><button className="btn" onClick={() => setModal({ type: 'add' })}><Icon name="plus" size={14} />Add New Contact Info</button></div>
                {contacts.length === 0 ? <p className="help">No contact information yet. Add a university email or mobile number to receive codes.</p> : contacts.map(rowOf)}
              </section>
              <form className="card stack" onSubmit={submitPassword} noValidate>
                <h2 style={{ margin: 0 }}>Change Password</h2>
                {pwBanner && <Notice title={pwBanner.title}>{pwBanner.text}</Notice>}
                <Field id="cur" label="Current password" error={pwErrors.cur} hint={`Last changed ${fmtShort(user.passwordChangedAt || user.createdAt)}`}><PasswordInput id="cur" autoComplete="current-password" value={cp.cur} onChange={(v) => setCp({ ...cp, cur: v })} invalid={Boolean(pwErrors.cur)} /></Field>
                <div className="form2">
                  <Field id="next" label="New password" error={pwErrors.next}><PasswordInput id="next" autoComplete="new-password" value={cp.next} onChange={(v) => setCp({ ...cp, next: v })} invalid={Boolean(pwErrors.next)} /></Field>
                  <Field id="again" label="Retype new password" error={pwErrors.again}><PasswordInput id="again" autoComplete="new-password" value={cp.again} onChange={(v) => setCp({ ...cp, again: v })} invalid={Boolean(pwErrors.again)} /></Field>
                </div>
                <PasswordRules value={cp.next} showFail={showFail} />
                <div><button className="btn" type="submit">Change Password</button></div>
              </form>
            </div>
          )}
        </div>
      </div>

      {modal && modal.type === 'add' && (
        <Modal size="small" title="Add New Contact Info" subtitle="Choose what to add." onClose={closeModal} footer={<button className="btn btn-outline" onClick={closeModal}>Cancel</button>}>
          <button className="pick" onClick={() => setModal({ type: 'gmail', step: 1 })}><span className="ico"><Icon name="mail" /></span><span><b>Add University Email</b><small>We will send a code to verify it</small></span><Icon name="arrow" size={16} /></button>
          <button className="pick" onClick={() => setModal({ type: 'mobile', step: 1 })}><span className="ico"><Icon name="phone" /></span><span><b>Add Mobile Number</b><small>We will send an SMS code to verify it</small></span><Icon name="arrow" size={16} /></button>
        </Modal>
      )}
      {modal && modal.type === 'gmail' && modal.step === 1 && (
        <Modal size="small" title="Add University Email" subtitle="Step 1 of 2" onClose={closeModal} footer={<><button className="btn btn-outline" onClick={() => { setModal({ type: 'add' }); setModalError('') }}>Back</button><button className="btn" onClick={sendCode}>Send verification code</button></>}>
          {gmailErr && <div style={{ marginBottom: 10 }}><Notice title={gmailErr === 'used' ? 'This university email is already added' : 'Enter a valid university email'}>{gmailErr === 'used' ? 'Use a different university email.' : 'The address must end with @msunaawan.edu.ph.'}</Notice></div>}
          <Field id="gm" label="University email" error={gmailErr === 'gmail' ? 'Enter a valid university email (name@msunaawan.edu.ph).' : ''}><input id="gm" className="input" value={value} onChange={(e) => setValue(e.target.value)} /></Field>
        </Modal>
      )}
      {modal && modal.type === 'mobile' && modal.step === 1 && (
        <Modal size="small" title="Add Mobile Number" subtitle="Step 1 of 2" onClose={closeModal} footer={<><button className="btn btn-outline" onClick={() => { setModal({ type: 'add' }); setModalError('') }}>Back</button><button className="btn" onClick={sendCode}>Send SMS code</button></>}>
          {modalError === 'mobile' && <div style={{ marginBottom: 10 }}><Notice title="Enter a valid mobile number">Check the number and try again.</Notice></div>}
          <Field id="mb" label="Mobile number" error={modalError === 'mobile' ? 'Use the format +63 9XX XXX XXXX.' : ''}>
            <div className="row" style={{ flexWrap: 'nowrap' }}><select className="input" aria-label="Country code" style={{ width: 80 }}><option>+63</option></select><input id="mb" className="input" placeholder="9XX XXX XXXX" inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} /></div>
          </Field>
        </Modal>
      )}
      {modal && (modal.type === 'gmail' || modal.type === 'mobile') && modal.step === 2 && (
        <Modal size="small" title={modal.type === 'gmail' ? 'Add University Email' : 'Add Mobile Number'} subtitle="Step 2 of 2" onClose={closeModal}
          footer={<><button className="btn btn-outline" onClick={() => { setModal({ ...modal, step: 1 }); setCode(''); setModalError('') }}>Back</button><button className="btn" disabled={code.length < 6} onClick={confirmCode}>Confirm and save</button></>}>
          {codeErr && <div style={{ marginBottom: 10 }}><Notice title="Incorrect or expired code">Check the code, or resend a new one.</Notice></div>}
          <p className="help" style={{ marginTop: 0 }}>{modal.type === 'gmail' ? 'Enter the code we sent to ' : 'Enter the code we sent by SMS to '}<b>{modal.type === 'gmail' ? value.trim() : fmtMobile(value)}</b>.</p>
          <CodeInput value={code} onChange={(v) => { setCode(v); setModalError('') }} invalid={codeErr} />
          <p className="help">Sample code for this demo: <b>{SAMPLE_CODE}</b></p>
          <p className="help">Didn't get it? <button type="button" className="link" onClick={() => { setCode(''); setModalError(''); setToast('New code sent') }}>Resend code</button></p>
        </Modal>
      )}
      {modal && modal.type === 'delete' && (
        <Modal size="small" title={modal.contact.kind === 'gmail' ? 'Delete this email address?' : 'Delete this mobile number?'} subtitle={modal.contact.kind === 'gmail' ? modal.contact.value : fmtMobile(modal.contact.value)} onClose={closeModal}
          footer={<><button className="btn btn-outline" onClick={closeModal}>Cancel</button><button className="btn" onClick={remove}>{modal.contact.kind === 'gmail' ? 'Delete Email Address' : 'Delete Mobile Number'}</button></>}>
          <p style={{ margin: 0 }}>{modal.contact.kind === 'gmail' ? 'You will no longer get verification codes at this email. This cannot be undone.' : 'You will no longer get verification codes by text message. This cannot be undone.'}</p>
        </Modal>
      )}
      {choose && (
        <Modal size="small" title="Where should we send your code?" subtitle="Choose a registered contact." onClose={() => setChoose(false)} footer={<button className="btn btn-outline" onClick={() => setChoose(false)}>Cancel</button>}>
          {contacts.length === 0 ? <Notice title="No contact information">Add a university email or mobile number first.</Notice> : contacts.map((c) => (
            <button key={c.id} className="pick" onClick={() => sendVerify(c)}><span className="ico"><Icon name={c.kind === 'gmail' ? 'mail' : 'phone'} /></span><span><b>{c.kind === 'gmail' ? 'University email' : 'Mobile number'}</b><small>{c.kind === 'gmail' ? maskEmail(c.value) : maskMobile(c.value)}</small></span><Icon name="arrow" size={16} /></button>
          ))}
        </Modal>
      )}
    </Shell>
  )
}
