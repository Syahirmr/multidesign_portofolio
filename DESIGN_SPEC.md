# DESIGN_SPEC.md — Syahir Mohamad Ramdhan Portfolio ("Inside the Machine")

## 1. Identity, Language & Audience
- Owner: Syahir Mohamad Ramdhan (Informatics Engineering, Bandung, Indonesia)
- Positioning: Software Engineer — AI/RAG Systems & Workflow Automation
- Audience: Hybrid — Tech Recruiters / Engineering Managers (primary) & Freelance / Gumroad Buyers (secondary)
- Links: GitHub (`https://github.com/Syahirmr`), Gumroad (`https://stackwithhere.gumroad.com`)
- Language: Full Concise Technical English ONLY (`lang="en"`).
- Clock: 24-hour WIB (`Asia/Jakarta`, `HH:mm — DD MMM YYYY WIB`) via `Intl.DateTimeFormat`.

## 2. Unified Daylight Editorial System (Zero Dark Mode / Zero Blueprint Toggle)
- Single continuous daylight atmosphere across ALL chapters (NO abrupt light -> dark -> light cuts):
  * Surface: `#D8D8D6` | Elevated Card: `#F4F4F2` | Primary Ink: `#141413` | Muted Ink: `#575753` | Technical Accent: `#D96B27`
  * 3D Studio Materials: Matte architectural clay, anodized graphite, brushed satin aluminum, optical glass, single burnt-orange `#D96B27` accent, studio softbox/HDRI lighting (`Poly Haven CC0` or procedural `<Environment>` + `<Lightformer>`).
- Hard Bans (Anti-AI-Slop):
  * NO Blueprint/dark-mode toggle, NO purple/cyan/indigo AI gradients, NO neon bloom spam, NO card-soup grids, NO repetitive desktop monitors on a flat box desk, NO primitive box/sphere humanoids.

## 3. Chapter 01 — Hero: Condensation Glass Wipe Shader
- Inputs (pixel-aligned 1376x774 with identical alpha):
  * Base: `/images/hero-studio.webp` (Human monochrome editorial)
  * Reveal: `/images/hero-android.webp` (AI-Android titanium editorial)
- Visual & Interaction Contract:
  * **Default Human Portrait = 100% CRISP (ZERO blur/fog across unhovered portrait).**
  * **Resting Cursor Reveal:** When pointer stops over portrait, AI-Android stays cleanly revealed with steady intensity (zero flicker, zero auto-disappear while hovering). Smoothly closes on `pointerleave`.
  * **Moving Cursor Trail:** Low-res WebGL2 ping-pong FBO flowmap records pointer velocity (damping ~0.10), elongating trails on fast movement; vacated areas organically re-condense/heal over ~1.8s.
  * **Boundary Ring Only:** 2D FBM organic noise, subtle 1–2px UV liquid refraction, and ultra-thin `#D96B27` transition rim live ONLY on the narrow active boundary ring between Human and Android.
  * **Single-Shader Alpha Composite:** Blend RGB inside one fragment shader using shared alpha mask so hair edges have zero dark halo or double silhouette on `#D8D8D6`.
  * **Mobile & Fallback:** Touch wipe (`touch-action: pan-y`) + **Reveal Android** button triggering a smooth organic wave sweep across the portrait. Clean fallback on WebGL failure or `prefers-reduced-motion: reduce`.
  * **GPU Lifecycle:** Cap `dpr` max 2; MUST pause Hero render loop via `IntersectionObserver` when `#hero` exits viewport and when `document.hidden`; dispose all FBOs/textures on unmount.
- Hero Scroll Exit Guardrail (Step 2): Cap portrait zoom at **1.35x–1.45x max** (prevents 2D pixelation) before triggering a 3D mechanical iris aperture transition into Chapter 02.

## 4. Chapters 02–04 — "Inside the Machine" 3D Journey (Step 2 & Step 3)
- **02 — Mind:** Camera passes through a precision 3D mechanical iris into an exploded-view architectural mechanism orbiting while presenting core engineering capabilities.
- **03 — Creation (Scalable to 10+ Projects):** Camera dives along a cinematic spline (`CatmullRomCurve3`) with subtle FOV breathing, orbital angles, and smooth reading pauses (never static 49% dead holds). Only active project + 2 neighbors render; 1 active video/preview plays at a time.
  * Each project in `src/data/projects.ts` selects a reusable architectural 3D preset via `archetype`:
    - `topography` (SiagaBanjir — relief topography + water level simulation)
    - `pipeline` (n8n Production Guardrails — automated document/node routing mechanism)
    - `dial` (Gawean — mechanical task progression dial)
    - `network` (Kapita Selekta AI Agent — kinetic node-graph structure)
    - `layers` (Remotion / 3D Lab — layered animation frame installation)
  * Adding projects 6–10 requires ONLY appending entries to `projects.ts` using these reusable archetypes.
- **04 — Human Again:** Camera pulls back, architectural components converge into a calm silhouette, transitioning cleanly into editorial Contact / GitHub / Gumroad.
- Performance Budget: Desktop 60fps, mobile adaptive 30–60fps with automatic detail scaling (`dpr` cap, draw-call discipline, single Lenis + GSAP `gsap.ticker` with `lagSmoothing(0)`).
