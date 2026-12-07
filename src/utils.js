const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
export const MONTH_NAMES = MONTHS
export const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const todayISO = () => toISO(new Date())
export const addDays = (s, n) => { const d = parseDate(s); d.setDate(d.getDate() + n); return toISO(d) }
export const fmtTime = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}` }
// Figma formats: "Dec 8, 2026", "Tue, Dec 8, 2026", "Tuesday, December 8, 2026", "Tue, Dec 8, 2026 · 10:00 AM"
export const fmtShort = (s) => { const d = parseDate(s); return `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}` }
export const fmtDay = (s) => { const d = parseDate(s); return `${DAYS[d.getDay()].slice(0, 3)}, ${fmtShort(s)}` }
export const fmtLong = (s) => { const d = parseDate(s); return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` }
export const fmtStamp = (date, time) => `${fmtShort(date)} · ${fmtTime(time)}`
export const fmtDayStamp = (date, time) => `${fmtDay(date)} · ${fmtTime(time)}`
export const fullName = (u) => (u ? `${u.firstName} ${u.lastName}`.trim() : 'Unknown user')
export const initials = (u) => (u ? `${u.firstName[0] || ''}${(u.lastName || u.firstName.split(' ')[1] || '')[0] || ''}`.toUpperCase() : '?')
export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
// The accounts form accepts only university or Gmail addresses (Figma A04)
export const allowedEmail = (e) => /^[^\s@]+@(msunaawan\.edu\.ph|gmail\.com)$/i.test(e)
export const clock = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }

// ----- passwords, usernames and contact details (sign up, forgot password, profile settings) -----
export const PASSWORD_RULES = [
  ['Minimum of 8 characters', (p) => p.length >= 8],
  ['At least one uppercase letter', (p) => /[A-Z]/.test(p)],
  ['At least one lowercase letter', (p) => /[a-z]/.test(p)],
  ['At least one number', (p) => /\d/.test(p)],
  ['At least one special character', (p) => /[^A-Za-z0-9]/.test(p)],
]
export const passwordOk = (p) => PASSWORD_RULES.every(([, test]) => test(p))
export const usernameOf = (u) => (u ? u.username || u.email.split('@')[0] : '')
export const validGmail = (e) => /^[^\s@]+@gmail\.com$/i.test(e.trim())
export const universityEmail = (e) => /^[^\s@]+@msunaawan\.edu\.ph$/i.test(e.trim())
// mobile numbers are kept as ten digits that start with 9 (shown as +63 9XX XXX XXXX); a stored 09... number is converted
export const mobileDigits = (v) => String(v || '').replace(/\D/g, '').replace(/^63/, '').replace(/^0/, '')
export const validMobile = (v) => /^9\d{9}$/.test(String(v).replace(/[\s-]/g, ''))
export const fmtMobile = (v) => { const d = mobileDigits(v); return `+63 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`.trim() }
export const maskMobile = (v) => { const d = mobileDigits(v); return `+63 ${d[0] || '9'}•• ••• ••${d.slice(-2)}` }
export const maskEmail = (e) => { const [name, host] = e.split('@'); const parts = name.split('.').map((p) => p[0] + '••••'); return `${parts.join('.')}@${host}` }
export const splitName = (full) => { const t = full.trim().replace(/\s+/g, ' '); const i = t.lastIndexOf(' '); return i < 0 ? { firstName: t, lastName: '' } : { firstName: t.slice(0, i), lastName: t.slice(i + 1) } }

// A follow-up is missed when the student did not come, or when its date passed without a progress note.
export const followUpState = (f, today) => (f.status === 'completed' ? 'completed' : f.status === 'missed' || f.followUpDate < today ? 'missed' : 'upcoming')
