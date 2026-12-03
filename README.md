# SleepText

A button-based, word-level trigram sleep-text generator for GitHub Pages.

Choose how drowsy the sender is, then choose a topic, optional objects, an optional location, and a mood. SleepText builds each message one word at a time from topic-specific word-transition patterns, then simulates the mistakes of someone texting while half-asleep.

## Features

- Three drowsiness levels: **Mild**, **Nonsense**, and **WHAT??**.
- 15 topics, including gaming, school, animals, food, technology, family, music, sports, weather, travel, chores, shopping, and dreams.
- 24 selectable objects, with multi-select support.
- 14 optional locations.
- Seven moods: panicked, worried, neutral, happy, sad, scared, and angry.
- A trigram Markov model that predicts each next word from the previous two words.
- Deliberate opening and transition anchors such as “can you,” “when will,” and “tell the.”
- Topic corpora plus weighted influence from selected objects, locations, and moods.
- Sleep-typing effects: phonetic typos, adjacent-letter swaps, accidental repeated letters, dropped words, word duplication, merged words, broken-up words, and random letters inserted inside words.
- Different corruption profiles for each drowsiness level.
- Copy generated messages to the clipboard.
- Responsive layout for phones and desktops.
- No text inputs, backend, API key, external fonts, or build step.

## Run locally

Open `index.html` in a browser, or serve the folder with any static web server.

## GitHub Pages

In repository **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.

The site address is:

`https://catxproductions.github.io/SleepText/`

## Files

- `index.html` — page structure and button selections
- `style.css` — responsive styling
- `script.js` — topic word-level trigram model, sentence construction, and sleep-typing effects

SleepText is intentionally incoherent. Generated messages are random entertainment, not meaningful communication.
