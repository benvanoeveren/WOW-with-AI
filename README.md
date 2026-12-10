# AI WOW guide · deck «How I work with Claude»

Interactive version of `claude_wow_guide.md` (v3.x): four parts (part bar), one menu section per guide chapter, three reader paths. Laid out per structuring-html, Repository layout, so it can go on GitHub Pages as is.

## Folders
- `source/ai-wow-guide/`: edit here.
  - `content_description.md`: what the deck says, page by page (source of truth; change it first). `BACKLOG.md`: what changes next. Both stay out of `docs/`.
  - `magazine.json` (title, build choices, page order, menu sections) · `pages/NN-slug.html` (one fragment per page) · `theme.css` (Saxion Digital profile + page styles) · `custom.js` (sorter, model picker, step viewer, part bar, PATHS by page title: update when you rename or add pages) · `fonts/`
  - `tools/self-learning-cycle/`, `tools/system-map/`: the two interactive diagrams, self-contained; embedded by p18 and p07. Generated: edit `diagram/loop.json` or `diagram/map.json`, never the tool's `index.html`.
  - `diagram/gen.py`: turns a diagram JSON into a tool `index.html`.
  - `tools/code-walkthrough/`: hand-written tool (steps highlight lines of a real file; `#prompt`, `#skill`), in popups on p04 and p24. Edit its `index.html` (FILES object); re-copy the quoted lines when the source file changes.
- `docs/`: the built site (what GitHub Pages serves): `index.html` at the top (Pages needs it there), page files in `pages/`, plus `style.css`, `controls.js`, `fonts/`, `tools/`. Build output only, never edit by hand.
- `dist/`: single files to share or preview: `ai-wow-guide.html` (whole deck, tools inlined) and one file per tool.
- `build.py`: builds everything below.

## Rebuild
```
python3 build.py            # finds the building-interactive-magazines skill; else add --skill <folder>
python3 <skill>/scripts/check.py dist/ai-wow-guide.html --out /tmp/test
```
build.py regenerates the tools, builds the folder version into `docs/` (keeps `.nojekyll`) and the single file into `dist/` (tool iframes inlined via srcdoc, sandbox-safe history fix).
