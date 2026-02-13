# Copilot Instructions for Chess Project

This project uses **Bun** as the runtime (not Node.js/npm/pnpm). All commands must use `bun`.

## Key Commands
- Install dependencies: `bun install`
- Start dev server: `bun dev`
- Build for production: `bun start`

## Architecture
- **Frontend**: React components in `src/` (e.g., `Board.tsx`, `App.tsx`)
- **Game Logic**: Centralized in `Board.tsx` with utility functions in `boardUtils.ts`
- **Entry Point**: `src/index.ts` (TypeScript entry)

## Conventions
- Use `.tsx` for React components
- All dependencies managed via Bun (no `package.json` commands)
- Avoid `npm`/`yarn` commands; use `bun` exclusively
- Data flow: `Board` component manages state, `boardUtils` handles game rules

## Examples
- To add a new move handler, modify `Board.tsx` and reference `boardUtils` for validation.
- New components should follow the structure of `Board.tsx` and `APITester.tsx.`

Ensure all edits use `bun` commands and respect the TypeScript/React structure.