# AGENTS.md — Portafolio

Personal portfolio of Brayan Carlos Auccacusi Conde: static site with an AI-generated full-body avatar (black suit, owner's face) animated in the hero. Spanish content, green tech look (JetBrains Mono, dark). Built spec-first; the content and acceptance criteria live in `docs/spec/`.

## Stack

TypeScript (strict), Vite, React, Motion. Node 24, pnpm. Tests: Vitest (unit) and Playwright (e2e, desktop and mobile).

## Commands

- `pnpm dev`, `pnpm build`, `pnpm preview`.
- `pnpm check` runs typecheck, lint, unit tests, build, performance budget and secret scan. Run it before saying a task is done.
- `pnpm test:e2e` runs Playwright against the built site.
- `pnpm budget` enforces size limits in `scripts/presupuesto.mjs`.

## Rules (enforced by the linter, not optional)

- No comments of any kind. Rename or extract until the code explains itself.
- No `any`, no `console`, no `eval`.
- Names in Spanish for domain concepts (proyecto, experiencia, avatar).

## Product rules

- Content must be readable and navigable without animation. Avatar motion is progressive enhancement.
- Respect `prefers-reduced-motion`: show a static image instead of animation.
- Fall back to the static image on low-end devices or slow connections.
- The avatar image goes in `public/imagenes/` (WebP, under 400 KB). Personal photos used as reference stay in `referencias/` (git-ignored) and are never committed.
- No third-party trackers, external fonts or services that can fail; self-host assets.
- Motion: animate only `transform` and `opacity`; every animation must be interruptible.

## Secrets and sensitive data

- Never read, print, edit or commit `.env*` files (only `.env.example`).
- No phone, email or private data of the owner or of clients in the site. The names "Phinix SAC" and "ONG AndesSur" may appear, only with the high-level descriptions found in the CV: no internal details, contacts, data or screenshots of their systems.
- Commit messages must not describe vulnerabilities or security details.

## Git workflow

- `main` is protected by hooks: never commit or push to it. Work on a branch (`feat/`, `fix/`, `chore/`, `docs/`) and merge through a pull request.
- Conventional Commits, header up to 72 characters.
- Never use `--no-verify`, never force push, never reset away work without asking.
- `/ship` is the only path to commit and push.

## Skills to use

`design-taste-frontend`, `impeccable`, `animate`, `animation-performance`, `accessibility`, `mobile-native`, `fix-layout-shift`, `interrupt-ui`, `review-animations`.
