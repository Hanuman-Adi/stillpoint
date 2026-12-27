// Offline research notes shown on /research and in each game's info overlay.
export const RESEARCH_DISCLAIMER =
  'You can improve at these tasks with practice. Wider real-life benefit is not proven. Not medical advice.'

export const RESEARCH_SECTIONS = [
  {
    id: 'colour-focus',
    title: 'Colour Focus',
    paragraphs: [
      'Colour Focus is based on the Stroop task (J. R. Stroop, 1935).',
      'In the game, you name the ink colour of a word while ignoring what the word says.',
    ],
  },
  {
    id: 'pattern-recall',
    title: 'Pattern Recall',
    paragraphs: [
      'Pattern Recall is similar to the Corsi block memory task.',
      'You watch a sequence of tiles flash, then tap the tiles in the same order.',
    ],
  },
  {
    id: 'calm-math',
    title: 'Calm Math Sprint',
    paragraphs: [
      'Calm Math Sprint is mental arithmetic practice.',
      'You solve short sums and choose the answer that fits.',
    ],
  },
  {
    id: 'tower-streams',
    title: 'Tower Streams',
    paragraphs: [
      'Tower Streams is planning and decision practice.',
      'You choose paths and where to send troops as the island changes.',
    ],
  },
  {
    id: 'breathing',
    title: 'Breathing',
    paragraphs: [
      'Fincham et al., 2023, Scientific Reports, studied breathwork and stress.',
      'Our short pause was not tested.',
    ],
  },
]

export function researchSection(id) {
  return RESEARCH_SECTIONS.find((section) => section.id === id) ?? null
}
