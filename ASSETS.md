# Assets & Media Attribution (`MIVAAN Digital Solutions`)

This document tracks visual, typography, 3D, and texture assets used across the project.

## Directory Structure
- `public/assets/images/` — Brand showcase & editorial images (optimized local assets)
- `public/assets/textures/` — Procedurally generated noise/matcap/gradient canvas textures derived strictly from MIVAAN's brand hex palette (`#FFFFFF`, `#0A0A0A`, `#E30613`, `#F9232F`)
- `public/assets/models/` — Optional Draco-compressed `.glb` slot (currently `0 KB` external models required; all 3D forms are generated procedurally in Three.js)
- `public/assets/fonts/` & `public/futura/` — Brand display font files

## Asset Inventory & Licenses
| Path | Type | Purpose | Source & License |
|---|---|---|---|
| `public/futura/FuturaNowHeadline*.ttf` | Font | Primary display typography (`400`, `500`, `700`, `900`) | Existing workspace brand asset (MIVAAN Digital Solutions) |
| `public/PNG/*.png`, `public/JPG/*.jpg` | Logo | Primary MIVAAN mark, lockups, and wordmarks | Existing workspace brand identity assets (MIVAAN Digital Solutions) |
| `public/clients/*.png` | Client Logos | Dual-row client marquee (`32` transparent PNG marks) | Existing workspace client showcase assets |
| `public/*-3D.png`, `public/hero*.png` | Product/Service Artwork | Service expandable previews and portfolio folder covers | Existing workspace brand media |
| `public/testimonials/client-*.jpg`, `banner-bg.jpg` | Editorial Imagery | Generated portrait and atmospheric backdrop thumbnails | Generated synthetic workspace assets (commercial use cleared) |
| Procedural canvas noise/gradient `DataTexture`s | WebGL Textures | Normal/roughness micro-grain and crimson brand studio reflections inside `src/utils/geometry.ts` | Procedurally generated at runtime from `#FFFFFF`, `#0A0A0A`, and `#E30613` (MIT / bespoke project code) |
