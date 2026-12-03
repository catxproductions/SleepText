# SleepText

A button-based, procedural sleep-text generator for GitHub Pages.

Pick a drowsiness level, topic, optional objects, optional location, and mood. SleepText combines those choices into a message and deliberately introduces sleep-typing mistakes.

## Features

- Three drowsiness levels: Mild, Nonsense, and WHAT??
- Button-only configuration — no text inputs.
- Single-select topic, level, location, and mood.
- Multi-select objects.
- Procedural sentence generation with typos, missing spaces, word merges, dropped words, and random letter intrusions.
- Copy generated messages to the clipboard.
- Responsive layout for phones and desktops.
- Runs entirely in the browser; no backend, API key, or build step.

## Run locally

Open `index.html` in a browser, or serve the folder with any static web server.

## GitHub Pages

In the repository settings, open **Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. The site will be published at:

`https://catxproductions.github.io/SleepText/`

## Files

- `index.html` — page structure and selection buttons
- `style.css` — responsive styling
- `script.js` — selection state and sentence-generation engine

SleepText is intentionally incoherent. Generated messages are random entertainment, not meaningful communication.
