# APEX R-01 — Cinematic Automotive Experience

A premium cinematic automotive web experience built around the fictional APEX R-01 sports coupe.

APEX combines a custom 2D image-sequence hero engine with dedicated multi-angle studio photography, editorial chapter composition, interactive SVG detailing, and scroll-reactive studio lighting.

Rather than relying on real-time 3D rendering, the opening sequence uses a custom Canvas 2D engine to interpolate smoothly across a master studio plate, transitioning seamlessly into chapter-specific studio plates framed inside a continuous dark architectural environment.

> **Portfolio Concept:** APEX R-01 is a fictional vehicle created for this project. All vehicle details and material descriptions are conceptual. This project does not represent a real production vehicle or verified automotive specifications.

---

## Project Preview

**APEX R-01 — Cinematic Automotive Experience**

A single-page experience featuring:

- A frosted-glass 3-zone top navigation bar with a custom geometric `APEX` brand lockup.
- A scroll-controlled 18-keyframe Canvas 2D cinematic opening sequence.
- Four dedicated studio chapters (`Exterior Proportion`, `Engineering Architecture`, `Aerodynamic Study`, and `Night Signature`).
- Interactive subsystem focus, 3D technical spec board flip, framing/lighting toggles, and desktop Liquid Cursor inspection.
- A custom forged-wheel wipe animation revealing the APEX wordmark in the footer.

---

## Design Direction

The visual identity follows a restrained premium automotive aesthetic.

| Element | Direction |
|---|---|
| Primary background | `#050507` |
| Secondary surface | `#0B0C0F` |
| Primary text | `#F4F5F7` |
| Muted body text | `#B4BAC5` |
| Subtle technical labels | `#9CA3AF` |
| Accent | `#D91E2A` |
| Display typography | Barlow Condensed |
| Interface typography | Plus Jakarta Sans |
| Technical labels | JetBrains Mono |
| Brand identity | Custom `ApexLogo` SVG mark, wordmark & `public/favicon.svg` |

The visual language combines oversized editorial typography, multi-angle dark studio imagery, restrained crimson accents, hairline dividers, and cinematic scroll transitions.

The goal is to make each section feel like a deliberate chapter in an architectural automotive design study rather than a conventional landing page.

---

## Experience Overview

### Top Navigation (`TopBar`)

A fixed, borderless frosted-glass header on desktop (`md:bg-[#050507]/68 md:backdrop-blur-md`) organized into three balanced zones:

- Left: Custom `ApexLogo` vector mark + wordmark returning to top.
- Center: Four single-line chapter links (`Design`, `Engineering`, `Performance`, `Reveal`) with scroll-tracked active underline indicators.
- Right: `Final Study` quick-jump action on desktop and an accessible 44px mobile drawer trigger.

### Cinematic Hero (`CinematicHero`)

The opening sequence introduces the APEX R-01 through a continuous scroll-pinned Canvas 2D camera journey built from the master studio plate.

A custom renderer interpolates between 18 camera keyframes (`DESKTOP_FRAMES` and `MOBILE_FRAMES`), creating controlled shifts in framing, zoom, camera roll, specular softbox sweep, and crimson ambient bloom, followed by a lower-edge alpha dissolve (`0.86 -> 1.00`) into the shared studio atmosphere.

Four synchronized editorial captions accompany the sequence:

- `APEX R-01` (with desktop `Scroll to explore` opening cue)
- `Front Splitter` (`01 · Front Architecture`)
- `Forged Architecture` (`02 · Unsprung Poise`)
- `Rear Light Blade` (`03 · Crimson Signature`)

Desktop and mobile use independently art-directed camera profiles.

### 01. Exterior Proportion (`DesignSection`)

**Sculpted for Unbroken Air**

An orthogonal full-width lateral silhouette study backed by a dedicated side-profile studio plate (`apex_side_profile_1797442412941.jpg`).

