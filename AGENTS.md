# AGENTS.md — Syahir Portfolio Execution Rules
- Source of truth: read `DESIGN_SPEC.md` before modifying UI, motion, or copy.
- Skills installed: consult `gsap-scrolltrigger`, `gsap-performance`, and `emil-design-eng` (plus `threejs-shaders` only if touching `heroWipeShader.ts`). Never install extra skills or packages without user approval.
- Zero 3D-engine bloat: pure Astro + Lenis + GSAP + `nanostores` + existing standalone WebGL2 Hero shader. Do NOT re-add Three.js or React.
- 120fps & Silent Fan law:
  * Single Lenis + GSAP ticker (`gsap.ticker` with `lagSmoothing(0)`).
  * Every rAF loop (Hero shader, 3D card tilt, magnetic buttons) MUST auto-sleep to 0 CPU/GPU when idle or offscreen.
  * Use frame-rate independent damping (`1 - Math.exp(-lambda * dt)`), never frame-dependent `lerp(a, b, 0.1)`.
- Token hygiene: NEVER read `node_modules/`, `package-lock.json`, `dist/`, `.astro/`.
- Report rule: max 15 lines; never dump full file contents in chat.
