export const SKILLS = ['Focus', 'Patience', 'Memory', 'Flexibility']

export const SKILL_OPTIONS = [
  { name: 'Focus', description: 'skill.Focus.desc' },
  { name: 'Patience', description: 'skill.Patience.desc' },
  { name: 'Memory', description: 'skill.Memory.desc' },
  { name: 'Flexibility', description: 'skill.Flexibility.desc' },
]

export const QUIZ_OPTIONS = [
  { label: 'quiz.option.never', value: 0 },
  { label: 'quiz.option.sometimes', value: 1 },
  { label: 'quiz.option.often', value: 2 },
]

export const QUIZ_QUESTIONS = [
  { id: 'focus-phone', skill: 'Focus', text: 'quiz.q.focus-phone' },
  {
    id: 'focus-reread',
    skill: 'Focus',
    text: 'quiz.q.focus-reread',
  },
  {
    id: 'patience-hard',
    skill: 'Patience',
    text: 'quiz.q.patience-hard',
  },
  {
    id: 'patience-react',
    skill: 'Patience',
    text: 'quiz.q.patience-react',
  },
  { id: 'memory-read', skill: 'Memory', text: 'quiz.q.memory-read' },
  { id: 'memory-tasks', skill: 'Memory', text: 'quiz.q.memory-tasks' },
  { id: 'flex-switch', skill: 'Flexibility', text: 'quiz.q.flex-switch' },
  { id: 'flex-multi', skill: 'Flexibility', text: 'quiz.q.flex-multi' },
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
