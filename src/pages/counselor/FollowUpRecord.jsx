import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useApp } from '../../state'
import Shell from '../../components/Shell'
import { Field, Modal, Notice } from '../../components/ui'
import { QUESTIONS, answerText } from '../../data/wellbeing'
import { fmtShort, fmtStamp, followUpState, fullName, todayISO } from '../../utils'

const CONCERNS = ['[Concern 1]', '[Concern 2]', '[Concern 3]', '[Concern 4]', '[Concern 5]']

// Follow-up record: change the schedule, see the answers, read the history, record progress
export default function FollowUpRecord() {
  const { id } = useParams()
  const { db, user, byId, changeFollowUp, recordProgress } = useApp()
  const f = db.followUps.find((x) => x.id === Number(id))
  const rec = f && db.caseRecords.find((c) => c.id === f.caseRecordId)
  const appt = rec && db.appointments.find((a) => a.id === rec.appointmentId)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [moved, setMoved] = useState(false)
  const [answers, setAnswers] = useState(false)
  const [change, setChange] = useState(false)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('09:00')
  const [dateError, setDateError] = useState('')
  if (!f || !appt || appt.counselorId !== user.id) return <Navigate to="/counselor/followups" replace />

  const student = byId(f.studentId)
  const today = todayISO()
  const state = followUpState(f, today)
  const assess = db.assessments[f.studentId]
  const save = (e) => {
    e.preventDefault()
    if (!note.trim()) { setError('Please add a progress note'); return }
    if (note.length > 2000) { setError('Progress notes can be up to 2,000 characters.'); return }
    recordProgress(f.id, note.trim()); setNote(''); setError(''); setSaved(true); setMoved(false)
  }
  const openChange = () => { setDate(f.followUpDate < today ? today : f.followUpDate); setTime(f.followUpTime || '09:00'); setDateError(''); setChange(true) }
  const saveChange = () => {
    if (!date || date < today) { setDateError('Choose today or a later date.'); return }
    changeFollowUp(f.id, date, time); setChange(false); setMoved(true); setSaved(false)
  }

  return (
    <Shell role="counselor">
      <div className="page">
        <div className="head">
          <div><p className="eyebrow">Follow-up · {fullName(student)}</p><h1>Follow-up record</h1></div>
          <Link className="btn btn-outline" to="/counselor/followups">Back to follow-ups</Link>
        </div>
        {saved && <Notice kind="ok" title="Progress saved">The follow-up is marked as completed.</Notice>}
        {moved && <Notice kind="ok" title="Schedule changed">The new follow-up is {fmtStamp(f.followUpDate, f.followUpTime)}.</Notice>}
        <div className="grid2">
          <section className="card">
            <div className="card-head"><h2>Follow-up</h2><span className={`badge badge-${state}`}>{state[0].toUpperCase() + state.slice(1)}</span></div>
            <dl className="kv">
              <dt>Student</dt><dd>{fullName(student)}</dd><dt>Email</dt><dd>{student.email}</dd><dt>Contact number</dt><dd>{student.contactNumber || 'Not provided'}</dd>
              <dt>Session date</dt><dd>{fmtShort(f.sessionDate)}</dd><dt>Follow-up</dt><dd>{fmtStamp(f.followUpDate, f.followUpTime)}</dd>
            </dl>
            <div className="row" style={{ marginTop: 14 }}>
              <button className="btn btn-outline btn-sm" onClick={openChange}>Change schedule</button>
              {assess ? <button className="btn btn-outline btn-sm" onClick={() => setAnswers(true)}>View well-being answers</button> : <span className="help">No assessment submitted</span>}
            </div>
          </section>
          <section className="card">
            <h2>History</h2>
            <ul className="timeline">
              <li><b>Session outcome · {fmtShort(rec.recordedAt)}</b><small>{rec.outcomeNotes}</small></li>
              {f.progress.map((p) => <li key={p.id}><b>Progress · {fmtShort(p.date)}</b><small>{p.note}</small></li>)}
              {f.progress.length === 0 && <li><small>No progress notes yet.</small></li>}
            </ul>
          </section>
        </div>
        <form className="card stack" onSubmit={save} noValidate>
          <h2 style={{ margin: 0 }}>Record progress</h2>
          <Field id="note" label="Progress note" error={error} hint="Up to 2,000 characters"><textarea id="note" className="input" placeholder="[Progress note]" value={note} onChange={(e) => setNote(e.target.value)} /></Field>
          <div><button className="btn" type="submit">Save progress</button></div>
        </form>
      </div>

      {change && (
        <Modal size="small" title="Change schedule" subtitle={`${fullName(student)} · now ${fmtStamp(f.followUpDate, f.followUpTime)}`} onClose={() => setChange(false)}
          footer={<><button className="btn btn-outline" onClick={() => setChange(false)}>Cancel</button><button className="btn" onClick={saveChange}>Save schedule</button></>}>
          <Field id="fdate" label="New date" error={dateError}><input id="fdate" className="input" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
          <div style={{ marginTop: 10 }}><Field id="ftime" label="New time"><input id="ftime" className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field></div>
        </Modal>
      )}
      {answers && assess && (
        <Modal size="small" title="Well-being assessment answers" subtitle={`${fullName(student)} · not a clinical diagnosis`} onClose={() => setAnswers(false)} footer={<button className="btn" onClick={() => setAnswers(false)}>Close</button>}>
          <dl className="kv" style={{ gridTemplateColumns: '1fr' }}>
            {QUESTIONS.map((q, i) => <div key={q}><dt style={{ fontSize: '.68rem' }}>{q}</dt><dd>{answerText(assess.scores[i])}</dd></div>)}
            <div><dt style={{ fontSize: '.68rem' }}>Main concern</dt><dd>{CONCERNS[assess.concern]}</dd></div>
          </dl>
        </Modal>
      )}
    </Shell>
  )
}
