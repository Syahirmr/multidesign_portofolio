# AGENTS.md — Syahir Portfolio Execution Rules
- Source of truth: always read `DESIGN_SPEC.md` before modifying UI, shaders, 3D, or copy.
- Skills available: use installed `threejs-scroll`, `threejs-shaders`, `threejs-lighting`, and `ui-animation` when working in their domains. Never install additional skills without user approval.
- Language: Full Concise Technical English ONLY. Single Daylight Editorial palette (`#D8D8D6`, `#141413`, `#D96B27`).
- Token hygiene: NEVER read `node_modules/`, `package-lock.json`, `dist/`, `.astro/`.
- State split:
  * `src/stores/appStore.ts` (`nanostores`): ONLY discrete UI state (`activeChapter`, `activeProject`).
  * `src/stores/scrollState.ts`: plain mutable object for per-frame scroll & camera progress read in `useFrame`.
- Single ticker: drive Lenis exclusively via `gsap.ticker` (`lagSmoothing(0)`) synced with `ScrollTrigger.update`.
- WebGL discipline: pause Hero WebGL via `IntersectionObserver` when scrolled past `#hero` so Hero and 3D Stage never fight for GPU resources.
- Report rule: max 15 lines; never dump full file contents in chat.
