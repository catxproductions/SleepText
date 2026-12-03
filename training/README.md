# SleepText neural model training

The neural engine uses the fixed architecture:

\`83-150-160-170-180-180-170-160-150-512\`

The training program is an offline build tool. Website visitors do not run it, install Python, or train the model. The trained \`models/\` files are published with the site and loaded automatically by the browser.

## Prepare the dataset

Create \`training/training-data.jsonl\`, one JSON object per line:

\`\`\`json
{"topic":"travel","mood":"neutral","level":"mild","location":"none","objects":[],"text":"the train is waiting near the station"}
{"topic":"animals","mood":"happy","level":"nonsense","location":"bedroom","objects":["cat"],"text":"the cat is looking for the little door"}
\`\`\`

Use original, varied examples. Cover all topics, moods, drowsiness levels, optional locations, and combinations of objects. Keep validation examples distinct at the sentence level; the trainer creates a deterministic held-out split.

At least 30 records are required to run the trainer, but that is only a technical minimum. It is not enough for a good language model. Aim for thousands of well-balanced original examples before publishing a model.

## Train and export

\`\`\`bash
python -m pip install numpy
python training/train_model.py
\`\`\`

The trainer writes:

- \`models/sleeptext-neural-v1.bin\` — Float32 embedding table, dense weights, and biases.
- \`models/sleeptext-neural-v1.json\` — architecture, fixed vocabulary, and training metadata.

The binary layout is little-endian Float32: 512 × 8 embeddings, then each dense layer's output-major weight matrix followed by its bias vector. The website validates the architecture, vocabulary, and exact byte length before using it.

## Agent Five reuse note

Agent Five's PPO learning worker is designed for policy optimization, not next-word classification. SleepText therefore uses its own supervised cross-entropy training pipeline. The reusable concept is keeping expensive learning work outside the UI thread; no Agent Five task-specific policy logic is copied.
