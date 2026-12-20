# DESIGN_SPEC.md — Syahir Mohamad Ramdhan Portfolio

## 1. Identity, Language & Audience
- Owner: Syahir Mohamad Ramdhan (Informatics Engineering, Bandung, Indonesia)
- Positioning: Software Engineer — AI/RAG Systems & Workflow Automation
- Audience: Hybrid — Tech Recruiters / Engineering Managers (primary) & Freelance / Gumroad Buyers (secondary)
- Links: GitHub (`https://github.com/Syahirmr`), Gumroad (`https://stackwithhere.gumroad.com`)
- Language: **Full Concise Technical English ONLY** (zero bilingual toggle, zero `i18n.ts`).
- Local Clock: Locked to 24-hour WIB (`Asia/Jakarta`, `HH:mm — DD MMM YYYY WIB`) via `Intl.DateTimeFormat`.

## 2. Visual System & Anti-AI-Slop Rules
- Modes: Daylight Editorial Studio (`#D8D8D6`, card `#F4F4F2`, ink `#141413`, muted `#575753`, accent `#D96B27`) <-> Dark Architectural Blueprint (`#14171C`, grid `#242A33`, card `#1C2129`, ink `#ECECE8`, muted `#9AA3B0`, accent `#E87A35`).
- Anti-FOUC: `<script is:inline>` in `Layout.astro` applies saved `data-mode` before first paint (`lang="en"`).
- Hard Bans: NO purple/cyan/indigo AI gradients, NO neon bloom/glow spam, NO card-soup grids, NO emoji spam, NO primitive humanoid figures made from boxes/spheres in Three.js, ZERO leftover Lumora strings/URLs/unused template components.

## 3. Hero Assets (`raw-assets/` -> `public/images/`)
- `raw-assets/hero-studio-polished.png` -> `public/images/hero-studio.webp` (monochrome portrait cutout).
- `raw-assets/hero-studio-polished_2.jpeg` -> `public/images/hero-blueprint.webp` (AI-android titanium portrait cutout, pixel-aligned 1:1 using shared alpha mask from studio).

## 4. Real Projects (Zero Dummy Data)
1. **01 / SiagaBanjir** — Indonesian Flood-Preparedness RAG Chatbot (54 official chunks from BNPB/BMKG/Kemenkes/CDC, 87.5% Gold Hit@4 on EVAL_30, 1.41s latency, -44.6% latency reduction).
2. **02 / n8n Production Guardrails** — Production Gmail-to-Sheets idempotent sync & dead-letter error logging ops kit (`https://stackwithhere.gumroad.com`).
3. **03 / Gawean** — Flutter & Material Design 3 gamified Android task app (`com.syahirmr.gawean`, Project Leader).

## 5. Phase 2 — 3D Storytelling Architecture (Astro React Island + Single Ticker)
- 4-Chapter Flow:
  * **01 Hero (`#hero`)**: Existing HTML5 Canvas 2D blob-mask (Human -> AI-Android) + 2.5D pointer tilt + `STUDIO | BLUEPRINT` & chapter switcher.
  * **02 Workbench (`#workbench`)**: Sticky 3D R3F canvas (`client:visible`, transparent `alpha: true`) with Z-depth camera push-in to a minimalist architectural modular workbench + engineering philosophy/stack overlay.
  * **03 Projects (`#projects`)**: Scroll-driven camera orbit & cartridge-swap choreography across the 3 real projects. Each project is a clean geometric architectural data cartridge that docks into the plinth, updating a tilted 3D monitor frame (canvas/HTML preview texture ready for Phase 3 Remotion video swap) and synced editorial metrics panel. Clicking project tabs or cartridges focuses that project directly.
  * **04 Contact (`#contact`)**: Calm editorial sign-off with GitHub, Gumroad, and Contact CTA.
- Dual-Mode 3D Materials:
  * `studio`: Matte architectural clay, anodized graphite, soft directional studio lighting, subtle contact shadows.
  * `blueprint`: Dark architectural slate with crisp technical edge wireframes (`Edges` from drei) and `#E87A35` burnt-orange active highlights.
- Phase 3 Ready Slot (`AvatarSlot.tsx`): `useGLTF` + `DRACOLoader` + `Suspense` + ErrorBoundary targeting `/models/avatar.glb`. While `/models/avatar.glb` does not exist yet, render a clean minimal architectural calibration plinth marker (NEVER a primitive box/sphere human).
- Performance & Mobile Fallback:
  * Single ticker: drive Lenis exclusively via `gsap.ticker` + `gsap.ticker.lagSmoothing(0)` synced to `ScrollTrigger.update`. Zero competing `requestAnimationFrame` loops.
  * Scroll progress (`0..1`) stored in plain mutable module `src/stores/scrollState.ts` read inside `useFrame` (NEVER in `nanostores`).
  * Cap `dpr={[1, 1.5]}` (mobile `[1, 1.25]`), disable pointer parallax on touch. Auto-fallback to crisp 2D editorial project deck when WebGL unavailable, `prefers-reduced-motion: reduce`, or low-end device (`hardwareConcurrency <= 2` / `saveData`).
