# Learning Tracker

A plain **HTML/CSS/JS** static page that keeps a record of everything you **research, learn, and practice**. No frameworks, no backend, no DB, and everything works when double‑clicks `index.html` or serves on GitHub Pages.

---

## Repository file layout

```
C:\Users\sathish\kalvi/
├── index.html
├── styles.css
├── app.js
├── data.js
├── README.md
└── .gitignore
```

## Quick install (local clone)

```bash
cd C:\Users\sathish\kalvi
mkdir .git && git init
git add .
git commit -m "Initial Learning Tracker"
```

## Link the remote (GitHub)

Replace `<USERNAME>` and `<REPO>` (lower‑case) with your GitHub handle and repo name.

```bash
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git branch -M main          # rename your branch to 'main' (optional)
git push -u origin main
```

After pushing, open the repo in **GitHub → Settings → Pages**, flip **Enable** for the `main` branch, and the site becomes live at:
```
https://<USERNAME>.yourdomain.com/
```

*(The `yourdomain.com` is set when you enable *Pages*; push once, then Pages is served from `index.html` on the main branch.)*

## No secrets or tokens in the repo

All configuration uses plain commands — nothing in the file contents or scripts.

---

## How the learning data is stored

- **`data.js`** is the single script that writes the global `window.LEARNING_DATA` object.  
  Each `topic` entry follows this schema:
  ```json
  {
    id: string,
    title: string,
    category: string,
    status: "planned" | "in-progress" | "completed" | "parked",
    dateStarted: string (YYYY-MM-DD),
    lastUpdated: string (YYYY-MM-DD),
    summary: string,
    keyPoints: [string],
    research: [{ note: string, url: string }],
    practice: [{ task: string, code: string, result: string }],
    mistakesAndDoubts: [string],
    confidence: number (1‑5),
    nextStep: string,
    reviseOn: string (date OR ""),
    log: [{ date: string, note: string }, …]
  }
  ```
  `window.LEARNING_DATA.topics` is an array of those topic objects.

## Commands to use (local)

```bash
git checkout main        # switch to main
git pull origin main     # fetch any updates
git add .
git status              # see status/logs
```

---

### Files created this session

- `index.html` — the static page UI.
- `styles.css` — basic responsive layout.
- `app.js` — UI hooks (search, status-filter, re‑render topics).
- `data.js` — holds `window.LEARNING_DATA` with two sample topics.
- `README.md` — project overview and GitHub Pages steps.
- `.gitignore` — avoids .git, cache files, etc.
```
"# LT" 
