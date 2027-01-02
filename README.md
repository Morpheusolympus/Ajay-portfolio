# Ajay Karthik Pogula, portfolio

A one-page portfolio for an AI Data Engineer, printed like an old computer poster: flat blocks of colour, grainy paper, big letters. Each of the nine projects has its own pixel machine that moves. Many can be dragged, pressed or pulled apart.

Plain JavaScript and CSS, built with Vite. The machines are drawn on 2D canvases by a small pixel renderer. No framework, no server, no secrets.

## Run it

```bash
npm install
npm run dev
```

## Build it

```bash
npm run build     # writes dist/
npm run preview   # serves dist/ locally
```

## Put it on Cloudflare

The settings are in `wrangler.jsonc`. In Cloudflare, open Workers & Pages, choose Create application, then GitHub, and pick this repository:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` (already filled in) |

From then on, every push to `main` builds the site and puts it live.

The site's address is in `vite.config.js`, so link previews find their picture. If the site gets its own domain, change it there or set the build variable `SITE_URL`.

## Change the content

All the words are in `src/content.js`: name, projects, experience, skills, certifications and contact links. Edit it and build again.

- A skill turns into a raised key when its name also appears in a project's `tools` list or in `corizoTools`.
- `detailed` in the same file switches ChampOracle, Lake Tide, the knowledge graph and the assistant between a long version with working demos and a short version. The long words are in `src/detail.js`.
- The system design sheets (drawing, choices, failures, optimization) are in `src/design.js`. An entry with `note: true` shows as "Design note": reasoning, not something the project is said to do. The drawings are made by `src/apps/plan.js` at build time.
- `src/sql.js` holds the warehouse SQL, its before and after rows, and the four questions with their results. The rows and figures come from the sample files, so change them only with the query.
- Colours are at the top of `src/style.css`.
- The resume behind the download buttons is `public/Ajay-Karthik-Pogula-Resume.pdf`. Replace the file, keeping its name, to update it.
- The photo is `src/ajay-karthik.webp`, a cutout on a transparent background.

## How it works

| File | What it does |
| --- | --- |
| `src/engine.js` | One clock for every machine. It draws only what is on screen |
| `src/pix/` | The pixel renderer: solid shapes, light, shadow, dithering, letters |
| `src/scenes/` | One function per machine |
| `src/apps/` | The demos you can use: globe, maps, chat, buyers |
| `src/reveal.js` | The transitions: halftone dots, a tube television switching on, ink sliding into register |
| `scripts/render.js` | Turns the content into plain HTML at build time |

Every name, ship and record inside the demos is made up. The two races use measured timings: 36 calls in 12.5 s against 3 calls in 1.3 s, and page loads of 11.2 s against 6.4 s.

Visitors who ask their device for less motion get still pictures. Without JavaScript, all the text is still there.

The typeface is Archivo, under the SIL Open Font License. The coastlines on the globe come from Natural Earth, which is in the public domain.
