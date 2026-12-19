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

## Voice commands

Use the microphone button in the audio panel to enable browser speech recognition. Microphone permission and a secure HTTPS connection are required; Chrome and Edge provide the most reliable support.

Arabic commands:
- **شغل الأغنية** — play the VOLDEN track.
- **إيقاف الأغنية** — pause the track.
- **افتح إنستغرام** — open the VOLDEN Instagram link.

English transcripts such as `play song`, `stop song`, and `open instagram` are also understood. If a browser blocks an automatic new tab or audio playback, the panel shows a manual fallback instead of leaving the command in a failed state. Speech recognition may use the browser vendor's speech service and microphone permission.

## Deployment

Vercel uses the included `vercel.json`: framework `vite`, build command `npm run build`, output directory `dist`. No environment variables, backend, database, or external image service is required.

## Accessibility

The site includes keyboard navigation, a focus-contained lightbox, Escape/arrow-key controls, visible focus states, semantic labels, a skip link, and reduced-motion support. The intro can be skipped at any time and is skipped automatically when reduced motion is requested.
