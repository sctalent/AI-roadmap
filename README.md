# AI Engineering Roadmap

A self-paced reading course for developers who already know basic Python and Git. The site has 14 stages covering practical LLM systems, four specializations, optional project briefs, and a source library. It is inspired by the information architecture of the [Robotics Engineering Roadmap](https://github.com/sctalent/robotics-roadmap).

## Preview and edit

From the repository root, serve the generated pages with Python 3.10 or later.

```sh
python3 -m http.server 8000
```

Open [the local site](http://localhost:8000). The site uses plain HTML, CSS, and JavaScript. Progress lives in the current browser.

Edit the curriculum and source catalog in `tools/content.py`, or edit the page templates in `tools/build.py`. Regenerate the root-level HTML after editing either file.

```sh
python3 tools/build.py
```

For GitHub Pages, publish from the root of the repository's chosen branch. The generated HTML and assets are ready for a static host. All internal URLs are relative, so the site can also live under a repository subpath.

## Cover image

The local asset `assets/ai-board.webp` was generated with the built-in ImageGen tool and encoded as WebP.

> Create a premium editorial cover photograph for an AI engineering field guide website. Landscape 3:2, full bleed. Close overhead three-quarter view of one square black GPU processor package with a small etched silicon die in the center, directly mounted on a richly detailed forest-green circuit board, concentric traces and understated warm orange copper pathways, component edges tack sharp. Compose the chip just right of center, fill the frame with the physical circuit board, subtle vignette and practical pool of amber light, realistic tactile material and documentary macro product photography. Visually striking but restrained. No words, symbols, branding, labels, floating graphics or watermarks.
