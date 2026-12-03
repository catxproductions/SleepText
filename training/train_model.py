#!/usr/bin/env python3
"""Train SleepText's fixed 83-150-160-170-180-180-170-160-150-512 model.

Run from the repository root:
  python -m pip install numpy
  python training/train_model.py

Input: training/training-data.jsonl (one JSON object per line):
  {"topic":"travel","mood":"neutral","level":"mild","location":"none",
   "objects":[],"text":"the train is waiting near the station"}

The script exports models/sleeptext-neural-v1.json and .bin.
"""
from __future__ import annotations

import json
import math
import random
import struct
from collections import Counter
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "training" / "training-data.jsonl"
MODEL_DIR = ROOT / "models"
ARCH = [83, 150, 160, 170, 180, 180, 170, 160, 150, 512]
EMBED = 8
SPECIAL = ["<UNK>", "<START>", "<END>", "<THOUGHT>", "<PERIOD>", "<QUESTION>", "<COMMA>"]
TOPICS = ["gaming","school","animals","food","technology","friends","family","music","sports","weather","travel","chores","shopping","dreams","random"]
MOODS = ["panicked","worried","neutral","happy","sad","scared","angry"]
LEVELS = ["mild","nonsense","what"]
LOCATIONS = ["bedroom","kitchen","basement","school","outside","underwater","bathroom","garage","mall","forest","beach","rooftop","spaceship","none"]
OBJECTS = ["cat","dog","computer","phone","banana","chair","spoon","submarine","fridge","keyboard","door","sock","toaster","fish","pillow","lamp","remote","backpack","bicycle","pizza","clock","umbrella","book","trophy"]
SEED = 20261202
EPOCHS = 70
BATCH = 64
LR = 0.001
MAX_TOKENS = 48


