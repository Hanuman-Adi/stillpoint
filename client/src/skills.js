export const SKILLS = ['Focus', 'Patience', 'Memory']

export const SKILL_OPTIONS = [
  { name: 'Focus', description: 'I get distracted easily' },
  { name: 'Patience', description: 'I panic or get impatient' },
  { name: 'Memory', description: 'I forget things quickly' },
]

export const QUIZ_OPTIONS = [
  { label: 'Never', value: 0 },
  { label: 'Sometimes', value: 1 },
  { label: 'Often', value: 2 },
]

export const QUIZ_QUESTIONS = [
  { id: 'focus-phone', skill: 'Focus', text: 'I check my phone while studying.' },
  {
    id: 'focus-reread',
    skill: 'Focus',
    text: 'I reread a page because my mind wandered.',
  },
  {
    id: 'patience-hard',
    skill: 'Patience',
    text: 'I get angry or give up when something is hard.',
  },
  {
    id: 'patience-react',
    skill: 'Patience',
    text: 'I answer or react before thinking.',
  },
  { id: 'memory-read', skill: 'Memory', text: 'I forget what I just read or heard.' },
  { id: 'memory-tasks', skill: 'Memory', text: 'I forget small tasks I meant to do.' },
]

export function scoreQuiz(answers = []) {
  const scores = Object.fromEntries(SKILLS.map((skill) => [skill, 0]))
  const bySkill = Object.fromEntries(SKILLS.map((skill) => [skill, []]))

  QUIZ_QUESTIONS.forEach((question, index) => {
    const raw = Number(answers[index])
    const option = QUIZ_OPTIONS.find((item) => item.value === raw) ?? QUIZ_OPTIONS[0]
    scores[question.skill] += option.value
    bySkill[question.skill].push({
      id: question.id,
      text: question.text,
      value: option.value,
      label: option.label,
    })
  })

  const maxScore = Math.max(
    ...SKILLS.map(
      (skill) => QUIZ_QUESTIONS.filter((question) => question.skill === skill).length * 2,
    ),
  )
  const highest = Math.max(...SKILLS.map((skill) => scores[skill]))
  const tied = SKILLS.filter((skill) => scores[skill] === highest)
  const allNever = highest === 0
  const recommended = allNever || tied.length !== 1 ? null : tied[0]

  return {
    scores,
    bySkill,
    maxScore,
    highest,
    tied,
    allNever,
    recommended,
  }
}
