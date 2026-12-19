# Resume Match Analyzer

A lightweight, browser-based resume and job description comparison tool. Matchboard highlights recognized skills and keywords, estimates coverage, and exports a text report.

## Features

- Responsive interface with word counts and an example to try
- Paste text or import UTF-8 `.txt` files up to 2 MB each
- Recognizes common technical and workplace skills, including several aliases
- Shows matched and missing terms with actionable suggestions
- Downloads a plain-text report
- Runs entirely in the browser with no account, API key, or external dependencies

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Select **Load example**, or paste your resume and job description.
4. Select **Analyze match**. Use **Save report** to download the results.

Alternatively, serve the folder over HTTP using Python 3. From the repository directory, run

```sh
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). On systems where Python 3 is named `python3`, use that command instead. Press Ctrl+C to stop the server.

## Tests

With Node.js 18 or newer installed, run

```sh
node --test tests/analyzer.test.cjs
```

## How scoring works

The analyzer finds recognized skills in the job description and up to eight additional English keyword candidates. Recognized skills carry weight 2 and other keywords carry weight 1. The score is the percentage of total weight matched in the resume, rounded to the nearest integer. Matching is case-insensitive and supports listed aliases. Keyword candidates are selected by frequency after common words and recognized skills are removed.

This is a simple keyword heuristic. It does not assess proficiency, context, or hiring suitability. Review suggestions for accuracy and include only skills you actually have. PDF and Word files are not imported directly. Copy their text into the fields first.

## Privacy

Document text stays in the current browser page. The app does not send it to a server or save it to browser storage. Downloaded reports contain the matched and missing terms, so handle them appropriately.

## Project files

```text
resume-match-analyzer/
├── index.html
├── styles.css
├── analyzer.js
├── app.js
├── tests/
│   └── analyzer.test.cjs
├── README.md
├── LICENSE
└── .gitignore
```

## Publish to GitHub

Create an empty repository on GitHub, then run the following from this folder. Replace `YOUR-USERNAME` with your GitHub username and adjust the repository name if needed.

```sh
git init
git add .
git commit -m "Initial resume match analyzer"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/resume-match-analyzer.git
git push -u origin main
```

For a hosted demo, enable GitHub Pages in the repository settings under **Pages**, choosing the `main` branch and root folder as the deployment source.

## License

MIT. See [LICENSE](LICENSE).
