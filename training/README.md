# SleepText neural model training

The neural engine uses the fixed architecture:

**83-150-160-170-180-180-170-160-150-512**

The training program is an offline build tool. Website visitors never run it, install Python, or train the shared model. The exported models/ files are published with the site and loaded automatically by the browser.

## Prepare the dataset

Create training/training-data.jsonl, one JSON object per line:

{"topic":"travel","mood":"neutral","level":"mild","location":"none","objects":[],"text":"the train is waiting near the station"}
{"topic":"animals","mood":"happy","level":"nonsense","location":"bedroom","objects":["cat"],"text":"the cat is looking for the little door"}

Use original, varied examples. Cover all topics, moods, drowsiness levels, optional locations, and combinations of objects. The trainer splits whole messages into training and validation sets before making next-token examples, so words from one message cannot leak into both sets.

At least 30 records are required as a technical minimum, but that is not enough for a useful model. Aim for thousands of varied, well-balanced examples. More unique vocabulary may exist in the data than the model can hold; the model uses a fixed 512-token vocabulary and maps other words to the unknown token.

## Import a user's exported Training Mode data

A user can export their personal examples from the website. To convert that export into the official training dataset:

python training/import_personal_training.py path/to/sleeptext-my-training.json --append

Without --append, the importer replaces training/training-data.jsonl. Review and curate imported examples before training or publishing the shared model. The export is user-provided data; it does not automatically become the official model.

## Train and export

python -m pip install numpy
python training/train_model.py

The trainer writes:

- models/sleeptext-neural-v1.bin — Float32 embedding table, dense weights, and biases.
- models/sleeptext-neural-v1.json — architecture, fixed vocabulary, and training metadata.

The binary layout is little-endian Float32: 512 × 8 embeddings, then each dense layer's output-major weight matrix followed by its bias vector. Both the embeddings and dense parameters are trained with Adam. Validation is split by complete message, and training uses early stopping.

## Personal training versus the shared model

Website Training Mode stores up to 250 examples in the user's browser. It adds a private, context-matched word-transition memory that biases the neural engine's next-token choices. It does not rewrite the shared neural weights, and it does not upload examples. Users can export or clear their examples.

The official base model is a separately curated and trained package. A maintainer may review selected exported examples, add approved examples to the official dataset, and regenerate the shared model. Personal data never silently becomes shared training data.

## Agent Five reuse note

Agent Five's PPO learning worker is designed for policy optimization, not next-word classification. SleepText therefore uses its own supervised cross-entropy training pipeline. The reusable idea is to keep expensive learning outside the UI thread; no Agent Five task-specific policy logic is copied.
