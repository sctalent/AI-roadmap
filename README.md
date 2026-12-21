# AI Engineering Roadmap

A self-paced reading course for developers who already know basic Python and Git. The site has 14 stages covering practical LLM systems, four specializations, optional project briefs, and a source library. It is inspired by the information architecture of the [Robotics Engineering Roadmap](https://github.com/sctalent/robotics-roadmap).

## Preview and edit

Use Node.js 22 or later. From the repository root, install the pinned dependencies, build the site, and start the local preview.

```sh
npm ci
npm run build
npm run preview
```

Open [the local site](http://127.0.0.1:4173). The TypeScript build produces static HTML pages and the browser script in `assets/site.js`. Progress lives in the current browser.

Edit the curriculum and source catalog in `src/content.ts`, the page templates in `src/build.ts`, or browser behavior in `src/site.ts`. Run `npm run build` after editing and commit the regenerated pages and browser script with their sources.

```sh
npm run typecheck
```

For GitHub Pages, publish from the root of the repository's chosen branch. The generated HTML and assets are ready for a static host. All internal URLs are relative, so the site can also live under a repository subpath.

## Cover image

The local asset `assets/ai-board.webp` was generated with the built-in ImageGen tool and encoded as WebP.

> Create a premium editorial cover photograph for an AI engineering field guide website. Landscape 3:2, full bleed. Close overhead three-quarter view of one square black GPU processor package with a small etched silicon die in the center, directly mounted on a richly detailed forest-green circuit board, concentric traces and understated warm orange copper pathways, component edges tack sharp. Compose the chip just right of center, fill the frame with the physical circuit board, subtle vignette and practical pool of amber light, realistic tactile material and documentary macro product photography. Visually striking but restrained. No words, symbols, branding, labels, floating graphics or watermarks.
