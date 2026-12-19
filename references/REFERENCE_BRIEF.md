# Aura Handout Maker — Reference Materials and Formatting Instructions

Before implementing the mathematical document generation system, thoroughly analyze the following local and online reference materials.

The objective is to reproduce authentic, elegant mathematical handout formatting using Evan Chen's actual LaTeX style, rather than creating a superficial imitation.

## 1. User-provided reference files

I will provide two or three mathematical handout PDFs demonstrating my preferred formatting.

I may also provide:

- My existing version of `evan.sty`.
- Sample mathematical solution PDFs.
- Sample LaTeX source files.
- Sample Asymptote code.
- Handwritten mathematical notes in PDF format.

These files will be available inside the `references/` directory.

Inspect all relevant files before implementing the document styling system.

My supplied PDFs are the primary authority for my preferred mathematical formatting.

When my supplied references differ from the online references, prioritize my supplied references.

Do not assume that every reference document uses the same version of `evan.sty`.

## 2. Official Evan Chen style package

### Reference 1 — Actual evan.sty source

https://github.com/vEnhance/dotfiles/blob/main/texmf/tex/latex/evan/evan.sty

Purpose:

- Inspect the complete style package.
- Identify supported mathematical environments.
- Identify package options.
- Understand theorem numbering.
- Understand colors and typography.
- Understand section heading formatting.
- Understand Asymptote integration.
- Identify dependencies.
- Preserve copyright and license notices.

Use the genuine package rather than recreating it.

### Reference 2 — Raw style file

https://raw.githubusercontent.com/vEnhance/dotfiles/main/texmf/tex/latex/evan/evan.sty

Purpose:

Download the original source directly when a local copy has not been supplied.

Prefer the user's supplied version when available.

### Reference 3 — Complete Evan Chen dotfiles repository

https://github.com/vEnhance/dotfiles

Purpose:

Inspect supporting LaTeX configuration, macros, compilation utilities, and mathematical publishing tools where relevant.

Do not unnecessarily copy unrelated configuration files.

### Reference 4 — Legacy evan.sty

https://github.com/vEnhance/dotfiles/blob/main/texmf/tex/latex/evan/evan-legacy.sty

Purpose:

Support older handouts whose appearance or diagram dependencies differ from the current package.

Do not automatically substitute the legacy version for the current version.

### Reference 5 — Evan Chen's official LaTeX FAQ

https://web.evanchen.cc/faq-latex.html

Purpose:

Understand the intended usage of `evan.sty`, package options, colored theorem environments, section headings, document classes, and compilation workflow.

Pay particular attention to the `sexy` option and `scrartcl` document class.

Verify all formatting against the actual supplied package.

## 3. Mathematical handout references

### Reference 6 — Complete olympiad handout collection

https://web.evanchen.cc/olympiad.html

Purpose:

Study professional mathematical lecture notes across algebra, geometry, number theory, and combinatorics.

Follow the PDF and GitHub source links for representative handouts.

Analyze how the original author structures mathematical content.

### Reference 7 — Introduction to Functional Equations

PDF:

https://web.evanchen.cc/handouts/FuncEq-Intro/FuncEq-Intro.pdf

Source directory linked by the author:

https://github.com/vEnhance/web.evanchen.cc/tree/main/handouts/FuncEq-Intro

Purpose:

Study algebraic handout formatting, theory sections, mathematical examples, equations, exercises, and problem presentation.

### Reference 8 — Bashing Geometry with Complex Numbers

PDF:

https://web.evanchen.cc/handouts/cmplx/en-cmplx.pdf

Source directory linked by the author:

https://github.com/vEnhance/web.evanchen.cc/tree/main/handouts/cmplx

Purpose:

Study the presentation of definitions, propositions, lemmas, theorems, mathematical formulas, proofs, and diagrams within a unified mathematical handout.

### Reference 9 — Constructing Diagrams

PDF:

https://web.evanchen.cc/handouts/Constructions/Constructions.pdf

Source directory linked by the author:

https://github.com/vEnhance/web.evanchen.cc/tree/main/handouts/Constructions

Purpose:

Study mathematical diagram construction, clarity, placement, proportions, labels, and geometric presentation.

### Reference 10 — Intro to Proofs for the Morbidly Curious

https://web.evanchen.cc/handouts/NaturalProof/NaturalProof.pdf

Purpose:

Study mathematical exposition, logical structure, definitions, proofs, and long-form mathematical writing.

