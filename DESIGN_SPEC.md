# Syahir Mohamad Ramdhan — Portfolio design specification

**Approved blueprint for implementation.** Use `raw-assets/_content-pack.md` as the verified source for case copy, links, metrics and credential metadata. Use `PORTFOLIO_INVENTORY.md` for provenance. Keep both documents and all raw assets private. Paths below describe the intended build.

## 1. Identity and art direction

- **Software Engineer — AI Systems & Privacy** · Informatics Engineering · Bandung, Indonesia. Prioritize technical recruiters and engineering managers, followed by freelance clients and product buyers.
- Keep the Hero concise. Use technical English throughout (`lang="en"`). Retain the 24-hour WIB clock via `Intl.DateTimeFormat`, `Asia/Jakarta`, `BDG · HH:mm WIB`.
- Continuous Daylight Editorial surface `#D8D8D6`, primary ink `#141413`, muted ink `#575753`, elevated figures `#F4F4F2`, hairlines `rgba(20,20,19,0.10)`. Reserve `#D96B27` for rim, active rules, comparison handle and punctuation. Keep small text in ink.
- Existing sans and monospace stack. Align titles, captions and dividers on 12 columns with 5vw gutters, collapsing to four columns and 20px gutters on phones. Cap editorial content width at `1480px` (`--max-w`) on wide displays (1920×1080) while keeping full-bleed backdrops edge-to-edge. Limit prose to 65ch. Use whitespace between chapters and thin rules within lists. No repeated card shells, tag clouds, dark interludes, neon gradients, pulsing dots, counters or preview modals.

## 2. Routes and components

### Home · `src/pages/index.astro`

**Spatial stages.** Keep the portrait and two-beat Story Bridge on their own desktop track (192svh travel). Preserve the ≤1.2× dive, Android WebP crossfade, light veil and immediate WebGL sleep during scroll. Let the complete thesis scroll away naturally into Selected work.

Compose `Layout.astro`, skip link, `Header.astro` with `NavMenu.astro`, the following sections and `ContactModal.astro`. The header adds `#credentials` between Projects and Contact. Keep the four Hero switcher targets: `#hero` (brand), `#workbench`, `#projects`, `#contact`. Support direct links to secondary anchors without expanding the navigation. Keep sticky-header offsets, browser history, visible focus and native anchor fallbacks.

