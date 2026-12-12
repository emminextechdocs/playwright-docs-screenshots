export const team = [
  { name: 'Maya Chen', initials: 'MC', color: '#d9ede6' },
  { name: 'Sam Rivera', initials: 'SR', color: '#ffdfca' },
  { name: 'Amina Bello', initials: 'AB', color: '#e4dafa' },
  { name: 'Noah Kim', initials: 'NK', color: '#d6e6ff' },
  { name: 'Dev Patel', initials: 'DP', color: '#ffedb9' },
];

const seeds = [
  [
    'Website refresh',
    'Launch the new marketing site and migrate the blog.',
    '2027-01-14',
    4,
    [
      'Audit landing pages',
      'Outline site navigation',
      'Review new layouts',
      'Migrate posts',
      'Check links',
      'Publish site',
    ],
  ],
  [
    'Mobile onboarding',
    'Shorten the path from sign-up to a first project.',
    '2027-01-21',
    2,
    ['Map the flow', 'Review copy', 'Test the prototype', 'Record feedback', 'Ship onboarding'],
  ],
  [
    'Design system',
    'Build a shared library of accessible components.',
    '2027-02-05',
    3,
    [
      'Define tokens',
      'Create typography scale',
      'Document buttons',
      'Test focus states',
      'Publish components',
    ],
  ],
  [
    'Developer portal',
    'Bring guides, examples and release notes together.',
    '2027-02-12',
    1,
    ['Plan navigation', 'Write a quickstart', 'Add examples', 'Review search'],
  ],
  [
    'Research library',
    'Organize interview notes and customer insights.',
    '2027-02-19',
    0,
    ['Collect notes', 'Tag interviews', 'Share research'],
  ],
  [
    'Brand guidelines',
    'Document our typography, colors and visual identity.',
    '2026-12-04',
    4,
    ['Pick a typeface', 'Select colors', 'Review logo usage', 'Publish guide'],
  ],
];

export const projects = seeds.map(([name, description, date, done, titles], index) => ({
  id: String(index + 1),
  name,
  description,
  date,
  cover: index,
  starred: index < 2,
  tasks: titles.map((title, i) => ({ title, done: i < done, owner: (index + i) % 5 })),
}));

export function stats(project) {
  const total = project.tasks.length;
  const done = project.tasks.filter((task) => task.done).length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  let status = 'In progress';
  if (!done) status = 'Planned';
  if (total && done === total) status = 'Completed';
  return { done, total, percent, status };
}