### Reference 11 — Additional mathematical publications

https://web.evanchen.cc/publications.html

Purpose:

Study mathematical lecture notes and publications beyond olympiad mathematics.

Aura Handout Maker must support general mathematics rather than being limited to geometry or olympiad problems.

### Reference 12 — Evan Chen's website source repository

https://github.com/vEnhance/web.evanchen.cc

Purpose:

Locate source files corresponding to mathematical handouts and online documentation.

Use the source files to understand the relationship between LaTeX commands and the resulting PDF appearance.

## 4. Mathematical solution-writing references

### Reference 13 — Complete olympiad solution archive

https://web.evanchen.cc/problems.html

Purpose:

Study professional mathematical solution formatting.

This archive contains IMO, USAMO, EGMO, and other competition solution documents.

Follow both PDF and TeX links.

### Reference 14 — IMO 2024 Solution Notes

PDF:

https://web.evanchen.cc/exams/IMO-2024-notes.pdf

TeX source linked by the author:

https://web.evanchen.cc/exams/IMO-2024-notes.tex

Purpose:

Study:

- Problem statements.
- Solution headings.
- Claims.
- Subclaims.
- Remarks.
- Alternative solutions.
- Mathematical proofs.
- Colored geometric diagrams.
- Running headers.
- Table of contents.
- Source attribution.
- Mathematical typography.

This is a primary reference for the solution-writing mode.

### Reference 15 — IMO 2020 Solution Notes

PDF:

https://web.evanchen.cc/exams/IMO-2020-notes.pdf

TeX source linked by the author:

https://web.evanchen.cc/exams/IMO-2020-notes.tex

Purpose:

Study the formatting of solutions across different mathematical disciplines, including advanced geometry, algebra, number theory, and combinatorics.

Pay particular attention to the presentation of geometry solutions and their diagrams.

### Reference 16 — Additional solution-writing examples

Use the IMO 2023, IMO 2025, and USAMO solution documents available through:

https://web.evanchen.cc/problems.html

Purpose:

Compare multiple solution documents to identify consistent formatting conventions rather than deriving the entire design from a single PDF.

### Reference 17 — Evan Chen's mathematical blog

https://blog.evanchen.cc/

Purpose:

Study mathematical exposition and supplementary examples of mathematical writing where relevant.

Do not copy unrelated blog content into generated handouts.

## 5. Asymptote and mathematical diagram references

### Reference 18 — Evan Chen's official Asymptote guide

https://web.evanchen.cc/asyguide.html

Purpose:

Understand:

- Evan Chen's actual Asymptote workflow.
- Integration with LaTeX.
- Mathematical diagram source code.
- Diagram compilation.
- Geometry modules.
- Default Asymptote configuration.
- Label typography.
- Vector PDF output.
- Automated compilation using latexmk.

Follow the gallery source-code links on this page.

This is the primary reference for implementing the diagram studio.

### Reference 19 — Official Asymptote documentation

https://asymptote.sourceforge.io/

Purpose:

Implement correct native Asymptote support.

### Reference 20 — Asymptote source repository

https://github.com/vectorgraphics/asymptote

Purpose:

Inspect supported compilation options, modules, examples, and integration mechanisms.

### Reference 21 — TikZ and PGF

https://tikz.dev/

https://ctan.org/pkg/pgf

Purpose:

Implement native TikZ support and optional Asymptote-to-TikZ conversion for supported constructions.

Never claim universal conversion compatibility.

### Reference 22 — Mathematical diagram inspiration

https://web.evanchen.cc/geombook.html

Purpose:

Study professional geometric diagram presentation and mathematical typography.

Use only legally accessible material.

Do not redistribute copyrighted book content.

## 6. Independent handwritten PDF recognition

The user will upload handwritten mathematical notes as complete PDF documents.

The application must process them locally and generate structured LaTeX using the selected mathematical style.

Do not require screenshots as the primary input.

Do not use ChatGPT, Codex, OpenAI API, Mathpix API, Claude API, Gemini API, or other paid external inference services during normal application operation.

Evaluate the following technologies.

### Reference 23 — PyMuPDF

https://pymupdf.readthedocs.io/

https://github.com/pymupdf/PyMuPDF

Purpose:

PDF loading, page rendering, text-layer extraction, page cropping, and region extraction.

### Reference 24 — OpenCV

https://github.com/opencv/opencv

https://docs.opencv.org/

Purpose:

