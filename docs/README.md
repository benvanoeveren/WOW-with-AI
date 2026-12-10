# How I work with Claude – interactive magazine

## Getting started

Unzip the folder and double-click **index.html**. The individual page files (`pages/page-01.html` …) also open the magazine at that page.

No internet connection or web server is needed. Works in current Chrome, Edge, Firefox and Safari.

## Controls

| Action | Mouse / touch | Keyboard |
|---|---|---|
| Previous / next page | arrows in the bottom bar, swipe | ← / → |
| First / last page | – | Home / End |
| Menu (contents) | **Menu** button | M |
| Highlight interactive elements | hand button **Show interactive** | I |
| Fullscreen | ⛶ button | F |
| Help | ? button | H |
| Close a popup | ✕, click outside the window | Esc |

## Editing

Files: `index.html` (start, menu and navigation), `pages/page-NN.html` (one per page), `style.css` (all styling), `controls.js` (all behaviour – normally no need to edit), `photos/`, `fonts/`.

- **Text** is plain HTML. Open the page file (or the single HTML file) in a text editor and change the text between the tags.
- **Colours and fonts**: the THEME section at the bottom of `style.css` (variables such as `--mz-accent`).
- **Photos**: replace a file in `photos/` with one of the same name (it is cropped automatically: `object-fit: cover`).
- **Hotspots**: `<button class="mz-hotspot" data-popup="id" aria-label="…" style="left:…px; top:…px">` – the position is in pixels on a 1920×1080 page.
- **Popups**: an element `<div class="mz-popup" id="id" data-title="Title">…</div>` on the same page; anything with `data-popup="id"` opens it.
- **Tooltips**: add `data-tip="text"` to any element.
- **Jump links**: `data-goto="5"` jumps to page 5.
- **Pages / menu**: titles and order are in the `mz-config` block at the top of `index.html`.
- **Read-more drawers**: `<div class="mz-drawer" id="id" data-title="…">` opened by `data-drawer="id"`.
- Accordions (`mz-accordion`), tabs (`mz-tabs`), flip cards (`mz-flip`) and carousels (`mz-carousel`) are plain HTML too; copy an existing one to make another.

## Interactive elements per page

**1. Cover**
- –

**2. Four parts, three paths**
- 5 jump link(s) to: 3, 5, 14, 27, 30
- 4 custom interactive element

**3. Six things to know**
- 6 flip card

**4. Prompting techniques**
- popup window 'Prompting techniques in my general instructions'
- 2 accordion (11 sections)
- 1 custom interactive element

**5. What Claude loads**
- 9 hover tooltip(s)

**6. Six building blocks**
- popup window 'System diagrams and HTML reviews'
- popup window 'Report templates'
- popup window 'Process instructions'
- popup window 'Style guide'
- popup window 'Logo maps'
- popup window 'Research-project folder'
- 1 jump link(s) to: 7
- 6 custom interactive element

**7. How the blocks connect**
- –

**8. Safety settings**
- 2 accordion (6 sections)

**9. Claude Code**
- 1 tabbed panel (4 tabs)

**10. Models and fresh facts**
- popup window 'Caveats (§7.a–b, both GUESS)'

**11. Memory vs. files**
- popup window 'Why split it this way? (setup §2.2)'

**12. Which source wins**
- popup window 'Handling a conflict'
- 9 hover tooltip(s)
- 1 custom interactive element

**13. Goals and success criteria**
- popup window 'G1 · Explicit, shareable, current'
- popup window 'G2 · Dual use'
- 8 flip card
- 2 custom interactive element

**14. The self-learning WOW loop**
- 5 jump link(s) to: 15, 16, 17, 18, 19
- 4 custom interactive element

**15. 1 · Capture**
- popup window 'running-wow-retros: example output'
- 1 custom interactive element

**16. 2 · Route**
- –

**17. 3 · Change with approval**
- –

**18. 4 · Verify and prune**
- –

**19. The engine: the loop at work**
- –

**20. The engine: a Claude Code project**
- popup window 'Coordinator'
- popup window 'Threads'
- popup window 'Project memory'
- popup window 'Instructions and library'
- 1 hover tooltip(s)
- 1 jump link(s) to: 19
- 4 custom interactive element

**21. A sparring partner**
- 6 flip card

**22. Clean threads**
- 1 tabbed panel (3 tabs)

**23. Files hold the truth**
- popup window 'WOW.md'
- popup window '[PROJECT_BRIEF].md'
- popup window '[PROJECT_OPS].md'
- 1 hover tooltip(s)
- 1 accordion (4 sections)
- 3 custom interactive element

**24. Folder structure**
- popup window 'claude/'
- popup window 'logos/'
- popup window 'templates/ and presentations/'
- popup window 'Why the root here?'
- popup window 'claude_setup.md and setup/'
- popup window 'Guide and deck'
- popup window 'history/'
- popup window 'skills/ and drafts/'
- 1 hover tooltip(s)
- 8 custom interactive element

**25. Skills toolbox**
- popup window 'running-wow-retros: example output'
- popup window 'maintaining-project-context: example audit'
- popup window 'How a SKILL.md is built'
- read-more drawer 'running-wow-retros: workflow'
- read-more drawer 'maintaining-project-context: three modes'
- 17 hover tooltip(s)
- 1 jump link(s) to: 26
- 1 custom interactive element

**26. Where skills overlap**
- popup window 'Style: Saxion or MOVE'
- popup window 'Magazine or presentation'
- popup window 'structuring-html with every format'
- popup window 'Thread or project'
- popup window 'Create or check'
- popup window 'WOW.md has one owner'
- popup window 'Decision or ADR'
- popup window 'Convert or improve'
- popup window 'Facts or story'
- popup window 'Define or check the look'
- popup window 'Audit or build'
- 11 custom interactive element

**27. One format, many outputs**
- 1 jump link(s) to: 28
- 6 flip card

**28. Which skills build what**
- 3 hover tooltip(s)
- 1 jump link(s) to: 29

**29. Publish on GitHub Pages**
- –

**30. Open points**
- 1 jump link(s) to: 2
- 8 flip card

## Applied choices

Layout: canvas · Output: folder · Navigation: menu · Transition: slide · Interactivity: auto · Cues: pulse · Motion: calm · Design: refresh · Progress: both
