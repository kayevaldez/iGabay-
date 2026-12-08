// The five well-being questions and the six answers (0 to 5), from the OGCCS form.
export const QUESTIONS = [
  'I have felt cheerful and in good spirits',
  'I have felt calm and relaxed',
  'I have felt active and vigorous',
  'I woke up feeling fresh and rested',
  'My daily life has been filled with things that interest me',
]
export const OPTIONS = [
  { n: 5, label: 'All of the time' }, { n: 4, label: 'Most of the time' }, { n: 3, label: 'More than half of the time' },
  { n: 2, label: 'Less than half of the time' }, { n: 1, label: 'Some of the time' }, { n: 0, label: 'At no time' },
]
export const answerText = (n) => `${n} · ${OPTIONS.find((o) => o.n === n).label}`

// Main concerns from the Figma well-being screen, and the "Others" box where the student states another problem
export const CONCERNS = ['Relationship and Family Concern', 'Academic Concern', 'Mental Health', 'Self-Esteem and Burnout', 'Habits']
export const concernText = (a) => [a.concern !== null && a.concern !== undefined ? CONCERNS[a.concern] : '', a.other ? `Others: ${a.other}` : ''].filter(Boolean).join(' · ')