Handwritten page preprocessing, rotation correction, noise reduction, contrast enhancement, and image segmentation.

### Reference 25 — TrOCR

https://huggingface.co/microsoft/trocr-base-handwritten

Purpose:

Evaluate local handwritten text recognition.

Do not assume that general handwritten text recognition is sufficient for complex mathematical expressions.

### Reference 26 — Pix2Text

https://github.com/breezedeus/Pix2Text

Purpose:

Evaluate mathematical expression recognition, document layout recognition, and PDF-to-structured-text conversion.

### Reference 27 — UniMERNet

https://github.com/opendatalab/UniMERNet

Purpose:

Evaluate mathematical expression recognition and conversion into LaTeX.

### Reference 28 — LaTeX-OCR

https://github.com/lukas-blecher/LaTeX-OCR

Purpose:

Evaluate image-to-LaTeX recognition for mathematical formulas.

### Reference 29 — PaddleOCR

https://github.com/PaddlePaddle/PaddleOCR

Purpose:

Evaluate text recognition, document layout processing, and available mathematical recognition capabilities.

### Reference 30 — Hugging Face Transformers

https://github.com/huggingface/transformers

https://huggingface.co/docs/transformers/

Purpose:

Run compatible pretrained recognition models locally.

### Reference 31 — PyTorch

https://pytorch.org/

Purpose:

Local machine learning inference using CPU or supported GPU acceleration.

### Reference 32 — ONNX Runtime

https://onnxruntime.ai/

Purpose:

Evaluate optimized local inference where compatible models are available.

### Recognition implementation requirements

Do not install every recognition library unnecessarily.

Benchmark candidate models using the user's actual handwritten mathematical PDFs.

Select models according to:

- Mathematical recognition accuracy.
- Handwritten text accuracy.
- Hardware requirements.
- Windows compatibility.
- Offline capability.
- Processing speed.
- Model licensing.
- Installation complexity.

The recognition system must distinguish mathematical environments such as theorems, claims, remarks, definitions, lemmas, proofs, examples, exercises, and solutions.

Preserve every mathematical statement and proof step.

Flag uncertain expressions for manual review.

Never fabricate unreadable mathematical content.

## 7. LaTeX compilation infrastructure

### Reference 33 — TeX Live

https://tug.org/texlive/

Purpose:

Support genuine local LaTeX compilation.

### Reference 34 — MiKTeX

https://miktex.org/

Purpose:

Support existing Windows LaTeX installations.

### Reference 35 — latexmk

https://ctan.org/pkg/latexmk

Purpose:

Automate repeated LaTeX compilation, reference resolution, and diagram integration.

### Reference 36 — CTAN

https://ctan.org/

Purpose:

Locate official LaTeX package documentation and required dependencies.

### Reference 37 — Overleaf

https://www.overleaf.com/

https://github.com/overleaf/overleaf

Purpose:

Study mature mathematical editing workflows, project organization, source editing, compilation logs, and PDF previews.

Do not copy proprietary services or violate applicable software licenses.

Aura Handout Maker must not inherit artificial subscription quotas or compilation time limits.

### Reference 38 — TeXstudio

https://www.texstudio.org/

https://github.com/texstudio-org/texstudio

Purpose:

Study professional LaTeX editing workflows, mathematical autocomplete, error diagnostics, and source navigation.

## 8. Application development references

### Reference 39 — React

https://react.dev/

Purpose:

Build the application interface.

### Reference 40 — TypeScript

https://www.typescriptlang.org/

Purpose:

Maintain a reliable, type-safe frontend codebase.

### Reference 41 — Vite

https://vite.dev/

Purpose:

Provide a lightweight frontend development and build system.

### Reference 42 — Monaco Editor

https://github.com/microsoft/monaco-editor

Purpose:

Implement a professional LaTeX and Asymptote source editor.

### Reference 43 — TipTap

https://tiptap.dev/

Purpose:

Implement structured mathematical document blocks and visual editing.

### Reference 44 — ProseMirror

https://prosemirror.net/

Purpose:

Implement robust structured document editing, transactions, and document transformations where necessary.

### Reference 45 — PDF.js

https://github.com/mozilla/pdf.js

https://mozilla.github.io/pdf.js/

Purpose:

Render the genuine compiled PDF inside the browser.

Also use it for viewing uploaded handwritten PDFs.

### Reference 46 — KaTeX

https://katex.org/

Purpose:

