# Aura Handout Maker

An editor for single-file mathematical handouts. It can run locally or inside a private GitHub Codespace. The distribution includes the built browser interface, Python service, unchanged Evan Chen style, original examples and their genuinely compiled PDFs. The compiler needs TeX Live and Asymptote on the machine running the service.

## Start on Windows

1. Extract the complete ZIP into a writable folder. Leave the subfolders together.
2. Install [Python 3.12](https://www.python.org/downloads/windows/) with the Python launcher, a current full [TeX Live](https://tug.org/texlive/windows.html) installation with updated packages, and [Asymptote](https://asymptote.sourceforge.io/). If these are already installed, check the versions first. TeX Live 2026 with the November 2026 LaTeX kernel was used for development. See the font notes below.
3. Double-click **Start Aura Handout Maker.cmd**. The first launch creates a local `.venv` and installs the Python packages in `requirements.txt`. This first step needs internet access or a local Python package cache. Subsequent launches use the installed packages. No Node installation is required for normal use.
4. Keep the console open while editing. The launcher opens your browser on 127.0.0.1. If the browser does not appear, copy the address printed in the console. Press Ctrl+C there when finished.

The Windows launcher is provided for local testing. It has not been run on Windows in this project session. If a managed computer requires an offline Python install, create the virtual environment and use `.venv\Scripts\python.exe -m pip install --no-index --find-links PATH_TO_WHEELS -r requirements.txt` with a matching wheel collection.

## Run in GitHub Codespaces (cloud, no local installation)

This repository includes a Codespaces development container. It uses a full TeX Live container (including the diagram toolchain), installs the Python dependencies automatically, and starts the app on port 8000. Startup is retried automatically when you attach to the Codespace.

1. Push the complete project folder to a GitHub repository. Keep the `.devcontainer/` folder and `scripts/codespaces-start.sh` in the repository root.
2. On GitHub, open the repository, choose **Code → Codespaces → Create codespace on main** (or the branch you uploaded).
3. The first container build downloads the full TeX Live image and can take a while. When the Codespace finishes creating, the **Aura Handout Maker** port opens in a browser. Otherwise, open the **Ports** tab and click port 8000.
4. Use the app normally. You should not need to open a terminal or run a command. Its SQLite library is stored in the Codespace user's home directory, not in the Git repository. Download important `.tex` sources and PDFs as backups.

The forwarded port is configured as **private**. Keep it private. The app compiles TeX and Asymptote, which are executable inputs; this project does not provide an operating-system sandbox for arbitrary documents. Do not change the port visibility to Public or use this configuration as a public multi-user service. Anyone who needs their own copy should create their own Codespace.

**GitHub Pages is not a substitute:** Pages can host static files, but this application needs a running Python API and local TeX/Asymptote executables to save documents and compile PDFs. The Codespaces setup runs the full application in the cloud instead.

The app is started automatically when the Codespace starts or when you attach to it. If it still does not open, check the Codespaces **Ports** tab for port `8000`. The environment is intentionally single-user and uses one server process.

## TeX and fonts

- The **Settings** panel reports the executable paths. A recognized executable alone does not prove that every package and font is present. Run `.venv\Scripts\python.exe start.py --check` after setup to typeset the minimal sample with pdfLaTeX and the diagram showcase with LuaLaTeX and Asymptote. This diagnostic leaves the library untouched.
- LuaLaTeX uses CMU Serif (cm-unicode), Latin Modern Sans and Roman Slanted, and the font family named [Inconsolata](https://fonts.google.com/specimen/Inconsolata). Install the original Inconsolata family if TeX only finds Inconsolatazi4. The style also specifies Noto Color Emoji and Noto Serif CJK TC as fallbacks. If needed, refresh the Lua font cache with `luaotfload-tool --update --force`. Initial font cache construction can take some time.
- To use pdfLaTeX for compatible documents, select it explicitly in Settings. It uses a different text font setup and has more limited Unicode coverage. No engine switch occurs automatically. Both engines need `asymptote.sty` when using the standard package options. An actual diagram also needs `asy` and pdfLaTeX for its labels.
- A current full TeX Live install is simplest. Small installations may lack KOMA-Script, keytheorems, tcolorbox, tikzfill, pgf, tikz-cd, derivative, yhmath, cleveref, mfirstuc, jknapltx, rsfs, isodate, substr, nextpage, todonotes, epigraph or other dependencies. Use the first missing filename in **Build log** to locate the relevant package. Update the LaTeX kernel and packages together.
- For existing [MiKTeX](https://miktex.org/) installations, ensure latexmk, Perl, Asymptote, fonts and all packages are installed locally in advance. Disable automatic package fetching for offline use. This combination remains unverified.

## Use the editor

Open **Handout library** to choose the expanded *Number Theory* sample or *Counting in Two Directions*, which includes both diagram systems. **New handout → Minimal example** starts with the theorem supplied in the request. The minimal sample only cleans up the pasted line escapes and HTML space. Blank handouts escape the new title as plain text. The library name is independent of the document title and author in the source.

- The document menu beside the product name opens, imports, renames and downloads source. Importing a UTF-8 `.tex` file creates a separate local handout. Keep a copy of your original. Monaco may normalize mixed line endings on edit.
- Use **Insert** for markup, or edit the complete source. Select a passage to wrap it in an environment. Use the outline for simple section navigation. Counters and hyperlinks in the output are computed by LaTeX. Write labels inside their environments, then use `\Cref{...}` or `\eqref{...}`.
- Use **Compile** or Ctrl+Enter, then **Export PDF**. The samples produce vector graphics and selectable PDF text. Follow an internal cross-reference in the preview to jump to its target. External links are inactive in this viewer. There is no quota or time limit. Use **Cancel** for an unwanted build. The app retains the last good preview on error and marks outdated results. Correct unresolved references or missing glyphs before export. The first pass in a successful multi-pass log can contain temporary warnings.
- Source autosaves locally. The library holds the latest source and last successful PDF for each handout. Download a source copy to keep an older version. Ctrl+S requests a save immediately. Wait for **Saved locally** before closing. Saving and compiling are independent. In case of a concurrent editing conflict, download your current source before reloading.
- Click the read-only **evan.sty** file to inspect the authentic package. Its download action saves the style separately. To compile a downloaded source elsewhere, place it next to that style and install the same TeX dependencies.

**Trust boundary.** Only compile LaTeX and Asymptote that you trust. Both are programs running with your account's privileges. The loopback server, or the authenticated private Codespaces port, per-build working directories, disabled TeX shell escape and Asymptote safe mode reduce risk. They cannot isolate untrusted programs. Do not expose the service publicly or compile untrusted documents.

The library lives under `%LOCALAPPDATA%\Aura Handout Maker` on Windows or the user's local data directory elsewhere. The exact database path appears in Settings. Close the server before backing up this directory. Set `AURA_DATA_DIR` to choose another local folder. Deleting a browser cache does not remove the SQLite library.

## Other platforms and development

With the same TeX tools and fonts on PATH, run these commands in the extracted project.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python start.py --check
python start.py
```

For changes to the editor, run `npm ci` and `npm run build` in `frontend/` with Node 24. Serve the built assets using `python start.py` at the root. Do not open the HTML file directly. For tests, install `requirements-dev.txt` and provide Chromium on PATH or install it with `python -m playwright install chromium`. Run `python -m unittest discover -s tests -v` and `python tests/browser.py`. Both use temporary libraries. The test harness uses bounded waits for assertions. The application compiler has no duration ceiling.

## Scope and notices

This is the first local publishing workflow. Offline handwriting recognition, structured visual editing, multiple source files, custom media uploads, and a Windows installer remain future work. Consult IMPLEMENTATION_STATUS.md for evidence and limitations. The supplied formatting brief and STYLE_GUIDE.md describe the targets. The original PROJECT_SPEC.md was unavailable.

Evan Chen's evan.sty is distributed under the Boost Software License 1.0 with the notice inside references/evan.sty. See REFERENCES.md for its pinned source. Frontend licenses are recorded in aura/static/.vite/license.md and notices/. The four private reference PDFs remain outside the distribution.
