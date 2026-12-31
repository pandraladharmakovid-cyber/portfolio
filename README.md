# Pandrala Dharma Kovidh — Portfolio

A cinematic, single-page portfolio built as a night orchard: a scroll-driven WebGL camera walk,
fifteen project **doors** (three featured) carved as real 3D geometry — each with a lit room behind it —
a **skill tree** with thirty hanging fruits,
and a contact afterlight. Animation grammar after the Kage reference: staged preloader that opens
like a gate, Catmull-Rom camera rig, bloom / chromatic-aberration / grain / vignette post chain,
ember + leaf particles, custom cursor, word-mask reveals, foreground cutout stages, and a no-WebGL
CSS fallback.

## Structure

```
public/            the deployed site (static)
  index.html       self-contained page (images inlined as data URIs)
  styles.css       design system + all motion
  app.js           WebGL scene, camera rig, doors, orchard, interactions
  lib/             three.js r149 + embedded fonts
index.template.html  source template (placeholders for data + images)
build.py           injects project/skill data and image data URIs into public/index.html
data/              source research (GitHub READMEs, image manifest)
```

## Run locally

```bash
python3 -m http.server 5174 --directory public
# open http://localhost:5174
```

No build step is required to serve `public/`. To regenerate `public/index.html` after editing
`index.template.html` or `build.py`:

```bash
python3 build.py
```

## Review states

Append `?shot=0..5` to jump deterministically to a chapter, `?nogl=1` for the CSS fallback,
`?post=0` to disable post-processing, `?q=low` for the low-quality tier.

## Deploy

Static site; Vercel output directory is `public/` (see `vercel.json`).

## Contact

- GitHub: https://github.com/pandraladharmakovid-cyber
- LinkedIn: https://www.linkedin.com/in/pandrala-dharma-kovidh-0b1b36357/
- Instagram: https://www.instagram.com/pandraladharmakovidh/
- Email: pandraladharmakovidh@gmail.com
- Phone: +91 79895 09001
