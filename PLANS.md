# Aura Handout Maker implementation roadmap

This is a working interpretation of the direct request and the attached reference brief. The original PROJECT_SPEC.md was unavailable. Phase numbers and gates below are provisional. Reconcile with the original before relying on them as its acceptance tests.

## 1. Local publishing workflow

1. Inventory existing tools, read the four supplied handouts and brief, compare the official style with its legacy precursor, and record origin and license. Produce the six context files.
2. Verify the supplied Number Theory example using stock evan.sty with the sexy option on 11 pt A4 scrartcl. Confirm searchable PDF text and visible section and theorem numbering. Diagnose missing tools and packages without replacing evan.sty.
3. Build a local compiler around isolated source snapshots, a real TeX executable and latexmk. Process generated Asymptote files explicitly. Verify the compiled document and diagnostics, failed builds, cross-references, and vector diagrams in a broad original fixture. Keep the fixture with its source.
4. Add a local library and editable LaTeX source. Provide save and reopen, imports and source downloads, project navigation, insertions and a numbered outline. Keep saved and compiled revisions distinguishable. Add a genuine PDF preview, pagination, zoom and repeatable export. Test user-visible errors, including a broken source line.
5. Bundle offline frontend assets, launch from Windows with a single script after prerequisite setup, document environment checks, and test in a browser. Verify separately on Windows before claiming platform support.

## 2. Authoring and editorial tools

Add a project file tree, linked assets and custom macros. Introduce a ProseMirror or TipTap document view only after round-trip checks for unknown TeX, verbatim blocks, comments, nested displays and labels. Retain raw spans for unsupported structures and use KaTeX only as optional input feedback. Add templates for solutions, lectures, exercises and problem sets. Test rewriting and undo across algebra, analysis, topology, probability, geometry, logic and other subjects without a subject whitelist.

## 3. Diagrams and long documents

Extend native compilation to independent diagram files, side-by-side figure previews, source navigation and incremental caching by source and dependencies. Validate geometry labels, commutative diagrams and plots. Handle bibliographies, indices, large projects and safe source archives. Any converter must list supported primitives and retain unsupported source intact. Compare full solutions, margins and running matter with the style guide.

## 4. Local handwriting workstream

Obtain permissioned handwritten PDF fixtures with verified transcription, varied notation and poor scans. Benchmark page rendering, independent region segmentation, prose and formula recognition offline on Windows CPU first. Compare model licenses, memory, speed, symbol accuracy, exact formula match, missed lines, block order and environment classification against human ground truth. Retain page coordinates and original crops. Require visible uncertainty, side-by-side correction, explicit review and undo. Test with network disabled and no cached API services. A typeset handout is not handwriting evidence.

## 5. Release validation

Test clean Windows installations, upgrades, Unicode paths, offline restarts, concurrent tabs, cancellation, recovery and backup. Record dependency versions, licenses and reference PDF differences. Include controlled failure cases for absent fonts, engines, style dependencies and diagrams. Check keyboard traversal and long sessions. Use the original acceptance suite if recovered.
