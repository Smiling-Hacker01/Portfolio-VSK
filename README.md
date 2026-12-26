# Vishal Singh Kushwaha: portfolio

A static site built with React, React Router, TypeScript, Tailwind CSS and Vite. Every page is rendered to HTML at build time.

## Commands

Requires Node 22 or later.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build in `build/client` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type check |
| `npm run lint` | Lint |
| `npm test` | Browser tests against the production build (build first; uses installed Chrome) |

## Editing content

- `src/content/profile.ts`: name, introduction, links. Set `email` to show it in the contact section.
- `src/content/experience.ts`: roles.
- `src/content/projects/`: one file per case study, ordered in `index.ts`. A project is built only when `approvedToPublish` is `true`.

Colours, type and spacing are defined in `src/styles/app.css`.

## Deployment

Vercel builds the site using `vercel.json`. Unknown addresses return `404.html`.

## Previous site

`src/App.tsx`, `src/main.tsx`, `index.html`, `src/data`, `src/hooks`, `src/types`, `src/utils` and the component folders other than `src/components/site` belong to the previous version. They are not built on this branch and will be deleted at launch.
