# Keep documentation screenshots up to date with Playwright

ProjectHub is a sample project tracker with a React app and a Docusaurus guide. Change the interface, watch the guide fall behind, then run one command to refresh five screenshots.

## Run the example

Use Node.js 24 and npm. The `walkthrough` branch starts with the original list view. The `main` branch shows the finished redesign.

```sh
git clone --branch walkthrough https://github.com/emminextechdocs/playwright-docs-screenshots.git
cd playwright-docs-screenshots
npm ci
npx playwright install --only-shell chromium
npm run dev
```

Open [ProjectHub](http://127.0.0.1:5173/) and the [Quickstart](http://127.0.0.1:3000/) in separate tabs. Leave the servers running. The app saves sample data in the current browser profile. A private window starts with the original six projects.

## Reproduce the mismatch

In a second terminal in the same directory, run each command separately.

1. Run `npm run demo:reset` to get the original blue list and matching screenshots. Skip this step on a fresh checkout of `walkthrough`.
2. Run `npm run demo:redesign`. Reload Projects and the Quickstart. The app now has illustrated cards. The guide still shows the blue list.
3. Run `npm run docs:screenshots`. Reload the guide and inspect the dashboard, project form, empty project, assigned task and settings form. Select any image to open it at full size.
4. Run `git diff --stat` to see which files changed.

The design commands change [the interface configuration](app/design.json). They leave your browser's saved projects alone.

## Find a change that needs a writer

Run `npm run demo:rename`, then run `npm run docs:screenshots` again. Expect a nonzero exit. Playwright looks for **Create project**, the label used in [the guide](guide/docs/create.mdx). The app now says **New workspace**. The previous images stay in place.

Check with the product team whether a workspace and a project mean the same thing. If the rename is intentional, revise the affected instructions, accessible names in the script and image descriptions together. For this example, run `npm run demo:fix` to restore **Create project** and refresh the five images.

## How the capture works

[The Playwright script](scripts/screenshots.mjs) starts a separate Vite server and a fresh Chromium session in light mode. It sets a fixed viewport, waits for fonts, and checks visible results as it works through the guide. The session never uses your saved project data.

Each capture goes into a temporary directory. Only after every step succeeds does the script replace the PNGs in [the guide's screenshot folder](guide/static/screenshots). The MDX pages keep the same image paths. Review the images and prose together before committing. Fonts and native date controls can vary across operating systems.

Run `npm run build` to build both sites. The [GitHub Actions workflow](.github/workflows/screenshots.yml) runs the capture and build, then uploads the PNGs as a review artifact. It has read-only repository access and makes no commits.
