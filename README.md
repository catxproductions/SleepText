# SleepText

A local, button-driven sleep-text generator with two generation engines: a word-level trigram Algorithm and a separately trained Neural Network.

Choose a drowsiness level, topic, optional objects, optional location, and mood. SleepText constructs messages one token at a time and adds sleep-typing effects afterward.

## Features

- Three drowsiness levels: **Mild**, **Nonsense**, and **WHAT??**.
- 15 topics, 24 selectable objects, 14 locations, and seven moods.
- **Algorithm** engine: word-level trigram Markov generation.
- **Neural Network** engine: feed-forward next-token prediction using the fixed architecture **83-150-160-170-180-180-170-160-150-512**.
- **Personal Training Mode**: users can add example messages, export their examples, or clear them.
- Personal examples are stored in the browser and never overwrite the published base model.
- Personal examples add a bounded, context-matched next-token learning layer to neural generation.
- Sleep-typing effects: phonetic typos, adjacent-letter swaps, repeated letters, dropped words, merged words, broken-up words, and random letters inside words.
- Responsive layout for phones and desktops.
- No backend, API key, account, or visitor-side build step.

## Personal Training Mode

Open **Teach SleepText your style** below the generator. Choose the topic, mood, and drowsiness level in the main controls, then add an example message. Examples are saved locally in the current browser, where they create a private word-transition memory used to bias neural next-token predictions for matching settings.

This is a personal adaptation layer, not a rewrite of the official network weights. Each user's examples remain separate from the published base model and from other users. Training can be exported as JSON or reset at any time.

## Neural model package

The browser expects these files:

- models/sleeptext-neural-v1.json — architecture and fixed 512-token vocabulary.
- models/sleeptext-neural-v1.bin — little-endian Float32 embeddings, weights, and biases.

The current repository contains the offline trainer but does not yet include a trained model package. Until the official model is trained and published, the Neural Network selector reports that the model is pending; the Algorithm engine remains available.

## Train and export the official model

See [training/README.md](training/README.md) for the JSONL dataset format and offline training command. A future official model can be built from the maintainer's curated training examples and published with the site. Visitors do not need Python, training tools, accounts, or setup.

## Run locally

Open index.html in a browser, or serve the folder with a static web server.

## GitHub Pages

In repository **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/ (root)**.

Site: https://catxproductions.github.io/SleepText/

## Files

- index.html — page structure and controls
- style.css — responsive styling
- script.js — word-level generation, neural inference, and personal adaptation
- training/train_model.py — offline supervised trainer
- training/README.md — dataset and model-export instructions

SleepText is intentionally incoherent entertainment, not meaningful communication.
