# Content description · How I work with Claude (v4.8)

> Source of truth for the interactive .html. Change this file first; the HTML is regenerated only on request. Differences between this file and the HTML: ask.
> Content source: the live claude_wow_guide.md and claude_setup.md, skills/*/SKILL.md, skills/evals.md; page sources per page: system/system.json (deck_pages). Part bar = guide Parts A–D; menu sections = guide chapters 1–8; paths per guide §0. Popup and tooltip texts quote or lightly edit those files; nothing is invented.

## 1. Magazine
| Field | Content |
|---|---|
| Title | «How I work with Claude» |
| Language | English |
| Audience | Colleagues, via three paths: How AI works (7 pages), WOW builder (22), Presentation (all) |
| Goal | Explain the AI way of working and the why behind each rule |
| Build choices | canvas · folder (docs/; single file in dist/ via build.py) · menu · slide · auto · pulse · calm · refresh · both (all defaults) |
| Style | Saxion house style, Digital profile since v2.1 (website look: dark #212B2C, blue #337696 buttons, red #BD2E51 CTA, outline buttons, 4px corners, pill tabs, cards with #459A83 top border; Neue Frutiger/Avenir Next/Arial). Earlier v2.0 notes: Arial; white paper, Saxion green #009C82, dark shade #00735F (inferred), light blue #85CEE4, light grey #C6C5BF, pink CTA #DB0651 on the cover button only; no rounded corners, no caps kickers, straight lines (cycle diagram edges made orthogonal). No logo yet: the English deck needs the international logo, which is missing. |

## Contents
- p01 Cover (path buttons) · p02 Four parts, three paths (part cards + path buttons)
- **Part A · Understand AI**
  - *1 · How AI works:* p03 Six things to know (guide §1)
  - *2 · Prompting:* p04 Prompting techniques (§2, §2.l role-prompt note; popup "See them in a real prompt" = tool code-walkthrough#prompt on setup/general-instructions.md lines 7–22)
- **Part B · Claude's building blocks**
  - *3:* p05 What Claude loads (§3.1) · p06 Six building blocks (§3.2) · p07 How the blocks connect (tool tools/system-map/) · p08 Safety settings (setup §4, §6) · p09 Claude Code (setup §5) · p10 Models and fresh facts (setup §7–8)
  - *4 · Instructions, brief, memory:* p11 Memory vs. files (sorting quiz) · p12 Which source wins (setup §2.2; badge "My rule, not Anthropic's") · p13 Goals and success criteria (PROJECT_BRIEF.md v1.4: G1/G2 cards with trace popups, 8 criteria as flip cards with target and baseline)
- **Part C · The self-learning WOW loop**
  - *5:* p14 The loop: four steps (cards link to each step) · p15 1 Capture (running-wow-retros, example popup) · p16 2 Route (four homes, sorting quiz) · p17 3 Change with approval (step viewer: backlog, decide, build, go live, clean up) · p18 4 Verify and prune (evals, 90-day prune, quarterly audit, "What's unproven" box) · p19 The engine at work (tool tools/self-learning-cycle/) · p20 The engine: a Claude Code project (§5.1) · p21 Sparring partner (§5.2 / setup §1) · p22 Clean threads
  - *6 · File management:* p23 Files, not chat, hold the truth (§6.2) · p24 Folder structure: template vs. this project's root (§6.1, §6.2.e)
  - *7 · Skills toolbox:* p25 Skills in three groups: Method, Output, Domain (§7; Method adds improving-presentations, scoping-threads and setting-up-ai-projects; popup "Read a real SKILL.md" = tool code-walkthrough#skill on skills/improving-presentations/SKILL.md lines 1–22) · p26 Where skills overlap (§7.a, 11 pairs with popups, all of guide §7.a)
- **Part D · Build with HTML**
  - *8:* p27 One format, many outputs (§8.0) · p28 Which skills build what (style × format, §8.0.a) · p29 Publish on GitHub Pages (§8.1–8.6, step viewer)
- *Open points:* p30 Open points (8 flip cards): the open GUESS tags in claude_setup.md (§2.2.b, §2.2.d–f, §7.a–b) and the guide (§8 movie), plus double approval (setup §4.a/§6.b) and missing logo files. Derived from the live docs, not from BACKLOG.md; refresh at each review.

## Open points
See the root `BACKLOG.md`, heading "Deck" (what to change next). This file only describes what the deck contains.

## Change log
- 2026-12-05 · v1.0 · first build from the v1.1 draft
- 2026-12-05 · v1.1 · added p03 self-learning cycle diagram (iframe), page numbers shifted
- 2026-12-05 · v1.2 · fixed script error in sandboxed previews; diagram inlined (single self-contained file, see postbuild.py); cover and p14 updated for approved v1.1
- 2026-12-05 · v1.3 · checked all § references against approved v1.1 (all valid); §9 removed, changelog now points to claude_setup_CHANGELOG.md
- 2026-12-05 · v2.0 · 5 new pages (p04, p07, p11–p13) from claude_wow_guide.md v1.0; p02, p14, p19, cover updated; whole deck and cycle diagram restyled to the Saxion house style; 19 pages
- 2026-12-05 · v2.1 · p03 redrawn as the Claude Code project loop; new p12 system map; deck restyled to the applying-saxion-style Digital profile; postbuild inlines every embedded diagram; 20 pages
- 2026-12-05 · v3.0 · rebuilt 1:1 from guide v2.0: menu sections = guide chapters 1–8; new p02 chapter map, p03 How AI works, p15 Prompting; pages reordered and renamed; folder renamed from wow-interactive-source to how-i-work-with-claude with README; stale template and empty media/ removed; diagram guide § refs remapped; 22 pages
- 2026-12-05 · v4.0 · restructured to guide v3.0: four parts with a part bar, three reader paths (custom.js), skills grouped Method/Output/Domain, new p21 skill overlap, p23 style × format, p24 GitHub Pages; research folder merged into the folder-structure page; "claude/ folder is the truth" reworded; Part C gets one page per loop step (p13–p17) and the old loop/project pages become "the engine"; files renumbered; 29 pages
- 2026-12-05 · v4.1 · folder split per structuring-html Repository layout: source/, docs/ (site), dist/ (single files); the two diagrams became tools (tools/self-learning-cycle, tools/system-map) instead of loose pages in presentations/; build.py replaces postbuild.py; p29 source noted
- 2026-12-06 · v4.2 · tool READMEs open with a "Generated, do not edit" note (edit diagram/*.json, then rebuild); no page changes
- 2026-12-06 · v4.6 · new p13 Goals and success criteria (guide §4.b, PROJECT_BRIEF.md v1.4) in WOW builder path; pages 13–29 → 14–30, jumps renumbered
- 2026-12-06 · v4.5 · p25 adds three improving-presentations pairs (format skills, maintaining-project-context, style skills) and the missing maintaining-project-context × structuring-html pair; p25 now matches guide §7.a
- 2026-12-06 · v4.4 · new hand-written tool tools/code-walkthrough/ (steps highlight lines of a real file; #prompt, #skill) in popups on p04 and p24; p24 Method chips add improving-presentations; return chip (custom.js): a jump via data-goto shows "← Back to pNN", cleared by normal navigation; build.py handles static tools and #hash modes in the single file
- 2026-12-06 · v4.3 · folder renamed to ai-wow-guide (title unchanged); built site keeps index.html at the top and puts page files in pages/
- 2026-12-07 · v4.8 · new skills scoping-threads and setting-up-ai-projects: p25 chips + maintaining-project-context card without Scaffold; p26 pair maintaining-project-context × research replaced by scoping-threads × setting-up-ai-projects and setting-up-ai-projects × maintaining (11 pairs); code-walkthrough #prompt quotes general instructions v1.2 (Scope & Drift Control)
- 2026-12-06 · v4.7 · p17 shows the decide-then-build steps; p04 ref → guide §2.l; bare § refs on p11, p20, p23, p25 name setup; code-walkthrough #prompt label drops its version; content source line no longer pins versions
