import { writeFile } from 'node:fs/promises';

const designs = {
  classic: { theme: 'classic', action: 'Create project' },
  studio: { theme: 'studio', action: 'Create project' },
  renamed: { theme: 'studio', action: 'New workspace' },
};

const design = designs[process.argv[2]];
if (!design) throw new Error('Choose classic, studio or renamed.');
await writeFile('app/design.json', JSON.stringify(design) + '\n');
console.log('ProjectHub:', design.theme, '·', design.action);
