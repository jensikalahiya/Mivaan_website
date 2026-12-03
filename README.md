# MIVAAN cinematic website

React + Vite website inspired by the supplied 22-second reference reel. The cream/cyan palette, curved 3D gallery, studio character, local storefront scene, service panels and work gallery are recreated for MIVAAN. Original reference models and source files were not provided; this is a custom recreation, not an exact asset reproduction.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

```sh
npm run build
npm run preview
```

## Stack

React, Three.js, React Three Fiber, Drei (rounded geometry, float, contact shadows), GSAP ScrollTrigger, Lenis, Lucide. The 3D gallery posters are generated locally with Canvas textures; no external model or texture downloads are required. Fonts load from Google Fonts with system fallbacks.

## Content and contact

Contact is the verified public address mivaanmarketing@gmail.com. The brief form prepares a mailto message; visitors must send it from their email app. It does not send or store submissions on a server. Studio work is explicitly labelled as concept work, not claimed client projects. Update projects in src/main.jsx with approved portfolio assets before using these as client case studies.

The local-business scene is a CSS perspective illustration. The hero is real-time WebGL. Reduced motion preferences are supported; a fallback gallery appears on rendering errors. Original reference frames are in reference/. No live-site changes or deployment are performed.

## Cinematic scroll journey

The gallery now leads into a sticky, scroll-controlled WebGL journey: textured Earth → cloud transition → aerial neighbourhood → storefront approach → through the open shop doorway → desk → phone-screen close-up → cloud exit. The earlier flat CSS street illustration has been removed. Scroll position directly drives the camera; holding position holds the shot, and reverse scrolling retraces it. Camera stops are defined in `src/CinematicJourney.jsx` as `CAMERA_STOPS`. The journey occupies 760 viewport heights on desktop and 660 on mobile. Use the visible “Skip to services” link to bypass it.

Earth assets are downloaded from the Three.js examples texture collection and served locally from `public/textures`. The city, shop, desk, phone, cars and foliage are custom procedural 3D assets. They reproduce the requested movement and composition, but do not reproduce the source reel’s original photorealistic environment assets.

## MIVAAN brand update

The supplied Mivaan Black Side Logo.svg is served locally as public/images/mivaan-logo.svg in the header, footer, cinematic navigation and phone screen. The palette uses the SVG’s #e3000f / #ca140d reds, charcoal and warm white. The hero now uses eleven landscape website concepts positioned around a real semicircular 3D arc. The shop desk has a detailed smartphone with a metallic rim, black bezel, camera island, side keys and branded incoming-call screen.

## Cinematic opening hero

The first section follows the supplied Legacy LinQ reference layout: a full-bleed video, a 3D arc of website cards, a floating astronaut cutout, layered fog, oversized headline, side calls to action, and a scroll cue. The supplied image and video assets are stored locally in `public/images/reference` and `public/videos/reference`; the original MIVAAN logo and red accent remain in use. The card ring rotates and scales with scroll, and the hero fades into the existing scroll-controlled Earth-to-store journey.
