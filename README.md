# Sky Bliss website

React, TypeScript, Tailwind CSS and Framer Motion, with Lenis smooth scrolling.
GSAP ScrollTrigger drives the pinned story; the container is a three.js scene in `src/scene/`, loaded separately, with a CSS version when WebGL is missing.

```sh
npm install
npm run dev      # local site; /api is passed to the backend on port 3001
npm run build    # type check and production build into dist/
```

If the API is hosted at a different address from the site, set `VITE_API_URL` to it before building.

## Editing
Company details, services, gallery and the opening clip: `src/content.ts`. Form fields and rules: `shared/enquiry.js` (keep the backend's copy identical).
Photo sources: `CREDITS.md`.
