<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# PixelMart UI
Stack: Next.js App Router, TypeScript, Tailwind, shadcn/ui.

## Code
- API calls only in src/lib/api, relative /api URLs.
- Reuse shadcn components; one button and heading style.
- Equal card sizes, mobile first, X logo.
- Data pages need loading, error and empty states.
- No dummy data. No server code. Secrets only in .env.local.

## Workflow (every task)
1. Read only the files needed.
2. Do only the requested task.
3. npm run build. If it fails, fix before committing.
4. Check that every point in the prompt is done.
5. git add only the files you changed (never .env* or node_modules).
6. git commit -m "feat(client): <short description>" (fix or docs when that fits). Do not push.
7. Reply in max 3 lines.
