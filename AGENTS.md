# AGENTS.md — Syahir Portfolio Execution Rules
- Source of truth: always read `DESIGN_SPEC.md` before modifying UI, assets, or copy.
- Token hygiene: NEVER read `node_modules/`, `package-lock.json`, `dist/`, `.astro/`, or backup HTML files.
- State rule: `src/stores/appStore.ts` (`nanostores`) holds ONLY discrete state (`mode`, `locale`, `activeChapter`). Never push per-frame scroll progress into stores.
- Media rule: zero external Lumora/`api.getlayers.ai` URLs. All production media lives in `public/`. Raw user inputs live in `raw-assets/` (gitignored).
- Ticker rule (Phase 2+): drive Lenis exclusively via `gsap.ticker` with `lagSmoothing(0)`; no competing `requestAnimationFrame` loops.
- Report rule: never dump full file contents in chat; return concise diff summary, build/grep verification, and `git status --short`.