An aligned `1600×900` inline SVG contour overlay traces three design lines synchronized with scroll, paired with an interactive three-column proportion strip below (`01 Roof Arc`, `02 Shoulder Line`, `03 Rear Signature`) whose items emphasize their corresponding vector line on hover.

### 02. Engineering Architecture (`EngineeringSection`)

**Carbon Mass. Forged Poise.**

A split editorial and macro assembly study featuring a dedicated close-up studio photograph (`apex_wheel_macro_1797442419267.jpg`) paired with an interactive three-subsystem focus selector and SVG vector reticle:

- `01 Carbon Monocoque` — Exposed weave front splitter & intake shroud
- `02 Forged Ten-Spoke` — Titanium-finish wheel, drilled rotor & crimson caliper
- `03 Fender Extraction` — Front-quarter aerodynamic pressure outlet

Selecting a subsystem shifts camera zoom origin and reticle coordinates with `aria-live="polite"` feedback, while the `Technical Spec Board` action flips the stage in 3D on desktop (or slides/wipes cleanly on mobile) to reveal an abstract vector engineering plate.

### 03. Aerodynamic Study (`PerformanceSection`)

**Intent Shaped in Motion**

A wide panoramic wind-tunnel pavilion study (`apex_wind_tunnel_1797442414272.jpg`) with dual interactive visual controls:

- **Framing:** `Grand Touring` / `Track Focus`
- **Studio Lighting:** `Zenith Key` / `Crimson Track` (adjusting overhead key sheen, crimson track glow, and aerodynamic streamline vectors)

On desktop devices with a fine mouse pointer, moving across the stage reveals a multi-stop **Liquid Cursor** optical inspection lens with directional velocity stretch and illuminated streamline vectors.

### 04. Night Signature (`FinalRevealSection`)

**Presence in Every Line**

A low-key rear three-quarter composition (`apex_rear_signature_1797442414869.jpg`) using a scroll-linked circular spotlight reveal on desktop (`circle(15% -> 120% at 72% 44%)`) and crimson ambient taillight glow, closing with a single `Return to Opening Frame` action.

### Cinematic Footer (`CinematicFooter`)

The experience concludes outside `<main>` with a custom animated `APEX` display wordmark.

A rotating ten-spoke forged SVG wheel with a stationary racing-red caliper travels across the stage, wipe-revealing the wordmark before presenting the custom `ApexLogo` lockup and portfolio study credits.

---

## Technical Highlights

### Custom 2D Cinematic Sequence Engine

The opening Hero is built around the master studio plate (`apex_r01_master_plate_1795004771040.jpg`), while downstream chapters load dedicated angle-matched studio photographs.

The sequence engine uses:

- `createImageBitmap()` with an `HTMLImageElement` fallback.
- 18 desktop camera keyframes and 18 independently calibrated mobile camera keyframes.
- Catmull–Rom spline interpolation.
- Direct Canvas 2D rendering on scroll (without redundant idle offscreen frame-cache canvases).
- Device pixel ratio capped at 2.
- Alpha-feathered Hero tail dissolve (`0.86 -> 1.00`) into the shared backdrop.

Camera properties such as position, zoom, tilt, vignette, specular sweep, and crimson bloom are interpolated continuously during scrolling.

### Continuous Studio Atmosphere & 2.5D Corridor

`StudioAtmosphere` renders a fixed three-layer lighting rig (zenith softbox, floor horizon bounce, and crimson ambient key) driven continuously across the full scroll range by GSAP ScrollTrigger. Each editorial section sits inside `FlythroughChapter`, applying a subtle desktop 2.5D perspective approach/plateau/exit corridor (and scale-only transitions on mobile).

### Scroll-Driven Animation & Interactive Inspection

GSAP and ScrollTrigger coordinate the cinematic interactions:

- Scroll-synchronized Hero camera movement and dissolve.
- Animated SVG design contours (`DesignSection`).
- Interactive 3-subsystem focus zoom + 3D card flip / mobile directional wipe (`EngineeringSection`).
- Dual Framing & Studio Lighting modes + desktop fine-pointer Liquid Cursor inspection lens (`PerformanceSection`).
- Circular spotlight reveal (`FinalRevealSection`) and one-time rotating wheel wordmark reveal (`CinematicFooter`).

