import { chromium, expect } from '@playwright/test';
import { createServer } from 'vite';
import { mkdir, mkdtemp, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';

const output = 'guide/static/screenshots';
const staging = await mkdtemp('.screenshot-');
const files = [];
const server = await createServer({
  root: 'app',
  cacheDir: '../node_modules/.vite-capture',
  server: { host: '127.0.0.1', port: 5180, hmr: false, open: false },
});
let browser;

async function capture(name, region) {
  const file = name + '.png';
  await region.screenshot({
    path: join(staging, file),
    animations: 'disabled',
    scale: 'css',
    // Extend the sidebar for full-page shots and crop forms without backdrop corners.
    style: `
      .shell { position: relative; }
      aside { position: absolute; }
      dialog { border-radius: 0 !important; }
    `,
  });
  files.push(file);
  console.log('Captured', file);
}

async function walkThrough(page) {
  await page.goto(server.resolvedUrls.local[0]);
  await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.getByRole('article')).toHaveCount(6);
  await capture('dashboard', page.locator('.shell'));

  // Use the label from the guide. A rename should trigger an editorial review.
  await page.getByRole('button', { name: 'Create project', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Project name').fill('Spring release');
  await dialog
    .getByLabel('Description')
    .fill('Prepare the launch notes and update the product guides.');
  await dialog.getByLabel('Due date').fill('2027-03-15');
  await dialog.getByRole('button', { name: 'Violet' }).click();
  await capture('create-project', dialog);
  await dialog.getByRole('button', { name: 'Create project' }).click();
  await expect(page.getByRole('heading', { name: 'Spring release' })).toBeVisible();
  await expect(page.getByText('No tasks yet')).toBeVisible();
  await capture('project', page.locator('.content'));

  await page.getByRole('button', { name: 'Add task' }).click();
  await dialog.getByLabel('Task name').fill('Review release notes');
  await dialog.getByLabel('Assignee').selectOption({ label: 'Amina Bello' });
  await dialog.getByRole('button', { name: 'Add task' }).click();
  await expect(page.getByRole('checkbox', { name: 'Review release notes' })).toBeVisible();
  await capture('tasks', page.locator('.content'));

  await page.getByRole('button', { name: 'Project settings' }).click();
  await expect(dialog.getByLabel('Project name')).toHaveValue('Spring release');
  await capture('settings', dialog);
}

try {
  await server.listen();
  browser = await chromium.launch(process.env.USE_CHROME ? { channel: 'chrome' } : {});
  const page = await browser.newPage({
    viewport: { width: 1280, height: 840 },
    colorScheme: 'light',
    locale: 'en-US',
    timezoneId: 'UTC',
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(7000);
  try {
    await walkThrough(page);
  } catch (error) {
    console.error('Capture stopped. The previous screenshots are unchanged.');
    console.error('Compare the failed step with the app and the written guide.');
    throw error;
  }
  // Keep the last complete set if a documented step stops working.
  await mkdir(output, { recursive: true });
  for (const file of files) await rename(join(staging, file), join(output, file));
  console.log(
    'Updated',
    files.length,
    'screenshots. Review the images and the written steps together.',
  );
} finally {
  await browser?.close();
  await server.close();
  await rm(staging, { recursive: true, force: true });
}
