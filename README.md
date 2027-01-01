# Learning Tracker

Plain HTML/CSS/JS static site that keeps a personal record of everything I research, study, and practice. Builds on `data.js` which creates `window.LEARNING_DATA`. Runs on double‑click or via GitHub Pages.

## Repository layout
```
C:\Users\sathish\kalvi/
├─ index.html
├─ styles.css      # CSS custom properties, light & dark themes
├─ app.js
├─ data.js
└─ README.md
```

## Goal
| Field          | Value          |
|----------------|----------------|
| title         | My Learning Tracker |
| deadline      | 2027-01-15   |
| weeklyHoursTarget | 8 |

## Topics (2 SAMPLE topics)
- T1 – Web Development: "HTML/CSS Foundations" – category `web` – status `in-progress` – deadline `2027-01-10`. Confidence 3. Research, practice tasks empty.
- T2 – Productivity & Metrics: "Weekly Hours & Deadlines" – category `other` – status `not-started`. Confidence 4.

All topics marked SAMPLE; no real URLs invented.

## Commands to run
```bash
git checkout main
git pull origin main   # fetch updates
git add .
git status
```

## File changes
- **`data.js`**: creates `window.LEARNING_DATA.topics` for the two sample topics; sets logs, tasks, tests, statuses.
- **`index.html`**: UI skeleton; the JS (`app.js`) dynamically renders topics, searches, filters.
- **`styles.css`**: theme (light/dark) and card styles.

## How the site calculates
- Progress % = number of `done` tasks / total tasks per topic. Show 0% if there are no tasks.
- Streak = days with at least one log, counting back from today, or from yesterday if today has no log yet.
- Weeks run Monday → Sunday; dates are local (YYYY-MM-DD).

## Edit & download
Open `data.js` to change topics, tasks, confidence, or dates. The "Download data.js" button (in HTML script) saves modified `data.js` to local storage. Changes are not saved on its own—review before downloading, then run `git commit`/GitHub Pages.