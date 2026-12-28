// Offline research notes shown on /research and in each game's info overlay.
// Copy lives in translations.js under these keys.
export const RESEARCH_DISCLAIMER_KEY = 'research.disclaimer'

export const RESEARCH_SECTIONS = [
  {
    id: 'colour-focus',
    titleKey: 'research.colour-focus.title',
    paragraphKeys: ['research.colour-focus.0', 'research.colour-focus.1'],
  },
  {
    id: 'pattern-recall',
    titleKey: 'research.pattern-recall.title',
    paragraphKeys: ['research.pattern-recall.0', 'research.pattern-recall.1'],
  },
  {
    id: 'calm-math',
    titleKey: 'research.calm-math.title',
    paragraphKeys: ['research.calm-math.0', 'research.calm-math.1'],
  },
  {
    id: 'tower-streams',
    titleKey: 'research.tower-streams.title',
    paragraphKeys: ['research.tower-streams.0', 'research.tower-streams.1'],
  },
  {
    id: 'breathing',
    titleKey: 'research.breathing.title',
    paragraphKeys: ['research.breathing.0', 'research.breathing.1'],
  },
]

export function researchSection(id) {
  return RESEARCH_SECTIONS.find((section) => section.id === id) ?? null
}
