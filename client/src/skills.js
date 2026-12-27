export const SKILLS = ['Focus', 'Patience', 'Memory']

export const SKILL_OPTIONS = [
  { name: 'Focus', description: 'I get distracted easily' },
  { name: 'Patience', description: 'I panic or get impatient' },
  { name: 'Memory', description: 'I forget things quickly' },
]

export const TROUBLE_OPTIONS = SKILL_OPTIONS.map((skill) => ({
  trouble: skill.description,
  skill: skill.name,
}))

export function skillForTrouble(trouble) {
  return TROUBLE_OPTIONS.find((option) => option.trouble === trouble)?.skill ?? null
}