Provide immediate mathematical expression rendering inside the visual editor.

KaTeX must not replace genuine LaTeX compilation for the final document.

### Reference 47 — FastAPI

https://fastapi.tiangolo.com/

Purpose:

Implement the local backend, compilation service, recognition service, and project-management endpoints.

### Reference 48 — SQLite

https://www.sqlite.org/

Purpose:

Implement reliable local project storage, document metadata, problem libraries, and revision history.

### Reference 49 — Playwright

https://playwright.dev/

Purpose:

Implement automated browser testing and verify complete application workflows.

## 9. Codex development references

### Reference 50 — Codex documentation

https://developers.openai.com/codex/

Purpose:

Follow supported development workflows and persistent project instructions.

### Reference 51 — Codex IDE integration

https://developers.openai.com/codex/ide

Purpose:

Support development inside the user's VS Code workspace.

### Reference 52 — Codex source repository

https://github.com/openai/codex

Purpose:

Consult relevant development-agent documentation when necessary.

Codex is exclusively a development tool.

It must never become a runtime dependency of Aura Handout Maker.

## 10. Mandatory reference analysis

Before finalizing the document styling system:

1. Inspect my supplied reference PDFs visually.
2. Inspect the supplied `evan.sty` source.
3. Read Evan Chen's official LaTeX FAQ.
4. Inspect representative online handouts.
5. Inspect representative IMO solution notes.
6. Obtain their corresponding LaTeX source files where available.
7. Inspect Evan Chen's Asymptote guide and source-code examples.
8. Compare the rendered PDFs with the corresponding LaTeX commands.
9. Identify the precise mathematical formatting conventions.
10. Record the findings in STYLE_GUIDE.md.

Do not rely only on PDF text extraction.

Render representative PDF pages and visually inspect them.

Analyze:

- Font families.
- Font sizes.
- Heading weights.
- Section colors.
- Mathematical typography.
- Page margins.
- Running headers.
- Page numbering.
- Theorem boxes.
- Lemma boxes.
- Definition styling.
- Claim formatting.
- Green vertical rules.
- Gray vertical rules.
- Remark formatting.
- Problem environments.
- Proof formatting.
- Solution formatting.
- Walkthrough separators.
- Equation spacing.
- Diagram colors.
- Diagram line thicknesses.
- Diagram labels.
- Figure placement.
- Whitespace.

Do not guess the appearance of an environment when the actual source is available.

Do not assume that every mathematical environment should have a colored box.

Use simple, elegant mathematical formatting.

## 11. Reference priority

When resolving conflicting design conventions, follow this priority:

1. Explicit user instructions.
2. User-provided reference PDFs and LaTeX files.
3. User-provided version of evan.sty.
4. Official Evan Chen handouts and solution notes.
5. Official Evan Chen documentation.
6. General mathematical publishing conventions.

Record any unresolved differences.

Do not silently substitute a different visual style.

## 12. Style verification

Create a representative mathematical handout containing:

- Title and author.
- Sections and subsections.
- Theory.
- Definitions.
- Theorems.
- Lemmas.
- Propositions.
- Claims.
- Remarks.
- Examples.
- Problems.
- Proofs.
- Exercises.
- Walkthroughs.
- Solutions.
- Aligned equations.
- Cross-references.
- Asymptote diagrams.
- TikZ diagrams.

Compile this handout using the genuine LaTeX engine.

Render the resulting PDF pages.

Compare them visually against the supplied reference documents.

Refine the formatting until the intended appearance is achieved.

Store the sample source and compiled output as regression-test fixtures where permitted.

## 13. Licensing and accessibility

Respect the licenses of all source files, libraries, pretrained models, and reference materials.

Do not assume that publicly accessible mathematical content is freely redistributable.

Use reference handouts to study formatting, not to populate the application with copied mathematical content without permission.

If an online reference cannot be accessed, report the exact unavailable link and ask the user to provide a local copy when necessary.

Do not pretend to have inspected inaccessible references.

Download necessary dependencies and models during initial setup where permitted.

After installation, the completed application must not require these online references to remain accessible.

## 14. Final instruction

Use these references to build Aura Handout Maker as a mature, independent mathematical publishing application.

Prioritize authentic LaTeX typesetting, mathematical fidelity, genuine compilation, unlimited local exports, and independent handwritten PDF recognition.

Do not create a superficial imitation of Evan Chen's style.

Implement the actual mathematical publishing workflow.