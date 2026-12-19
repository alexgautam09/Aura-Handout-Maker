# Aura Handout Maker typesetting guide

## Evidence and choices

The four supplied PDFs are the visual standard. All 50 pages were reviewed as contact sheets, with selected pages enlarged, text, type and vector measurements inspected. Measurements below are PDF points from the top left. The original OTIS template and exact style revisions are unavailable. Reference page numbers count the cover.

| Source | Evidence |
| --- | --- |
| DAY pp. 2–3, 4–7, 8–9 | Aligned systems, examples with walkthroughs, dense unboxed exercises, solutions referencing the earlier numbers |
| DCY pp. 2–4, 5–10, 11–13 | Expository paragraphs, inline problem labels, diagrams and multiparagraph remarks |
| BGY pp. 2–5, 9–12 | Shared lemma and example counter, proof ends, grouped walkthroughs and translucent geometry |
| DGW pp. 2–8, 13–16 | Named results, inline definitions and exercises, numbered and unnumbered remarks, multiple solutions |

Use `\documentclass[11pt,a4paper]{scrartcl}` with `\usepackage[sexy]{evan}` and explicit title and author. The option activates secthm, boxthm and colorsec. Stock evan.sty supplies an author if omitted. Always specify the actual author or an editable placeholder. Use original mathematics for examples. No OTIS branding, watermark, artwork, student codes, or attributed source lines without permission. In the compact starter, use the standard title on the first page. The four reference covers instead use a dedicated page, centered bold sans title (DGW 20.66 pt), author around 14.35 pt, date, framed artwork and credit.

## Page and type

- A4 measured 595.276 × 841.89. On body pages text spans approximately x 89.29 to 505.98 (416.69 wide). A 0.40 pt rule sits at y 64.07 under 8.97 pt running matter, author and update at left, bold short title at right. Body folio is right-aligned near y 800. First-page folio is centered. Use `\cfoot{}` and `\ofoot{\pagemark}` for running pages when matching these references. Stock KOMA integration centers the folio and adds 3.14 cm to text height, with 10 pt head separation and 0.5 inch foot skip.
- LuaTeX in all four PDFs. DAY and DCY use Latin Modern Roman, BGY and DGW use CMU Serif. Target the latter with LuaLaTeX. Stock package also requests Latin Modern Sans, Inconsolata, optional CJK and emoji fallbacks. Typical body 10.91 pt with microtype variations, Computer Modern math (CMMI, CMSY, CMR), scripts about 7.97 pt. Explicit pdfLaTeX uses its own font setup. Avoid manually stretching the text block.
- Bold Latin Modern Sans heading text is black. Only `§` and its number are purple (measured #bf0040). Sections 14.35 pt, subsections 11.96 pt. No trailing dot. Use native `\section`, `\subsection` and run-in `\paragraph`. Indent ordinary continuation paragraphs. Leave display skips, widow handling and proof spacing to TeX. Break long expressions into `align` or `aligned` at relations. Use `\eqref` for numbered displays. No spacing added by the editor.

## Environments in the pinned source

The current package uses keytheorems and tcolorbox. Earlier style versions may use thmtools and mdframed. Do not mix their keys. Numbered environments share thmcounter within each section. A subsection does not reset it. Use a starred form to suppress a number. Anchor the label inside the environment. Prefer `\Cref` for named results and `\ref` for solution headings. Link color RoyalBlue, external links RubineRed and citations ForestGreen.

| Native names | Treatment |
| --- | --- |
| theorem, lemma, proposition, corollary, assume | MidnightBlue bold sans heading (#006794 observed), 3 pt after heading break, upright body, TealBlue!5 background, 1 pt blue rule, inner arc 9 pt and outer arc 10 pt |
| example | Square corners, 0.5 pt RawSienna outline and bold serif heading (#974107 observed), Salmon!5 background, 3 pt after heading break |
| claim, algorithm | Breakable, ForestGreen!5 wash, 2 pt ForestGreen left rule, ForestGreen!70!black bold sans heading followed by dash. Confirmed in official notes and package, not inferred from a walkthrough |
| remark | Small upright type around 9.96 pt, inline bold head, pale RedViolet!5!gray!5 field and 3 pt black left rule. Measured 2.99 pt in BGY p. 3 and DCY p. 11 |
| answer, conjecture, definition, exercise, fact, problem, ques | Unboxed. Inline dark blue bold serif label (blue!40!black), ordinary body, 8 pt above and below. OTIS practice lists have additional points and attribution conventions separate from this default |
| proof, soln, subproof | Italic lead, ordinary body, right-aligned open square for proof and solution, filled square for subproof. Use `\qedhere` if the proof ends in a display |

Theorem and example boxes have 12 pt before and after, 8 pt left/right and 6 pt top/bottom plus tcolorbox separation. Sidebars have 8 pt before and 10 pt left/right. The green sidebar has 6 pt top and bottom padding and zero after skip. Remarks have 3 pt top and 2 pt bottom padding. No generic panel around every paragraph. Use a bold green (#006600) run-in “Walkthrough.” followed by `walk` with bold (a), (b), … from the package. This label is a template choice. In DAY p. 2 the example's lower edge and whitespace suffice as separator. Do not insert a rule after every item. If specifically needed, `\hrulebar` is 0.95 of line width and 0.7 pt thick. Start a solutions section with linked subsections such as `\subsection{Solution \ref{ex:sum}}`. The IMO 2024 source explicitly selects `tcolorbox` with purplebox and a title for repeated statements, a separate solution-notes convention.

## Figures

Use a centered vector diagram adjacent to the argument. Leave open space for outward math labels and preserve scale. BGY p. 10 has strokes around 0.44–0.50 pt and larger point marks. DGW pp. 4–5 use thin construction lines, dashes and selective color. Prefer light translucent fills and high-contrast labels. The native asydef imports geometry, sets 10 pt labels, size 8 cm, AMS packages, PDF output and pdfLaTeX labels. The main document may still use LuaLaTeX. Keep external `asy` delimiters on separate lines. Use TikZ directly for native plots, grids and commutative diagrams. No conversion is implied.

## Regression checks

Render the original showcase and the minimal number theory example. Check first and running pages, black text, only the prefix colored, inline vs framed environments, missing glyphs, counter resets, hyperlinks, both vector diagrams, whitespace and equation overflow. Compare with the pages above after every style or toolchain update. Differences from historical templates must remain documented.

### Verified baseline

In the compiled LuaLaTeX showcase, page 2 has a 0.40 pt header rule from x 89.29 to 505.98 at y 64.07. The section prefix is #bf0040 with a 14.35 pt heading. The subsection measures 11.96 pt. These match the running-page measurements above. The lemma head is 10.91 pt in #006794. The claim head is #38835f with a 1.99 pt green rule. The remark has 9.96 pt bold CMU Serif and a 2.99 pt black rule. Both diagram pages contain vector paths and no embedded raster images. Five internal links were detected on page 2.

The expanded sample uses an author-only left header and a compact first page. The historical update line, separate illustrated cover, personal identifiers and practice-point metadata are deliberately omitted. The minimal fixture keeps the package defaults, including the title date. A later project-specific title page should be an explicit template choice.
