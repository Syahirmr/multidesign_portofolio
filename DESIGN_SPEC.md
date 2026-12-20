# DESIGN_SPEC.md — Syahir Mohamad Ramdhan Portfolio

## 1. Identity & Audience
- Owner: Syahir Mohamad Ramdhan (Informatics Engineering, Bandung, Indonesia)
- Positioning: Software Engineer, AI/RAG Systems & Automation Builder
- Audience: Hybrid — Primary: Tech Recruiters / Engineering Managers; Secondary: Freelance Clients & Gumroad Buyers
- Links: GitHub (`https://github.com/Syahirmr`), Gumroad (`https://stackwithhere.gumroad.com`)
- Language: Default concise Technical English (`en`) + instant zero-reload toggle to concise Indonesian (`id`).
- Clock: Locked to 24-hour WIB (`Asia/Jakarta`) via `Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false })` + `DD MMM YYYY`.

## 2. Visual System & Anti-AI-Slop Rules
- Aesthetic: Daylight Editorial Studio (default) <-> Full Dark Architectural Blueprint (`data-mode="blueprint"`).
- Color Tokens:
  * Studio Surface: `#D8D8D6` | Elevated Card: `#F4F4F2` | Primary Ink: `#141413` | Muted Ink: `#575753` | Accent: `#D96B27`
  * Blueprint Surface: `#14171C` | Technical Grid: `#242A33` | Elevated Card: `#1C2129` | Primary Ink: `#ECECE8` | Muted Ink: `#9AA3B0` | Accent: `#E87A35`
- Anti-FOUC: Inline `<script is:inline>` in `Layout.astro` `<head>` MUST read `localStorage` (`mode`, `locale`) and apply `data-mode` & `lang` before first paint.
- Hard Bans: NO purple/cyan AI gradients, NO neon glow spam, NO 5-star fake ratings, NO card-soup grids, NO leftover Lumora strings/URLs (`lumora`, `api.getlayers.ai`, `200+`, `Kaido`, `Northpeak`, `Velum`, `Brightline`, `Kovat`, `Mesa`, `DESAIN KONVERSI`).
- Hero Safe-Zones:
  * Top Navbar: Subtle frosted pill container so links stay legible over portrait in both Studio & Blueprint modes; add slight portrait headroom.
  * Left Headline Column: Hard `max-width: 38%` on desktop (`>= 1024px`) so headline NEVER overlaps portrait face (both EN and ID copy must stay compact).
  * Right Control Card: Functional `STUDIO | BLUEPRINT` switcher + Chapter quick-switcher (`01 Hero`, `02 Workbench`, `03 Projects`, `04 Contact`).
  * Giant Watermark: `SYAHIR`.

## 3. Automated Asset Pipeline (Codex-Driven)
- Phase 1 Input: User drops raw portrait in `raw-assets/me-raw.(jpg|jpeg|png|webp)`.
- Phase 1 Output: Transparent-background WebP cutouts generated into `public/images/hero-studio.webp` (crisp high-contrast B&W editorial) and `public/images/hero-blueprint.webp` (warm amber/terracotta technical scan/HUD grade). Transparent cutout is REQUIRED so portrait integrates seamlessly on both `#D8D8D6` Studio and `#14171C` Blueprint surfaces.
- Fallback: If `raw-assets/` has no portrait yet, render a clean procedural editorial silhouette/grid fallback on canvas (NEVER external URLs).

## 4. Real Projects (Zero Dummy Data)
1. **SiagaBanjir** — Indonesian Flood-Preparedness RAG Chatbot (54 official chunks from BNPB/BMKG/Kemenkes/CDC, 87.5% Gold Hit@4 on EVAL_30, 1.41s latency, -44.6% latency reduction).
2. **n8n Production Guardrails** — Production Gmail-to-Sheets idempotent sync & dead-letter error logging ops kit (`stackwithhere.gumroad.com`).
3. **Gawean** — Flutter & Material Design 3 gamified Android task app (`com.syahirmr.gawean`, Project Leader).

## 5. Architecture & Future 3D Guardrails (Phase 2–3)
- Preserve Astro + Lenis + HTML5 Canvas 2D blob-mask in Hero (add subtle CSS 2.5D pointer tilt; disabled on touch / `prefers-reduced-motion`).
- `src/stores/appStore.ts` (`nanostores`): ONLY discrete UI state (`mode`, `locale`, `activeChapter`). Never store per-frame scroll values.
- Phase 2+: Single ticker uniting Lenis + GSAP ScrollTrigger; 3D R3F scene as Astro React Island (`client:visible`); Rp 0 asset pipeline (CC0 Poly Pizza reskinned to matte clay + custom workbench/cartridges via Blender MCP, Draco/Meshopt + KTX2 < 4 MB).
