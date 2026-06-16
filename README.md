# OHS Exam Prep — MCQ Trainer

A fast, lightweight, dark-mode study tool for the **Üsküdar University OHS401 / OHS404**
(Occupational Health & Safety) final exam. It bundles **69 multiple-choice questions** drawn from three
course sources into two modes: **Study** and **Quiz**.

> No build tools, no frameworks, no web fonts, no third-party requests, no internet required.
> Pure HTML + CSS + JavaScript, all local — it loads near-instantly.

## Features

### Study
- Browse every question grouped by topic, with the **correct answer highlighted** and a clear explanation.
- Filter by topic tabs and a live **keyword search**.
- Tap a card to expand/collapse; **"Mark as reviewed"** fills a progress bar so you know what's left.
- Progress is saved between visits (localStorage).

### Quiz
- Pick topics, number of questions (10 / 20 / 30 / all), shuffle, and an optional count-up timer.
- **Instant feedback** (default): see correct/incorrect immediately with the explanation.
- **Exam mode** toggle: results hidden until you submit, with the ability to go back and change answers.
- **Results screen**: score ring, pass/fail summary, **per-topic breakdown**, and a full **review list**.
- **Retry wrong only**, **retry same quiz**, or build a **new quiz**.
- Keyboard shortcuts on desktop: `1–4` / `A–D` to answer, `→`/`Enter` next, `←` back.

### Built for speed & phones
- System font stack (no font download), no animation loops, no canvas — minimal CPU and instant paint.
- Fully responsive down to ~360px with large tap targets.

## Topics

| Topic | Questions |
| --- | --- |
| Risk Assessment & Hazard Identification | 24 |
| Ergonomics & REBA | 36 |
| General OHS & Hazards | 9 |

## Run it locally

Open `index.html` in any modern browser. For full functionality serve it:

```bash
cd OHS-Final
python3 -m http.server 8000
# then open http://localhost:8000
```

## Live site (GitHub Pages)

This site is published from the `main` branch root. To enable or re-check Pages:

1. Repo → **Settings → Pages**.
2. **Build and deployment → Source: "Deploy from a branch"**.
3. **Branch: `main`**, **Folder: `/ (root)`** → **Save**.
4. After ~30–60s it goes live at **`https://walidkuzi.github.io/ohs-final/`**.

> The free plan requires the repo to be **public** for Pages. A `.nojekyll` file is included so the
> `css/` and `js/` folders are served as-is (no Jekyll processing).

## Structure
```
index.html        App shell (home, study, quiz config, runner, results)
css/styles.css    Charcoal + indigo dark theme, responsive layout
js/questions.js   Question bank + topic metadata
js/app.js         App logic (routing, study, quiz engine, scoring)
.nojekyll         Disables Jekyll on GitHub Pages
```

## Content note
Questions, answers and explanations come from the provided OHS401/OHS404 course answer keys and practice
sets. Where an answer differs between booklet variants (e.g. fire-class questions), both variants are
included and the course answer key is followed.
