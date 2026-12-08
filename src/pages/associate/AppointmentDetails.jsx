import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../state'
import Shell from '../../components/Shell'
import { StatusBadge } from '../../components/ui'
import { fmtShort, fmtStamp, fullName } from '../../utils'

// Appointment details (Figma A02). The Guidance Associate only reads the outcome that the Guidance Counselor recorded.
export default function AppointmentDetails() {
  const { id } = useParams()
  const { db, byId, slotById } = useApp()
  const go = useNavigate()
  const a = db.appointments.find((x) => x.id === Number(id))
  if (!a) return <Navigate to="/associate" replace />
  const student = byId(a.studentId), slot = slotById(a.slotId)
  const record = db.caseRecords.find((c) => c.appointmentId === a.id)
  const open = a.status === 'booked' || a.status === 'rescheduled'
  return (
    <Shell role="associate">
      <div className="page">
        <div><p className="eyebrow">Appointments & requests</p><h1>Appointment details</h1></div>
        <div className="grid2">
          <section className="card">
            <h2>Appointment</h2>
            <dl className="kv">
              <dt>Student</dt><dd>{fullName(student)}</dd><dt>Email</dt><dd>{student.email}</dd><dt>Contact number</dt><dd>{student.contactNumber || 'Not provided'}</dd>
              <dt>Counselor</dt><dd>{fullName(byId(a.counselorId))}</dd><dt>Date & time</dt><dd>{fmtStamp(slot.date, slot.start)}</dd><dt>Status</dt><dd><StatusBadge status={a.status} /></dd>
            </dl>
          </section>
          <section className="card stack">
            <h2 style={{ margin: 0 }}>Counselor outcome</h2>
            {record ? (
              <dl className="kv">
                <dt>Recorded on</dt><dd>{fmtShort(record.recordedAt)}</dd>
                <dt>Outcome note</dt><dd>{record.outcomeNotes}</dd>
                <dt>Follow-up</dt><dd>{record.followUpDate ? fmtStamp(record.followUpDate, record.followUpTime || '09:00') : 'None'}</dd>
              </dl>
            ) : <p className="help" style={{ margin: 0 }}>The Guidance Counselor has not recorded an outcome yet.</p>}
            <div className="row">
              <Link className="btn btn-outline" to="/associate">Back to dashboard</Link>
              {open && <button className="btn btn-outline" onClick={() => go(`/associate/appointments/${a.id}/absence`)}>Send absence email</button>}
            </div>
          </section>
        </div>
      </div>
    </Shell>
  )
}
