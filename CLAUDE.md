# mrzacour.com

James Zacour's site of math and science resources and activities for teachers and students (MTH1W, MDM4U and more). Plain static HTML, CSS and JS: no framework, no build step.

**Adding or updating tools, activities and worksheets:** use the `update-site` skill (`D:\claude\.claude\skills\update-site`) and the helper `node D:\claude\site-tools\site.mjs`. `artifacts.json` in this repo maps every page to its artifact slug, home-button side and special handling (`hooks` = sheet-footer edits to re-apply, `folder` = multi-file tool). The helper's `add` command keeps it current.

## How it's hosted

- Code: GitHub, `jzacour/mrzacour`, branch `main`.
- Hosting: a Cloudflare Worker named `mrzacour` that serves the `public/` folder as static assets (see `wrangler.jsonc`). Custom domains: `mrzacour.com` and `www.mrzacour.com`.
- **Pushing to `main` deploys automatically**, usually within a minute. Nothing else is needed. `npm run deploy` exists for manual deploys but normally isn't used.
- Pull first (`git pull`) before making changes. The site may be edited from more than one computer.

## Local preview

```
npm install
npm run dev        # http://localhost:8787
```

Wrangler sometimes doesn't serve a newly added file until the dev server restarts. Restart it if a new page returns 404.

## Layout

```
public/
  index.html         Front page: hero, five cards (Classroom tools, Worksheet makers, Activity makers, Activities, Utilities), About me
  style.css          Shared theme (colours, header, banner, cards, footer)
  z.svg              The logo (also the favicon)
  zhome.js           Adds the logo home button, rainbow stripe and licence line to standalone tool pages
  sheet-footer.js    Small "logo + mrzacour.com" footer drawn on printable sheets (see below)
  tools/             Classroom tools (calculator emulator, random group generator, graph paper, axes graphs, Markdown to Google Doc, Python Playground)
  activities/        Games and activities (battleships, guess the correlation, Plinko)
  worksheets/        Worksheet generators (slope worksheet creator, math maze maker)
  test-pages/        Experiments and logo option pages, not linked from the main nav
  test-sites/        Placeholder for larger multi-page test sites
```

The front page is the only index of resources. Each tool, activity or worksheet gets a link in the matching card in `public/index.html` (`<li><a href="..."><b>Name</b><span>One-line description</span></a></li>`).

## Two kinds of pages

1. **Site pages** (front page, test area pages): use `/style.css`, the shared header (logo + coloured "mrzacour.com" wordmark + nav), a `.banner` heading on inner pages, `.card` components with colour classes `blue` / `orange` / `green` / `purple` / `pink`, and the `.site-footer`. Copy the header and footer markup from `public/test-sites/index.html`.
2. **Standalone tools** (everything in `tools/`, `activities/`, `worksheets/`): self-contained single HTML files with their own design. Don't restyle them. Each one gets this line just before `</body>`:
   ```html
   <script src="/zhome.js"></script>
   ```
   It adds the corner home button (bottom-right), a thin rainbow stripe and the favicon, and hides them when printing. Use `data-pos="left"` on the script tag if bottom-right would cover controls (the slope worksheet creator uses this).

## Adding one of James's Claude artifacts to the site

Most tools began as Claude artifacts on his claude.ai account.

1. Find the artifact (Artifact tool, `action: list`) and save its `index.html` (`action: read` with `path: "index.html"`).
2. Check it works outside Claude: search for `window.claude`. Storage, downloads and other runtime capabilities only work inside Claude. `localStorage` and external CDN or Google Fonts links are fine.
3. Copy it to the right folder with a short kebab-case name, add the `zhome.js` line, and add a card link on the front page.
4. Preview locally. Check the home button doesn't cover controls and there are no console errors. Then commit and push.
5. Site copies don't update when the artifact changes. To update one, re-download it, re-add the `zhome.js` line, re-apply any sheet-footer hooks (next section), and push.

## Footer on printable sheets

Every sheet a tool produces (PDF, print, Word) carries a small grey "logo + mrzacour.com" at the bottom-right. These site copies are edited for this, so re-copying one from its artifact loses the hooks:

