# DESIGN_SPEC.md — Syahir Mohamad Ramdhan Portfolio (Spatial 3D Editorial — 120fps)

## 1. Identity, Language & Audience
- Owner: Syahir Mohamad Ramdhan (Informatics Engineering, Bandung, Indonesia)
- Positioning: Software Engineer — AI/RAG Systems & Workflow Automation
- Audience: Tech Recruiters / Engineering Managers (primary) & Freelance / Gumroad Buyers (secondary)
- Links: GitHub (`https://github.com/Syahirmr`), Gumroad (`https://stackwithhere.gumroad.com`)
- Language: Full Concise Technical English ONLY (`lang="en"`).
- Clock: 24-hour WIB (`Asia/Jakarta`, `HH:mm — DD MMM YYYY WIB`) via `Intl.DateTimeFormat`.

## 2. Core Architecture & Performance Contract (120fps / Silent Fan)
- Stack: Pure Astro + TypeScript + Lenis + GSAP ScrollTrigger + `nanostores` (ZERO Three.js, ZERO React runtime).
- Target Bundle: Ultra-light static output ready for free Vercel deploy (zero Vite >500 kB chunk warnings).
- Unified Daylight Editorial Palette (single continuous atmosphere, NO dark mode toggle):
  * Surface: `#D8D8D6` | Elevated Card: `#F4F4F2` | Subtle Border: `rgba(20, 20, 19, 0.10)`
  * Primary Ink: `#141413` | Muted Ink: `#575753` | Technical Accent: `#D96B27`
- Compositor-Only Motion Law:
  * Animate ONLY `transform` (`translate3d`, `scale`, `rotateX`, `rotateY`) and `opacity`/`clip-path`. Never animate layout properties (`top`, `left`, `width`, `height`, `box-shadow` per frame).
  * Frame-rate independent spring/damping physics (works identically at 60Hz, 120Hz, and 144Hz).
  * All hover-dependent 3D tilt, specular lighting, and magnetic pulls MUST be guarded by `@media (hover: hover) and (pointer: fine)` and disabled cleanly on touch devices & `prefers-reduced-motion: reduce`.

## 3. Chapter Choreography & Spatial Depth (No Heavy PBR Models)
- **01 — Hero (`#hero`):**
  * Keep approved WebGL2 Condensation Glass Wipe shader (`hero-studio.webp` -> `hero-android.webp`, resting reveal + organic healing).
  * **CRITICAL Auto-Sleep Idle:** Stop `requestAnimationFrame` completely (0% GPU) whenever pointer is stationary > 500ms AND trail/mask values settle to epsilon, OR when `#hero` is offscreen (`IntersectionObserver`) / tab hidden. Wake instantaneously on `pointermove` / `pointerenter` / `resize` / mobile reveal wave.
  * **Scroll Exit (Z-Depth Parallax):** Pure compositor Z-depth separation on scroll — portrait scales smoothly (max `1.22x`) while giant `SYAHIR` watermark and left editorial copy separate along depth planes with Lenis + GSAP ScrollTrigger.
- **02 — Craft & Capabilities (`#workbench`):**
  * Clean editorial engineering breakdown (AI/RAG Systems, Workflow Automation, Mobile & Full-Stack) with crisp typographic reveal (`clip-path` / `translate3d` scrubbed or eased via `emil-design-eng` principles — NO generic pulsing dots or AI slop cards).
- **03 — Selected Work (`#projects` — Scalable to 10+ Projects):**
  * Data-driven from `src/data/projects.ts` (start with 3 real projects: `SiagaBanjir`, `n8n Production Guardrails`, `Gawean`; adding projects 4–10 requires only appending to `projects.ts`).
  * **Spatial 3D Interactive Cards:** Each project stage uses CSS 3D perspective (`perspective(1100px)`, `transform-style: preserve-3d`), damped cursor `rotateX`/`rotateY` tilt (subtle, ~5–7 deg max so text stays razor-sharp), moving studio **cursor specular highlight** (`radial-gradient` driven by CSS vars `--mx`/`--my` updated via rAF ONLY while hovered), and layered `translateZ` depth between visual preview and floating metric chips.
  * **Real UI Screenshot Slot (`imageSrc?: string`):** If `/images/projects/<slug>.webp` exists, display it inside the tilted frame; if omitted, render a clean, project-authentic architectural UI preview (e.g., RAG citation interface for SiagaBanjir, node flow schematic for n8n, mobile task card for Gawean — NEVER hardware/floodplain models or black Remotion modal popups).
  * **Scroll Depth Pacing:** Smooth GSAP ScrollTrigger Z-depth entrance & subtle scale/perspective settle per project row (no static dead holds, no abrupt color cuts).
- **04 — Contact (`#contact`):**
  * Calm editorial sign-off with subtle magnetic CTA buttons (GitHub, Gumroad, Email/Contact modal).

## 4. Anti-AI-Slop Hard Bans
- ZERO purple/cyan gradients, ZERO neon bloom, ZERO pulsing status dots, ZERO `ease-in` enter animations, ZERO `scale(0)` pop-ins, ZERO hover-scale spam on every element, ZERO Watch Preview black modal.
