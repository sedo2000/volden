# ⛧ 𝖛𝖔𝖑𝖉𝖊𝖓 ⛧

An independent, dark experimental visual-identity website for VOLDEN. This is a standalone art direction project — not a storefront, music platform, or product catalogue.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; preview it with `npm run preview`.

## Structure

- `index.html` — semantic page content, SEO metadata, navigation, archive, identity system, and lightbox.
- `src/styles.css` — responsive art direction, local fonts, motion, and reduced-motion styles.
- `src/main.js` — intro, mobile navigation, scroll reveals, custom cursor, and accessible fullscreen gallery.
- `public/assets/spider-web-original.jpg` — the exact supplied source photograph, preserved without redrawing or replacement.
- `public/assets/archive/` — original monochrome visual experiments, optimized as WebP.
- `public/assets/fonts/` — locally bundled, subset fonts and their OFL licenses.

The opening uses the original photograph directly. The wordmark retains the exact Unicode string `⛧ 𝖛𝖔𝖑𝖉𝖊𝖓 ⛧`; Noto Sans Math supplies the mathematical bold Fraktur glyphs and Noto Sans Symbols supplies the inverted pentagram.

## Deployment

Vercel uses the included `vercel.json`: framework `vite`, build command `npm run build`, output directory `dist`. No environment variables, backend, database, or external image service is required.

## Accessibility

The site includes keyboard navigation, a focus-contained lightbox, Escape/arrow-key controls, visible focus states, semantic labels, a skip link, and reduced-motion support. The intro can be skipped at any time and is skipped automatically when reduced motion is requested.