| Component and anchor | Reading order and action |
| --- | --- |
| `Hero.astro` · `#hero` | Name, positioning, subcopy, “View selected work” to `#projects`, approved portrait and Reveal Android control. Strongest motion moment. |
| `Capabilities.astro` · `#workbench` | 2-Beat Story Bridge inside the opening camera (no extra track length): Beat 1 shows `Bandung · Informatics · AI Systems & Privacy` with a sharp identity sentence; Beat 2 reveals a 3-node horizontal progression (`Mobile & UCD` → `Applied ML & Privacy` → `Audited RAG & Automation`, optional journey photo slots) resolving into the thesis before SiagaBanjir. |
| `Projects.astro` + `ProjectRow.astro` · `#projects` | Sticky Depth Deck with five real folios. Keep the project index, natural anchors, title, short hook, dominant result and View case link beside the artwork or COCO comparison. Load the FLIP sheet and case stage on the first case request. |
| `Archive.astro` · `#archive` | Compact editorial ledger with five indexed rows and floating previews for available media. Play video on request only. |
| `About.astro` · `#about` | One compact profile line and optional CV. |
| `Credentials.astro` · `#credentials` | Fan eight real first-page WebPs in perspective. Filter with batched FLIP measurements and Web Animations. At ≥900px dive into the selected print or gather the stack, hold 100ms and re-deal to a 4×2 vault. In inspection, keep the filtered prints fixed on one plane. Move only the camera, easing out to 89.5% and back to 100% on the next print. Support arrows, swipe at 100%, manual zoom and pan. Close or Escape returns to the last print before resuming Lenis. Small screens use a shorter dive and an instant vault. Reduced motion is immediate. No PDF payloads, fabricated seals or source filenames. |
| `Journey.astro` · `#journey` | Floating Field Slips between Credentials and Contact. Only render approved entries with available images. Use warm archival paper, original proportions, moment, year, location and a dashed note of at most 12 words. |
| `Footer.astro` · `#contact` | Quiet sign-off with Contact, [GitHub](https://github.com/Syahirmr), [Gumroad](https://stackwithhere.gumroad.com) and Back to top. Keep the accessible contact dialog. Share optional `ResumeLink.astro` between About and Contact. |

### Case studies · `src/pages/work/[slug].astro`

Generate exactly five pages through `getStaticPaths()` over flagship records only. Compose shared `Layout.astro`, `Header.astro` with home-prefixed anchors, `CaseStudy.astro`, `CaseNav.astro` within the closing beat and footer. Give each a unique title, description and canonical URL. Support direct entry, Back, `/#projects` and next case in order, ending at Contact. Load Hero assets and home chapter scripts only on Home.

Enhance ordinary case links on Home with a native modal FLIP sheet. Fetch only the selected static route, import its article and case navigation, and delegate range input. Stop Lenis while the dialog scrolls independently. Trap focus and preserve Home scroll, focus and title across Next, Close, Escape and browser history. Keep direct links, reloads and fetch fallback on static routes.

Use plain chapter names and thin progress rails. A top-hinged 1400px perspective panel opens the certificates and case stage. From 900px a stationary viewport including the header holds four scroll-linked scenes with a clickable rail. Start with the artifact, year, category and one scoped result. On smaller screens, without JS or with reduced motion use a vertical reading flow. Follow with an annotated artifact, architecture and key decision, evaluation method and baseline, limitations, stack and verified links. Document roles only where confirmed. Provide units, denominators and test conditions in readable HTML.

| Route and title | Lead evidence | Include in the case |
| --- | --- | --- |
| `/work/siagabanjir` · SiagaBanjir | 91.3% Gold Hit@4 on 21/23 retrieval-eligible questions | Separate 21/24 overall from the 30-question suite. Explain evidence gating, over-blocking and separate EV-50 results. GitHub and demo. |
| `/work/tirai` · TIRAI | 26/26 live API security and access-control scenarios passed | Purpose-bound access, unit isolation, tamper-evident logs and prototype limits including simulated donations. Live demo only. |
| `/work/coco-colorization` · COCO Colorization | PSNR 23.49 → 24.48 dB on 2,000 held-out images | Grayscale input vs V2 prediction, three-stage ablation, ambiguous colors and occasional bleeding. GitHub only. |
| `/work/agentic-campus` · Agentic Campus | 87.50% ±4.47% five-fold classifier accuracy on 200 labeled entries | Separate classification from novelty review over 1,136 abstracts. Explain duplicates and missing time metadata. GitHub and external video. |
| `/work/n8n-guardrails` · n8n Production Guardrails | Live Gmail-to-Sheets run confirmed duplicate skipping and error logging | Retry behavior, required credentials and automatic-run limits. No measured savings or sales claims. Free Starter repository and Gumroad product link. |

### Build-time data contracts · `src/data/`

- `projects.ts` exports chapters and ordered records. Common fields: `slug, tier, order, title, year, category, summary, stack[], links[{label,url}], role?, imageSrc?, imageAlt?, figures[]`. Use `flagship` or `archive`. Flagships require `problem, approach[], leadResult, evaluation[], limitations[]`. Each result has `label, value, context, baseline?`. Each figure has `kind, src, alt, caption, width, height, compareSrc?, poster?`. Resolve reusable components by media kind. The same data drives list order, routes and case navigation.
- `credentials.ts` holds `id, title, issuer, year, category, file, verificationUrl?`. Use internal slugs as IDs. Render only the eight selected originals with `python -B scripts/export-certificates.py`.
- `journey.ts` holds `id, order, src, width, height, alt, moment, location, caption, date, story?`. Omit unavailable entries and hide the photo block when empty.
- Validate unique slugs, required alt text, figure pairs and destinations during build. Keep full records in Astro frontmatter. Send only rendered markup and necessary interaction hooks to the browser.

## 3. Production assets

Ten PNGs are staged in `raw-assets/projects/` (3 TIRAI, 3 COCO, 2 n8n, 2 Diabetes XAI). Export approved derivatives offline. Check rights, consent and redaction, strip metadata and exclude private records, inbox details and client secrets. Never publish the raw folder.

**Project map.** Sources are relative to `raw-assets/projects/`. Outputs are relative to `public/images/projects/`, listed in matching order. New UI captures target 1600×900 (16:9), WebP ≤180 kB each. Retain 1280×720 originals at 16:9, ≤140 kB each. Preserve chart and diagram ratios, up to 2000px wide and ≤220 kB each. Keep labels legible. Never stretch or upscale.

| Staged source or pending capture | Exact production names |
| --- | --- |
| `01-siagabanjir/` · pending baseline vs RAG, citations, emergency override | `siagabanjir.webp`, `siagabanjir-citations.webp`, `siagabanjir-safety.webp` |
| `02-tirai/` · `fig1_architecture.png`, `fig2_crypto_flow.png`, `fig3_benchmark_latency.png` | `tirai-architecture.webp`, `tirai-crypto-flow.webp`, `tirai-latency.webp` |
| `02-tirai/` · pending dashboard, Singkap, access timeline, auditor status | `tirai.webp`, `tirai-singkap.webp`, `tirai-timeline.webp`, `tirai-audit.webp` |
| `03-coco-colorization/` · `streamlit_demo_clean.png`, `loss_curves_clean.png`, `comparison_grid_clean.png` | `coco-colorization.webp` (1902:909, ≤180 kB), `coco-loss.webp` (1352:472), `coco-ablation.webp` (1650:2661, ≤350 kB, case only) |
| `04-agentic-campus/` · pending input guard, similarity and saturation, verified proposals from the app or demo frames | `agentic-campus.webp`, `agentic-campus-similarity.webp`, `agentic-campus-proposals.webp` |
| `05-n8n-guardrails/` · `cover.png`, `post-slide-idempotency.png`, pending live routing and error log | `n8n-guardrails.webp`, `n8n-idempotency.webp`, `n8n-execution.webp`, `n8n-error-log.webp` |
| `tier2-archive/` · `screenshot_landing.png`, `screenshot_result.png` | `diabetes-xai.webp`, `diabetes-xai-result.webp` |
| Optional archive captures · storefront, catalog, document verification | `rumahwangiara.webp`, `azlan-v2.webp`, `docintegrity.webp` |

- **Loading:** reserve intrinsic dimensions and lazy-load below the fold. Preload only the studio portrait on Home. Preserve `public/images/hero-studio.webp` and `public/images/hero-android.webp`. For missing captures use an available diagram, a clearly labeled schematic based on the content pack or text alone. No mock screenshots presented as evidence.
- **COCO pair pending:** plan an offline `scripts/prepare-coco-pair.mjs` step. Prefer exporting grayscale input and V2 prediction from the same `samples/tes*.jpg` via the existing inference workflow. Alternatively crop the labeled input and V2 cells from the same row of the five-column grid, excluding gutters and titles. The 1650px grid allows at most 330px per cell before margins. Use that fallback only for a small inset. Never substitute ground truth for a prediction.
- Apply the same square crop coordinates to both aligned frames. Export `public/images/projects/coco-bw.webp` and `public/images/projects/coco-color.webp` at 1:1, ideally 960×960, ≤150 kB each. Verify equal dimensions and landmark alignment. Mount `CompareSlider.astro` only when both pass. Otherwise use the static demo.
- **Journey:** use the six approved WebPs in `public/images/journey/` in this order — `01-campus`, `03-collaboration`, `04-seminar`, `05-field`, `06-milestone`, `07-community`. Keep native aspect ratios and strip EXIF, XMP and ICC.
- **Motion Lab:** trim the 30.45 MB `promo01-final.mp4` offline to 6–10 seconds. Export `public/media/tactile-motion-lab.mp4` (9:16, 720×1280, H.264, 24–30 fps, no audio, fast start, aim ≤2 MB, hard cap 3 MB) and `public/media/tactile-motion-lab-poster.webp` (same ratio, ≤90 kB). Load on explicit Play only. Use muted inline playback with pause/replay controls. Pause offscreen or when hidden. No player runtime. Remove legacy `public/videos/` only during implementation after confirming it remains empty.
- **Optional CV:** check `public/resume/Syahir-Mohamad-Ramdhan-CV.pdf` at build time. If present, show “View CV (PDF)” in About and Contact linking to `/resume/Syahir-Mohamad-Ramdhan-CV.pdf`. Aim ≤1 MB. Otherwise omit both links entirely. Rebuild after adding or removing the public PDF.

## 4. Motion and delivery contract

- Pure static Astro, TypeScript, Lenis, GSAP ScrollTrigger, nanostores and the existing standalone WebGL2 Hero. No Three.js, React or Remotion runtime. One Lenis instance with automatic rAF disabled, one GSAP ticker with `lagSmoothing(0)`, scroll-driven ScrollTrigger updates. Scope home motion to Home. Case navigation must work without JavaScript.
- Keep the approved condensation wipe, shared alpha, organic refraction, orange rim, resting reveal and healing. Cap DPR at `1.75` on touch or `≤900px` viewports (`2` on desktop). Stop draws when settled, detach after 500 ms of stability and suspend immediately offscreen (exclude sticky header) or when hidden. Wake on pointer enter/move/down, resize, visible re-entry or Reveal Android. Preserve static fallback.
- **Cross-device animation parity.** Disable motion only on `prefers-reduced-motion: reduce`. On mobile/tablet keep Sticky Depth Deck (`+7px`/`+9px` steps, compact card heights), Story Bridge scroll reveals, Credentials 3D fan + filter FLIP + Camera Dive + Vault Gather→Re-Deal (2-col mobile, 3-col tablet, 4×2 desktop), Journey parallax/drift + swipeable FLIP Inspect (0.35× mobile / 0.55× tablet amplitude), and multi-directional case-study reveals with live reading progress.
- **Sticky Depth Deck.** At `min-height: 501px` with motion enabled, use native sticky folios (11px desktop / 9px tablet / 7px mobile steps, 20/16/14svh runway). Align bottom edges so the entire stack releases together into Archive. Scrub only the covered paper’s scale (1 → 0.94) and `.dim` overlay opacity (0 → 0.14) using batched `refreshInit` geometry reads. Keep ancestors visible or clipped, with no snap or entry curtain. Use ordinary vertical flow on very short viewports or with reduced motion.
- `spatialMotion.ts` owns tilt (1100px perspective, ±4° maximum), fixed-gradient sheen translated by `--mx/--my`, subtle figure/metric depth and ≤6px CTA pull. Use `1 - exp(-lambda * dt)` damping. Batch reads before writes. Detach motion callbacks at rest even under stationary hover. Reset on exit, blur, hidden tab, offscreen intersection or changed preference.
- **Floating Field Slips.** Lazy-load near the field. At ≥900px use a 1400px perspective, direct scroll scrub, damped hover outside scrolling and subtle drift only while visible. Disable spatial motion on smaller screens and under reduced motion. Inspect via a centered FLIP dialog with Lenis lock, arrow navigation, Escape and pointer-aware focus restoration.
- **Cursor:** retain the native pointer. Use one small, non-interactive ink label offset 14px, clamped inside the viewport, with 120–150 ms opacity feedback. “View case ↗” over linked figures, “Compare ↔” over the slider, “Play ▶” over the poster only. Hide during drag or playback. No tilt over interactive media. Keep controls outside case links, with visible actions and keyboard focus.
- Require hover, fine pointer, width above 650px and no reduced motion for hover effects. Ignore touch events on hybrids. Under reduced motion use immediate native navigation, still figures and manual playback. A labeled range input supports arrow keys and horizontal touch drag while retaining vertical page scroll. Clip the overlaid V2 prediction without resizing layout.
- **Budget:** Target ≤65 kB gzip total initial JavaScript per route including shared and inline scripts. Prior Home baseline ≈55.94 kB gzip for external scripts. Measure total before allocating headroom. Zero Vite chunk warnings above 500 kB. No initial video or PDF transfer. Target 120 fps (8.33 ms/frame) on capable hardware. Verify with frame traces and draw counts.
- **Hosting:** one portable static Astro build via `npm run build`, output `dist` for Vercel or Cloudflare Pages. Set canonical origin per deployment. Use generated HTML and normal asset URLs. No SPA rewrite, server functions, SSR adapter or provider-specific image service. Check commercial-use eligibility before selecting a free hosting plan.

## 5. Execution and acceptance

1. **Data and routes.** Create typed records, shared layout, home sections and five cases. Verify 5 flagship / 5 archive / 8 credentials, direct URLs, links, Back and absent-media/CV fallbacks. Measure initial JS on Home and cases.
2. **Assets and motion.** Prepare approved derivatives, validate COCO alignment and Motion Lab size, wire optional photos and CV. Reuse the ticker for depth and cursor. Verify zero idle draws, no offscreen playback and clean touch/reduced-motion behavior. Recheck the 65 kB ceiling.
3. **Release audit.** Require build exit 0. Test 1440×900, 1280×720 and 390×844, keyboard, touch, reduced motion, deep links, resize, hidden tabs and network requests. Require zero console errors/warnings, broken assets or horizontal overflow. Profile on a physical 120 Hz device when available and flag unverified targets. Check both static hosting targets. Installs, deployment and commits require separate approval.
