# MIVAAN Digital Solutions

React + Vite website with a rotating Earth, scroll-controlled image sequence, office/phone journey, services, concept portfolio and contact form.

## Run locally

```sh
npm install
npm run dev
npm run build
npm run preview
```

Run `npm run check:cinematic` with the development server running to check frame availability, scroll behavior, responsive layout and reduced motion in Chrome.

## Assets

- `public/frames/`: 387 images serving the 536-frame virtual animation. The timeline deliberately reuses frames 105, 340 and 400 for consistent transitions and phone UI.
- `public/images/`: active brand logo and seated mascot.
- `public/textures/`: active Earth and cloud textures.
- `public/futura/`: local font files.
- `reference/legacy-frames/`: original source archive retained for regeneration, not served by Vite.
- `scripts/prepare-company-frames.mjs`: prepares the active company frames using the source archive.

The contact form prepares an email in the visitor's email application; it does not transmit or store submissions. Portfolio concepts are not claimed client projects.
