import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../state'
import Shell from '../../components/Shell'
import { Chips, EmptyState, Loading } from '../../components/ui'
import { useLoading } from '../../useLoading'
import { MONTH_NAMES, fmtShort, fmtStamp, fullName, followUpState, todayISO } from '../../utils'

const FILTERS = [['all', 'All'], ['upcoming', 'Upcoming'], ['today', 'Today'], ['completed', 'Completed'], ['missed', 'Missed']]
// Guidance Counselor: own follow-up sessions (list or calendar)
export default function CounselorFollowUps() {
  const { db, user, byId } = useApp()
  const loading = useLoading()
  const today = todayISO()
  const [filter, setFilter] = useState('all')
  const [view, setView] = useState('list')
  const [month, setMonth] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() } })
  const mine = db.followUps.filter((f) => {
    const rec = db.caseRecords.find((c) => c.id === f.caseRecordId)
    const appt = rec && db.appointments.find((a) => a.id === rec.appointmentId)
    return appt && appt.counselorId === user.id
  }).map((f) => ({ ...f, state: followUpState(f, today) })).sort((a, b) => (a.followUpDate + a.followUpTime).localeCompare(b.followUpDate + b.followUpTime))
  const isToday = (f) => f.followUpDate === today && f.state !== 'completed'
  const count = { upcoming: mine.filter((f) => f.state === 'upcoming').length, today: mine.filter(isToday).length, completed: mine.filter((f) => f.state === 'completed').length, missed: mine.filter((f) => f.state === 'missed').length }
  const list = mine.filter((f) => filter === 'all' || (filter === 'today' ? isToday(f) : f.state === filter))

  const first = new Date(month.y, month.m, 1)
  const days = new Date(month.y, month.m + 1, 0).getDate()
  const cells = [...Array(first.getDay()).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const iso = (d) => `${month.y}-${String(month.m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  const shift = (n) => { const d = new Date(month.y, month.m + n, 1); setMonth({ y: d.getFullYear(), m: d.getMonth() }) }

  return (
    <Shell role="counselor">
      <div className="page">
        <div><p className="eyebrow">Follow-ups</p><h1>Your follow-up sessions</h1><p className="lead">Follow-ups are set after a session, within five days.</p></div>
        <div className="stat4">
          {[['Upcoming', count.upcoming], ['Today', count.today], ['Completed', count.completed], ['Missed', count.missed]].map(([label, n]) => <section className="card" key={label}><small>{label}</small><div className="big">{n}</div></section>)}
        </div>
        <div className="row spread">
          <Chips items={FILTERS} value={filter} onChange={setFilter} />
          <Chips items={[['list', 'List'], ['calendar', 'Calendar']]} value={view} onChange={setView} />
        </div>
        {loading ? <Loading label="Loading follow-ups…" /> : view === 'calendar' ? (
          <section className="card">
            <div className="cal-head"><button type="button" aria-label="Previous month" onClick={() => shift(-1)}>‹</button><span>{MONTH_NAMES[month.m]} {month.y}</span><button type="button" aria-label="Next month" onClick={() => shift(1)}>›</button></div>
            <div className="cal-list">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div className="dow" key={d}>{d}</div>)}
              {cells.map((d, i) => d === null ? <div key={`e${i}`} style={{ border: 0, background: 'none' }} /> : (
                <div key={d}>{d}{list.filter((f) => f.followUpDate === iso(d)).map((f) => <Link key={f.id} to={`/counselor/followups/${f.id}`}>{fullName(byId(f.studentId))}</Link>)}</div>
              ))}
            </div>
          </section>
        ) : list.length === 0 ? (
          <EmptyState icon="clock" title={mine.length === 0 ? 'No follow-ups yet' : 'No follow-ups here'}>{mine.length === 0 ? 'Follow-ups you set after a session will show here.' : 'Try another filter.'}</EmptyState>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Student</th><th>Session</th><th>Follow-up</th><th>Status</th><th><span className="sr">Action</span></th></tr></thead>
              <tbody>{list.map((f) => (
                <tr key={f.id}><td>{fullName(byId(f.studentId))}</td><td>{fmtShort(f.sessionDate)}</td><td>{fmtStamp(f.followUpDate, f.followUpTime)}</td>
                  <td><span className={`badge badge-${f.state}`}>{isToday(f) ? 'Today' : f.state[0].toUpperCase() + f.state.slice(1)}</span></td>
                  <td><Link className="link" to={`/counselor/followups/${f.id}`}>Open record →</Link></td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    </Shell>
  )
}
