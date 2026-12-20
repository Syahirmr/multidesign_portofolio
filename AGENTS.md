# AGENTS.md — Syahir Portfolio Execution Rules
- Source of truth: read `DESIGN_SPEC.md` before modifying UI, 3D, or assets.
- Language: Full Concise Technical English ONLY. Do not reintroduce i18n/locale toggles.
- Token hygiene: NEVER read `node_modules/`, `package-lock.json`, `dist/`, `.astro/`.
- State split:
  * `src/stores/appStore.ts` (`nanostores`): ONLY discrete UI state (`mode`, `activeChapter`, `activeProject`).
  * `src/stores/scrollState.ts`: plain mutable object for continuous per-frame scroll progress read by R3F `useFrame`.
- Single ticker: Lenis MUST be driven exclusively by `gsap.ticker` (`lagSmoothing(0)`) synced with `ScrollTrigger.update`.
- 3D guardrails: React 19 + `@react-three/fiber@^9` + `@react-three/drei@^10`. Never build primitive box/sphere humanoids; keep `/models/avatar.glb` loader slot ready with clean fallback marker.
- Repo hygiene: delete unused/orphaned template files not imported by the app.
- Report rule: max 15 lines; never dump full file contents in chat.
