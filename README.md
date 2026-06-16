# OHS Exam Prep — Interactive Animated MCQ Quiz

An interactive, animated, mobile-friendly study tool for the **Üsküdar University OHS401 / OHS404**
(Occupational Health & Safety) final exam. It bundles **69 multiple-choice questions** merged from three
course sources into two modes: **Study** and **Quiz**.

> No build tools, no frameworks, no internet required. Pure HTML + CSS + JavaScript — just open it.

## ✨ Features

### 📚 Study Mode
- Browse every question grouped by topic, with the **correct answer highlighted** and a **plain-English explanation**.
- Filter by topic tabs and a live **keyword search**.
- Tap a card to expand/collapse; **"Mark as reviewed"** fills a progress bar so you know what's left.
- Progress is saved between visits (localStorage).

### 🎯 Quiz Mode
- Pick topics, number of questions (10 / 20 / 30 / all), shuffle, and an optional count-up timer.
- **Instant feedback** (default): see correct/incorrect immediately with the explanation, plus confetti on correct answers.
- **Exam mode** toggle: results hidden until you submit, with the ability to go back and change answers.
- **Animated results screen**: score ring, pass/fail banner, **per-topic breakdown**, and a full **review list**.
- **Retry wrong only**, **retry same quiz**, or build a **new quiz**.
- Keyboard shortcuts on desktop: `1–4` / `A–D` to answer, `→`/`Enter` next, `←` back.

### 📱 Built for phones
- Responsive down to ~360px, big tap targets, animated aurora background.
- Respects `prefers-reduced-motion`; a 🎞️ button in the header toggles animations on/off.

## 🗂️ Topics

| Topic | Questions |
| --- | --- |
| Risk Assessment & Hazard Identification | 24 |
| Ergonomics & REBA | 36 |
| General OHS & Hazards | 9 |

## 🚀 Run it

Just open `index.html` in any modern browser. For full functionality (no browser file restrictions) serve it:

```bash
cd OHS-Final
python3 -m http.server 8000
# then open http://localhost:8000
```

### Deploy to GitHub Pages
1. Push this repo to GitHub.
2. **Settings → Pages → Build and deployment → Source: Deploy from a branch.**
3. Choose your branch and `/ (root)`, save. Your quiz will be live at `https://<user>.github.io/<repo>/`.

## 📁 Structure
```
index.html        App shell (home, study, quiz config, runner, results)
css/styles.css    Dark neon theme, responsive layout, animations
js/questions.js   Question bank + topic metadata
js/app.js         All app logic (routing, study, quiz engine, scoring, confetti)
```

## 📝 Content note
Questions, answers and explanations come from the provided OHS401/OHS404 course answer keys and practice sets.
Where an answer differs between booklet variants (e.g. fire-class questions), both variants are included and the
course answer key is followed.

---
Study smart, stay safe. ⛑️