def read_records():
    if not DATA_PATH.exists():
        raise SystemExit(f"Missing {DATA_PATH}. Add original labeled examples; see training/README.md.")
    rows = []
    for line_no, line in enumerate(DATA_PATH.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        row = json.loads(line)
        text = str(row.get("text", "")).lower().strip()
        topic, mood, level = row.get("topic"), row.get("mood"), row.get("level")
        location = row.get("location", "none")
        objects = row.get("objects", [])
        if not text or topic not in TOPICS or mood not in MOODS or level not in LEVELS or location not in LOCATIONS:
            raise SystemExit(f"Invalid or incomplete training record on line {line_no}.")
        if not isinstance(objects, list) or any(x not in OBJECTS for x in objects):
            raise SystemExit(f"Invalid objects on line {line_no}.")
        tokens = __import__("re").findall(r"[a-z']+|[.!?,]", text)[:MAX_TOKENS]
        tokens = [{"." : "<PERIOD>", "?" : "<QUESTION>", "," : "<COMMA>", "!" : "<PERIOD>"} .get(token, token) for token in tokens]
        if len(tokens) >= 3:
            rows.append((row, tokens))
    if len(rows) < 30:
        raise SystemExit(f"Need at least 30 varied training records; found {len(rows)}.")
    return rows


def build_vocab(rows):
    counts = Counter(token for _, tokens in rows for token in tokens)
    vocab = SPECIAL + [w for w, _ in counts.most_common() if w not in SPECIAL][:512-len(SPECIAL)]
    while len(vocab) < 512:
        vocab.append(f"<UNUSED_{len(vocab):03d}>")
    return vocab[:512]


def one_hot(values, selected):
    out = np.zeros(len(values), dtype=np.float32)
    if selected in values:
        out[values.index(selected)] = 1.0
    return out


def feature_vector(row, previous, current, embeddings, vocab_index, position, sentence_start, thought_start, punctuation):
    unk = vocab_index["<UNK>"]
    p = vocab_index.get(previous, unk)
    c = vocab_index.get(current, unk)
    parts = [
        embeddings[p], embeddings[c],
        one_hot(TOPICS, row["topic"]),
        one_hot(MOODS, row["mood"]),
        one_hot(LEVELS, row["level"]),
        one_hot(LOCATIONS, row.get("location", "none")),
        np.array([1.0 if obj in row.get("objects", []) else 0.0 for obj in OBJECTS], dtype=np.float32),
        np.array([min(position / 40.0, 1.0), float(sentence_start), float(thought_start), float(punctuation)], dtype=np.float32)
    ]
    result = np.concatenate(parts)
    if result.shape[0] != 83:
        raise RuntimeError(f"Input feature count is {result.shape[0]}, expected 83.")
    return result


def make_examples(rows, vocab, embeddings):
    vi = {token: i for i, token in enumerate(vocab)}
    examples = []
    for row, tokens in rows:
        seq = ["<START>", "<START>"] + tokens + ["<END>"]
        sentence_start = True
        punctuation = False
        for i in range(2, len(seq)):
            previous, current, target = seq[i-2], seq[i-1], seq[i]
            x = feature_vector(row, previous, current, embeddings, vi, i-2, sentence_start, False, punctuation)
            y = vi.get(target, vi["<UNK>"])
            examples.append((x, y))
            sentence_start = target in (".", "?", "<PERIOD>", "<QUESTION>")
            punctuation = target in (".", "?", ",")
    return examples, vi


def softmax(logits):
    logits = logits - np.max(logits, axis=1, keepdims=True)
    exp = np.exp(np.clip(logits, -40, 40))
    return exp / np.maximum(exp.sum(axis=1, keepdims=True), 1e-12)


def main():
    random.seed(SEED)
    np.random.seed(SEED)
    rows = read_records()
    vocab = build_vocab(rows)
    vi = {token: i for i, token in enumerate(vocab)}
    embeddings = np.random.normal(0, 0.08, (512, EMBED)).astype(np.float32)
    examples, vi = make_examples(rows, vocab, embeddings)
    rng = np.random.default_rng(SEED)
    order = rng.permutation(len(examples))
    split = max(1, int(len(order) * 0.9))
    train_ids, valid_ids = order[:split], order[split:]
    if len(valid_ids) == 0:
        raise SystemExit("Not enough examples for a validation split.")

    X = np.stack([item[0] for item in examples])
    y = np.array([item[1] for item in examples], dtype=np.int64)

    dims = ARCH
    params = []
    for fan_in, fan_out in zip(dims[:-1], dims[1:]):
        limit = math.sqrt(2.0 / fan_in)
        params.append([
            rng.normal(0, limit, (fan_out, fan_in)).astype(np.float32),
            np.zeros(fan_out, dtype=np.float32)
        ])
    m = [[np.zeros_like(w), np.zeros_like(b)] for w, b in params]
    v = [[np.zeros_like(w), np.zeros_like(b)] for w, b in params]
    best_loss = float("inf")
    best = None
    step = 0

    for epoch in range(EPOCHS):
        rng.shuffle(train_ids)
        for start in range(0, len(train_ids), BATCH):
            ids = train_ids[start:start+BATCH]
            xb, yb = X[ids], y[ids]
            activations = [xb]
            preacts = []
            a = xb
            for layer_index, (w, b) in enumerate(params):
                z = a @ w.T + b
                preacts.append(z)
                a = np.maximum(z, 0) if layer_index < len(params)-1 else softmax(z)
                activations.append(a)

            probs = activations[-1]
            grad = probs.copy()
            grad[np.arange(len(yb)), yb] -= 1.0
            grad /= len(yb)
            grads = [None] * len(params)
            for layer_index in reversed(range(len(params))):
                grad_w = grad.T @ activations[layer_index]
                grad_b = grad.sum(axis=0)
                grads[layer_index] = (grad_w, grad_b)
                if layer_index:
                    grad = grad @ params[layer_index][0]
                    grad *= (preacts[layer_index-1] > 0)

            step += 1
            for i, (gw, gb) in enumerate(grads):
                for j, g in enumerate((gw, gb)):
                    g = np.clip(g, -1.0, 1.0)
                    m[i][j] = 0.9*m[i][j] + 0.1*g
                    v[i][j] = 0.999*v[i][j] + 0.001*(g*g)
                    mhat = m[i][j] / (1-0.9**step)
                    vhat = v[i][j] / (1-0.999**step)
                    params[i][j] -= LR*mhat/(np.sqrt(vhat)+1e-8)

        valid_probs = np.stack([X[valid_ids[i]] for i in range(len(valid_ids))])
        valid_logits = valid_probs
        for layer_index, (w, b) in enumerate(params):
            valid_logits = valid_logits @ w.T + b
            if layer_index < len(params)-1:
                valid_logits = np.maximum(valid_logits, 0)
        p = softmax(valid_logits)
        loss = -np.log(np.maximum(p[np.arange(len(valid_ids)), y[valid_ids]], 1e-9)).mean()
        print(f"epoch {epoch+1:02d}/{EPOCHS} validation_loss={loss:.4f}")
        if loss < best_loss:
            best_loss = loss
            best = [(w.copy(), b.copy()) for w, b in params]

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    weights_path = MODEL_DIR / "sleeptext-neural-v1.bin"
    with weights_path.open("wb") as stream:
        stream.write(embeddings.astype("<f4").tobytes())
        for w, b in best:
            stream.write(w.astype("<f4").tobytes())
            stream.write(b.astype("<f4").tobytes())

    metadata = {
        "format": "sleeptext-neural-v1",
        "version": 1,
        "architecture": ARCH,
        "embeddingDimensions": EMBED,
        "vocabulary": vocab,
        "weightsFile": "sleeptext-neural-v1.bin",
        "training": {"records": len(rows), "examples": len(examples), "bestValidationLoss": float(best_loss), "seed": SEED}
    }
    (MODEL_DIR / "sleeptext-neural-v1.json").write_text(json.dumps(metadata, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Exported {weights_path} ({weights_path.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