Animations are organized within `gsap.context()` and `gsap.matchMedia()` for responsive calibration and clean teardown.

### Responsive Art Direction

Different visual decisions are applied depending on viewport size:

- Independent hero camera keyframes and vertical scroll tracks.
- Desktop-tuned `24:10` / `21:9` panoramic apertures vs mobile `16:9` / `16:10` framing.
- Desktop 3D flip vs mobile directional clip-wipe for the engineering spec board.
- Desktop-only fine-pointer Liquid Cursor inspection (`(any-hover: hover) and (any-pointer: fine)`).
- Responsive footer wheel sizing and travel metrics.

### Reduced Motion Support

The project respects the `prefers-reduced-motion` media preference:

- The hero displays a static opening frame without scroll pinning.
- Scroll-driven chapters render immediately in their completed, readable states.
- Subsystem and lighting transitions remove animated delays (`transition-none`).
- The footer displays its completed `APEX` wordmark without the crossing wheel.
- Programmatic scrolling uses automatic behavior.

### Optimized Asset Loading

All five studio plates are imported statically through Vite in `src/data/sequenceConfig.ts`, and `index.html` preloads the Hero master plate so production builds resolve hashed asset URLs cleanly without duplicate fetches.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | User interface and component architecture |
| TypeScript | Type safety |
| Vite 8 | Development server and production bundling |
| Tailwind CSS 4 | Utility-based styling |
| GSAP 3 | Animation orchestration |
| GSAP ScrollTrigger | Scroll-driven interactions |
| Canvas 2D | Cinematic image rendering |
| SVG | Vector illustrations and visual effects |
| Lucide React | Interface icons |

**Typography:** Google Fonts — Barlow Condensed, Plus Jakarta Sans, and JetBrains Mono.

---

## Project Architecture

```text
/
├── index.html
├── metadata.json
├── package.json
├── bun.lock
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── public/
│   └── favicon.svg
│
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    │
    ├── assets/
    │   └── images/
    │       ├── apex_r01_master_plate_1795004771040.jpg
    │       ├── apex_side_profile_1797442412941.jpg
    │       ├── apex_wheel_macro_1797442419267.jpg
    │       ├── apex_wind_tunnel_1797442414272.jpg
    │       └── apex_rear_signature_1797442414869.jpg
    │
    ├── data/
    │   └── sequenceConfig.ts
    │
    ├── lib/
    │   └── sequenceEngine.ts
    │
    └── components/
        ├── ApexLogo.tsx
        ├── TopBar.tsx
        ├── StudioAtmosphere.tsx
        ├── FlythroughChapter.tsx
        ├── CinematicHero.tsx
        ├── DesignSection.tsx
        ├── EngineeringSection.tsx
        ├── PerformanceSection.tsx
        ├── FinalRevealSection.tsx
        └── CinematicFooter.tsx
```

### Core Files

| File | Responsibility |
|---|---|
| `src/App.tsx` | Composes `<StudioAtmosphere />`, `<TopBar />`, `<main id="main-content">`, chapters, and `<CinematicFooter />` |
| `src/main.tsx` | React application entry point |
| `src/index.css` | Global theme tokens, Tailwind configuration, layout shells, and reduced-motion rules |
| `src/data/sequenceConfig.ts` | Studio image imports and desktop/mobile camera keyframes |
| `src/lib/sequenceEngine.ts` | Camera spline interpolation, Canvas 2D rendering, and image bitmap loader |
| `src/components/ApexLogo.tsx` | Custom geometric vector brand mark, wordmark, and favicon variant |
| `src/components/TopBar.tsx` | Frosted-glass desktop bar, scroll-tracked active state, and mobile menu drawer |
| `src/components/StudioAtmosphere.tsx` | Fixed scroll-linked 3-layer studio lighting rig |
| `src/components/FlythroughChapter.tsx` | Responsive 2.5D depth corridor wrapper for editorial chapters |
| `src/components/CinematicHero.tsx` | Pinned scroll-driven Canvas 2D opening sequence |
| `src/components/DesignSection.tsx` | Side-profile proportion study with interactive SVG contour lines |
| `src/components/EngineeringSection.tsx` | Macro subsystem focus selector and 3D-flipping technical spec board |
| `src/components/PerformanceSection.tsx` | Wind-tunnel framing/lighting selector and desktop Liquid Cursor inspection |
| `src/components/FinalRevealSection.tsx` | Low-key rear-quarter spotlight reveal and return-to-top control |
| `src/components/CinematicFooter.tsx` | Rotating forged-wheel wordmark wipe and portfolio credits |

