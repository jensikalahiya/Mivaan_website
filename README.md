# MIVAAN Digital Solutions — 3D Portal Dive & Agency System

An Awwwards-inspired **Object-Becomes-Screen 3D Portal** website built from scratch with **React**, **TanStack Router**, **Tailwind CSS**, **React Three Fiber**, **@react-three/drei (`MeshPortalMaterial`)**, **GSAP + ScrollTrigger**, and **Lenis** smooth scroll.

---

## Quick Start

```bash
npm install
npm run dev
```
Open `http://localhost:5173`.

### Typecheck, Lint & Production Build
```bash
npx tsc --noEmit
npm run build
npm run preview
```

---

## Core Architectural Concept

1. **The Hero Portal Dive (`/` — `PortalHeroDiveSection` + `PortalMonolith.tsx`)**
   - Opens in a 3D studio scene facing a floating brushed-obsidian & crimson-rimmed **MIVAAN Portal Monolith** (`MeshPortalMaterial` on normal/desktop GPUs; translucent lens crystal fallback on mobile/low-tier).
   - As the user scrolls down `[data-portal-hero]`, **Lenis + GSAP ScrollTrigger** dolly the camera along the Z-axis (`z: 6.4 -> 0.5`), compress FOV (`44 -> 66`), expand the monolith past viewport edges, and blend the inner portal world to `1.0` — turning the 3D object seamlessly into the full viewport screen (**Inside the MIVAAN Screen**).
2. **Unified Common Theme Pattern Across All Pages**
   - Every section and subpage shares the exact same visual system defined in `src/components/portal/`:
     - **`PortalFrame` & `PortalReticles`**: Corner L-bracket calibration reticles, optical telemetry labels (`01 // METHODOLOGY`, `02 // CAPABILITIES`, `PRJ.01`), glassmorphic backdrops, and `#E30613` crimson focus states.
     - **`PortalChromeNav` & `PortalFooter`**: Persistent top optical telemetry strip, live scroll HUD coordinate indicator, light/dark toggle, magnetic bottom floating dock, and unified grid footer.
     - **`PortalInspectorModal`**: Interactive case study portal viewer on `/` and `/work`.

---

## Project Structure

```text
src/
├── data/mivaan.ts                   # Centralized brand copy, methodology stages, services, work, logos, pricing & contact
├── styles/theme.ts                  # Extracted MIVAAN brand hex palette & motion timings
├── utils/
│   ├── geometry.ts                  # Procedural ribbon splines, vertex noise displacement & roughness maps
│   └── sceneState.ts                # 60fps scroll, portalDiveProgress, activePortalTag, pointer & burst bridge
├── hooks/
│   ├── useDeviceProfile.ts          # Mobile / GPU tier / touch / reduced-motion detector
│   ├── useLenisScrollTrigger.ts     # Lenis + GSAP ScrollTrigger sync & per-route HUD reset
│   └── useMagneticCTA.ts            # Pointer magnetic pull + crimson click ripple + 3D burst pulse
├── components/
│   ├── three/
│   │   ├── PortalMonolith.tsx       # Rounded architectural monolith bezel + inner MeshPortalMaterial world
│   │   ├── SceneDirector.tsx        # Dual camera dive trajectory + brand Lightformer rig
│   │   ├── HeroRibbon.tsx           # Twisted metallic/crimson sculptural curve inside the portal
│   │   ├── OrganicCore.tsx          # Harmonic morphing center sculpture
│   │   ├── ParticleCloud.tsx        # Adaptive instanced particle field
│   │   └── CanvasStage.tsx          # Lazy-loaded fixed <Canvas dpr={[1, 1.5]}> + WebGL error boundary
│   ├── portal/
│   │   ├── PortalPrimitives.tsx     # PortalLink, PortalReticles, PortalFrame, PortalCTA, PortalPageHeader, PortalInspectorModal
│   │   ├── PortalChrome.tsx         # PortalChromeNav (HUD + floating dock) & PortalFooter
│   │   └── PortalSections.tsx       # Hero dive, methodology, services, work portals, trust/testimonials, closing CTA
│   └── ui/
│       ├── IntroLoader.tsx          # Non-blocking first-visit 880ms sweep loader
│       └── CustomCursor.tsx         # Magnetic lerp reticle cursor with micro-labels
└── routes/                          # Unified portal pages: /, /services, /work, /pricing, /about, /contact
```

---

## Customization Guide

- **Colors**: Edit `BRAND_HEX` and `getScenePalette()` in [theme.ts](src/styles/theme.ts) (plus `--brand-red-*` vars in [styles.css](src/styles.css)).
- **3D Portal & Shapes**: Customize monolith bezel proportions in [PortalMonolith.tsx](src/components/three/PortalMonolith.tsx) or spline/noise formulas in [geometry.ts](src/utils/geometry.ts).
- **Motion Speed & Dive Range**: Adjust `MOTION_CONFIG` in [theme.ts](src/styles/theme.ts) and camera flight curves in [SceneDirector.tsx](src/components/three/SceneDirector.tsx).

---

## Measured Production Build Output

Measured via `npm run build` (`vite v8.0.16`):

| Chunk / Asset | Raw Size | Gzip Size | Notes |
| --- | --- | --- | --- |
| `dist/index.html` | `3.32 kB` | `1.38 kB` | Entry HTML |
| `dist/assets/index--g3d4cT4.css` | `169.71 kB` | `25.60 kB` | Tailwind + portal styles |
| `dist/assets/index-BSvlQAPu.js` | `374.68 kB` | `114.34 kB` | Core app & unified portal UI |
| `dist/assets/motion-vendor-DLo0lE1t.js` | `135.74 kB` | `50.46 kB` | `gsap` & `lenis` |
| `dist/assets/CanvasStage-D5bVHTMS.js` | `14.60 kB` | `5.18 kB` | Async `React.lazy` 3D stage |
| `dist/assets/r3f-vendor-BkHJ4BaC.js` | `998.57 kB` | `269.74 kB` | Async `three` + `@react-three/fiber` + `@react-three/drei` |
