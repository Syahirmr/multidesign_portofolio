# DESIGN_SPEC.md — Syahir Mohamad Ramdhan Portfolio

## Identity and audience

- Syahir Mohamad Ramdhan, software engineer in Bandung, Indonesia.
- AI retrieval systems and workflow automation for engineering teams.
- Concise technical English only. Use WIB for the local clock.

## Visual direction

- One editorial palette throughout. Light stone for the portrait and contact, graphite for the gallery, copper for accents.
- No theme switch, neon effects, template copy or primitive humanoid figures.
- Hero pairs the owner's portrait with a registered titanium Android cutout. Hover paints the Android beneath the portrait. A button provides the same reveal on touch and keyboard. Scroll pushes into the portrait before the gallery.
- Render the shared alpha master pair from `raw-assets/hero-studio-polished.png` and `raw-assets/hero-studio-polished_2.jpeg` into `public/images/hero-studio.webp` and `public/images/hero-android.webp`.

## Scroll sequence

- **Hero** introduces the engineer. Scroll brings the portrait closer while the type and the frame move at different speeds.
- **Workbench** moves from a high wide shot to the desk. The monitor descends onto its stand during the approach.
- **Projects** gives each entry a stop and a screen. The camera moves between the stops and holds the view for reading. The project index skips directly to any entry. The length of the gallery follows `src/data/projects.ts`.
- **Contact** closes the gallery with links to GitHub and Gumroad.
- Reduced motion, unavailable WebGL, low-end hardware, and data saving use the same project index and editorial copy in 2D.

## Project catalog and media

- SiagaBanjir, n8n Production Guardrails and Gawean have six-second Remotion overviews derived from their project data. Kapita Selekta AI Agent and Remotion / 3D Lab are experiments. Add links, results or previews when supplied.
- Render previews with `npm run render:previews`. The site loads local MP4s and plays only the active monitor while visible. Missing videos retain their static project displays.
- Place a GLB at `public/models/avatar.glb` for the Workbench pedestal. The loader fits the model to the pedestal and plays a named idle animation when one exists. For Draco compressed models, also place the decoder distribution under `public/draco/`. The calibration marker covers missing and invalid assets.
- Drive Lenis, the 2D portrait mask and the R3F frame loop from the GSAP ticker. Continuous scroll and pointer values live outside Nano Stores. Cap device pixel ratio and stop rendering the isolated scene offscreen.