---

## Getting Started

### Prerequisites

- Node.js
- npm or Bun

The project includes a `bun.lock` lockfile and also supports npm installation.

### Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
cd YOUR_PROJECT_DIRECTORY
```

Install dependencies using Bun:

```bash
bun install
```

Or use npm:

```bash
npm install
```

### Development Server

Start the development server:

```bash
npm run dev
```

The Vite development server uses port `3000`.

Open:

```text
http://localhost:3000
```

### Production Build

Generate the production build:

```bash
npm run build
```

The generated files are placed in:

```text
dist/
```

### Preview Production Build

```bash
npm run preview
```

### TypeScript Validation

```bash
npm run lint
```

Despite the script name, this command runs TypeScript validation:

```bash
tsc --noEmit
```

---

## Accessibility and Interaction

Accessibility considerations implemented in the project include:

- Semantic page landmarks (`<header>`, single `<main id="main-content">`, `<section>`, and `<footer>`) with linked headings.
- WCAG AA contrast-calibrated muted text tokens (`#B4BAC5` and `#9CA3AF` over `#050507`).
- Accessible labels and `aria-live="polite"` status readouts for subsystem and wind-tunnel selectors.
- `aria-expanded` and `aria-controls` for the mobile navigation drawer.
- `aria-current="location"` for active navigation links.
- `aria-pressed` for subsystem, framing, lighting, and spec-board toggle controls.
- Keyboard support for the mobile menu, including `Escape` to close and focus return.
- Visible keyboard focus outlines (`#D91E2A`).
- Minimum 44px touch targets for primary interactive controls.
- Full `prefers-reduced-motion` static fallbacks.

These implementations are part of the source code; comprehensive assistive-technology testing has not been claimed.

---

## Project Limitations

APEX is a frontend portfolio concept, not a production automotive platform.

- The APEX R-01 is entirely fictional.
- All vehicle design and material descriptions are conceptual.
- No verified performance figures, engineering specifications, or production claims are provided.
- The cinematic experience uses 2D canvas and photographic/SVG composition, not real-time 3D.
- No Three.js, WebGL, or custom real-time shaders are used.
- There is no backend, database, authentication, or user account system.
- There are no live Gemini API integrations or AI-powered features.
- The framing, lighting, and subsystem selectors are visual inspections, not physical simulations.
- The interface content is currently available in English only.
- Google Fonts are loaded from an external service.

The project is intended to demonstrate frontend development, visual storytelling, animation orchestration, responsive art direction, and creative technical problem-solving.

---

## Project Status

**Updated — Atelier Sculptural Multi-Angle Redesign**

The multi-angle studio experience, frosted-glass header, continuous studio lighting rig, interactive engineering and wind-tunnel chapters, `Exterior Proportion` desktop layout fix, and custom `ApexLogo` branding have been implemented.

Technical validation includes passing TypeScript type checking (`tsc --noEmit`) and production bundling (`vite build`). Automated headless browser testing and comprehensive assistive-technology testing have not been run in this build environment.

---

## Credits

**APEX R-01 — Cinematic Automotive Experience**

A fictional automotive brand concept created as a frontend development and digital experience portfolio project.

Designed and developed by **Rafael Douglas**.