- **Graph Paper Generator, Axes Graph Maker:** `<script src="/sheet-footer.js"></script>` in the head; `svgMarkup()` appends `mzFooter.svg(L.W,L.H)` before `</svg>`; `buildPDF()` adds `c+=mzFooter.pdf(L.W,H)` to the content stream (it uses font `/F1` = Helvetica).
- **Math Maze Maker:** `<script src="/sheet-footer.js"></script>` before `</head>`; `renderPage()` appends `mzFooter.svg(PW,PH)` before `</svg>` (print and PDF both use that SVG).
- **Slope Worksheet Creator:** also has the `.back` link to `/#worksheets` above its `<h1>` and uses `data-pos="left"` on the zhome script. `newPage()` adds a `.mz-foot` div (CSS next to `.page`) whose logo is a PNG made from `/z.svg` at load (html2canvas draws the SVG wrongly). `makeDOCX()` writes `word/footer1.xml` with the logo and text, plus its rels, content type and `footerReference`. Comments mark these as mrzacour.com additions.

Note: "Cartesian Battleship" on the site is the artifact named "Integer Battleship".

## Python Playground (multi-file tool)

`tools/python-playground/` is a folder, not one file: the "Python Playground" artifact's `index.html`, `worker.js`, `codemirror/` and `pyodide/` (Pyodide 0.26.4, run locally, no CDN). Link to it with the trailing slash (`/tools/python-playground/`), since its files load by relative path. To update it, download every file with read_file `paths`. `pyodide/pyodide.asm.wasm` (10 MB) is too big for that tool, so it came from `https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.asm.wasm`, checked against the artifact's sha256 in list_files. `public/_headers` gives this folder cross-origin isolation (COOP same-origin, COEP credentialless) so `input()` truly pauses. Without it, the page falls back to re-running the program after each answer, and Safari always falls back.

## Theme

Colours are in `:root` in `style.css`: blue `#2563eb`, orange `#f26b1d`, green `#12a150`, purple `#8b3fd9`, pink `#e23a8a`, yellow `#ffc83d`. The hero/banner gradient runs blue → purple → pink → orange over a faint white grid. Page background is cream `#fffaf2` with a dot pattern. Section colours on the front page: Classroom tools blue, Worksheet makers green, Activity makers pink, Activities orange, Utilities purple, About me purple. The card order and the order inside each card follow James's "Teacher Tools order" sheet, shared with jzacour.github.io (see D:\claude\teacher-tools\CLAUDE.md).

## Logo (`public/z.svg`)

Chosen by James after several rounds. Keep it as is unless asked:

- A rounded square with the blue → purple → pink gradient.
- A yellow sine wave across it, with a yellow dot on its peak.
- A white rounded-line Z ("Arrow tail") whose bottom bar ends in a small arrowhead, like an axis. The arrowhead has two straight sides, rounded back ends and a rounded tip. The bar stops just short of the tip so nothing pokes past the point.

It's drawn as paths, not text, so it doesn't depend on fonts. Earlier ideas are kept on the pages in `test-pages/`.

## Licence and footer

The site is licensed **CC BY-NC 4.0** (see `LICENSE.md`). Every site page's footer has the same `.legal` block: "© 2026 James Zacour · CC BY-NC 4.0 badge (links to creativecommons.org/licenses/by-nc/4.0/) · Free to share and adapt for non-commercial use, with credit", and the disclaimer "These are independent resources, not affiliated with or endorsed by any school board." Copy it from `public/test-sites/index.html` for new site pages. Standalone tool pages get a one-line version from `zhome.js` at the bottom of the page (pinned small at bottom-centre on pages that can't scroll, hidden when printing).

## Conventions

- Canadian spelling in visible text (colour, practise as a verb).
- Keep "About me" text as James wrote it unless he asks for changes.
- Commit messages: short and plain-English.
- `zhome.js` pins the licence line small on side-by-side pages (body is a flex row or grid, like MathSheets) so it does not squeeze them.
- The front-page boxes and the `/more/` category pages are built by `node D:\claude\site-tools\front-pages.mjs` for both this site and jzacour.github.io (see D:\claude\teacher-tools\CLAUDE.md, "Front-page boxes").
