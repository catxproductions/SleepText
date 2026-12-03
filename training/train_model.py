#!/usr/bin/env python3
"""Train SleepText's fixed 83-150-160-170-180-180-170-160-150-512 model.

Run from the repository root:
  python -m pip install numpy
  python training/train_model.py

Input: training/training-data.jsonl (one JSON object per line):
  {"topic":"travel","mood":"neutral","level":"mild","location":"none",
   "objects":[],"text":"the train is waiting near the station"}

The exporter writes models/sleeptext-neural-v1.json and .bin.
"""
from __future__ import annotations

import json
import math
import re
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
PATIENCE = 10
BATCH = 64
LR = 0.001
MAX_TOKENS = 48
PUNCTUATION = {"<PERIOD>", "<QUESTION>", "<COMMA>"}


def tokenize(text: str) -> list[str]:
    raw = re.findall(r"[a-z']+|[.!?,]", text.lower())
    mapping = {".": "<PERIOD>", "!": "<PERIOD>", "?": "<QUESTION>", ",": "<COMMA>"}
    return [mapping.get(token, token) for token in raw[:MAX_TOKENS]]


def read_records() -> list[tuple[dict, list[str]]]:
    if not DATA_PATH.exists():
        raise SystemExit(f"Missing {DATA_PATH}. Add original labeled examples; see training/README.md.")
    rows = []
    for line_no, line in enumerate(DATA_PATH.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        try:
            row = json.loads(line)
        except json.JSONDecodeError as error:
            raise SystemExit(f"Invalid JSON on line {line_no}: {error}") from error
        text = str(row.get("text", "")).strip()
        topic, mood, level = row.get("topic"), row.get("mood"), row.get("level")
        location = row.get("location", "none")
        objects = row.get("objects", [])
        if not text or topic not in TOPICS or mood not in MOODS or level not in LEVELS or location not in LOCATIONS:
            raise SystemExit(f"Invalid or incomplete training record on line {line_no}.")
        if not isinstance(objects, list) or any(item not in OBJECTS for item in objects):
            raise SystemExit(f"Invalid objects on line {line_no}.")
        tokens = tokenize(text)
        if sum(token not in PUNCTUATION for token in tokens) >= 3:
            row = {"topic": topic, "mood": mood, "level": level,
                   "location": location, "objects": list(dict.fromkeys(objects))}
            rows.append((row, tokens))
    if len(rows) < 30:
        raise SystemExit(f"Need at least 30 varied training records; found {len(rows)}.")
    return rows


def one_hot(values: list[str], selected: str) -> np.ndarray:
    result = np.zeros(len(values), dtype=np.float32)
    if selected in values:
        result[values.index(selected)] = 1.0
    return result


def build_vocab(rows: list[tuple[dict, list[str]]]) -> list[str]:
    counts = Counter(token for _, tokens in rows for token in tokens if token not in SPECIAL)
    vocab = SPECIAL + [word for word, _ in counts.most_common()][:512 - len(SPECIAL)]
    while len(vocab) < 512:
        vocab.append(f"<UNUSED_{len(vocab):03d}>")
    return vocab[:512]


def make_samples(rows, vocab_index):
    samples = []
    unknown = vocab_index["<UNK>"]
    start = vocab_index["<START>"]
    end = vocab_index["<END>"]
    for row, words in rows:
        ids = [vocab_index.get(word, unknown) for word in words]
        sequence = [start, start] + ids + [end]
        for position in range(2, len(sequence)):
            previous_id, current_id, target_id = sequence[position - 2:position + 1]
            previous_token = vocab_index and next(
                (token for token, index in vocab_index.items() if index == current_id), ""
            )
            sentence_start = current_id == start or previous_token in PUNCTUATION
            previous_punctuation = previous_token in PUNCTUATION
            samples.append((
                row, previous_id, current_id, target_id, position - 2,
                sentence_start, False, previous_punctuation
            ))
    return samples


def make_feature_batch(samples, embeddings):
    batch = np.zeros((len(samples), ARCH[0]), dtype=np.float32)
    for index, (row, previous_id, current_id, position, sentence_start, thought_start, previous_punctuation) in enumerate(
        (sample[0], sample[1], sample[2], sample[4], sample[5], sample[6], sample[7]) for sample in samples
    ):
        offset = 0
        batch[index, offset:offset + EMBED] = embeddings[previous_id]
        offset += EMBED
        batch[index, offset:offset + EMBED] = embeddings[current_id]
        offset += EMBED
        for values, selected in (
            (TOPICS, row["topic"]), (MOODS, row["mood"]),
            (LEVELS, row["level"]), (LOCATIONS, row["location"])
        ):
            batch[index, offset:offset + len(values)] = one_hot(values, selected)
            offset += len(values)
        for object_index, object_id in enumerate(OBJECTS):
            batch[index, offset + object_index] = float(object_id in row["objects"])
        offset += len(OBJECTS)
        batch[index, offset:offset + 4] = [
            min(position / 40.0, 1.0), float(sentence_start),
            float(thought_start), float(previous_punctuation)
        ]
    return batch


def softmax(logits):
    shifted = logits - np.max(logits, axis=1, keepdims=True)
    exp = np.exp(np.clip(shifted, -40, 40))
    return exp / np.maximum(exp.sum(axis=1, keepdims=True), 1e-12)


def forward(x, params):
    activations = [x]
    preactivations = []
    current = x
    for layer_index, (weights, biases) in enumerate(params):
        z = current @ weights.T + biases
        preactivations.append(z)
        current = np.maximum(z, 0) if layer_index < len(params) - 1 else softmax(z)
        activations.append(current)
    return activations, preactivations


def adam_update(parameter, gradient, first, second, step, learning_rate):
    gradient = np.clip(gradient, -1.0, 1.0)
    first *= 0.9
    first += 0.1 * gradient
    second *= 0.999
    second += 0.001 * (gradient * gradient)
    first_hat = first / (1.0 - 0.9 ** step)
    second_hat = second / (1.0 - 0.999 ** step)
    parameter -= learning_rate * first_hat / (np.sqrt(second_hat) + 1e-8)


def calculate_loss(samples, embeddings, params):
    losses = []
    for start in range(0, len(samples), BATCH):
        batch = samples[start:start + BATCH]
        x = make_feature_batch(batch, embeddings)
        targets = np.asarray([sample[3] for sample in batch], dtype=np.int64)
        activations, _ = forward(x, params)
        probabilities = activations[-1]
        losses.extend(-np.log(np.maximum(probabilities[np.arange(len(targets)), targets], 1e-9)))
    return float(np.mean(losses))


def main():
    rng = np.random.default_rng(SEED)
    rows = read_records()

    # Split by full message before generating token-level examples. This avoids
    # near-identical tokens from one message leaking into both train and validation.
    order = rng.permutation(len(rows))
    split = max(1, min(len(rows) - 1, int(len(rows) * 0.9)))
    training_rows = [rows[index] for index in order[:split]]
    validation_rows = [rows[index] for index in order[split:]]

    vocab = build_vocab(training_rows)
    vocab_index = {token: index for index, token in enumerate(vocab)}
    train_samples = make_samples(training_rows, vocab_index)
    valid_samples = make_samples(validation_rows, vocab_index)
    if not train_samples or not valid_samples:
        raise SystemExit("The dataset did not produce enough train and validation examples.")

    embeddings = rng.normal(0.0, 0.08, (512, EMBED)).astype(np.float32)
    params = []
    for fan_in, fan_out in zip(ARCH[:-1], ARCH[1:]):
        scale = math.sqrt(2.0 / fan_in)
        params.append([
            rng.normal(0.0, scale, (fan_out, fan_in)).astype(np.float32),
            np.zeros(fan_out, dtype=np.float32)
        ])

    moments = [[np.zeros_like(weights), np.zeros_like(biases)] for weights, biases in params]
    variances = [[np.zeros_like(weights), np.zeros_like(biases)] for weights, biases in params]
    embedding_m = np.zeros_like(embeddings)
    embedding_v = np.zeros_like(embeddings)
    best_loss = float("inf")
    best_params = None
    best_embeddings = None
    best_epoch = 0
    stale_epochs = 0
    step = 0

    for epoch in range(EPOCHS):
        order = rng.permutation(len(train_samples))
        for start in range(0, len(order), BATCH):
            batch = [train_samples[index] for index in order[start:start + BATCH]]
            x = make_feature_batch(batch, embeddings)
            targets = np.asarray([sample[3] for sample in batch], dtype=np.int64)
            activations, preactivations = forward(x, params)
            gradient = activations[-1].copy()
            gradient[np.arange(len(targets)), targets] -= 1.0
            gradient /= len(targets)

            gradients = [None] * len(params)
            input_gradient = None
            for layer_index in reversed(range(len(params))):
                grad_weights = gradient.T @ activations[layer_index]
                grad_biases = gradient.sum(axis=0)
                gradients[layer_index] = (grad_weights, grad_biases)
                if layer_index:
                    gradient = gradient @ params[layer_index][0]
                    gradient *= preactivations[layer_index - 1] > 0
                else:
                    input_gradient = gradient @ params[0][0]

            # Train both 8-D token embeddings with gradients from the first
            # dense layer, rather than leaving the embedding table random.
            embedding_gradient = np.zeros_like(embeddings)
            previous_ids = np.asarray([sample[1] for sample in batch], dtype=np.int64)
            current_ids = np.asarray([sample[2] for sample in batch], dtype=np.int64)
            np.add.at(embedding_gradient, previous_ids, input_gradient[:, :EMBED])
            np.add.at(embedding_gradient, current_ids, input_gradient[:, EMBED:EMBED * 2])

            step += 1
            for layer_index, (grad_weights, grad_biases) in enumerate(gradients):
                adam_update(params[layer_index][0], grad_weights,
                            moments[layer_index][0], variances[layer_index][0], step, LR)
                adam_update(params[layer_index][1], grad_biases,
                            moments[layer_index][1], variances[layer_index][1], step, LR)
            adam_update(embeddings, embedding_gradient, embedding_m, embedding_v, step, LR)

        validation_loss = calculate_loss(valid_samples, embeddings, params)
        print(f"epoch {epoch + 1:02d}/{EPOCHS} validation_loss={validation_loss:.4f}")
        if validation_loss < best_loss - 1e-5:
            best_loss = validation_loss
            best_params = [(weights.copy(), biases.copy()) for weights, biases in params]
            best_embeddings = embeddings.copy()
            best_epoch = epoch + 1
            stale_epochs = 0
        else:
            stale_epochs += 1
            if stale_epochs >= PATIENCE:
                print(f"Early stopping after {epoch + 1} epochs.")
                break

    if best_params is None or best_embeddings is None:
        raise SystemExit("Training failed to produce a valid checkpoint.")

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    weights_path = MODEL_DIR / "sleeptext-neural-v1.bin"
    with weights_path.open("wb") as stream:
        stream.write(best_embeddings.astype("<f4").tobytes())
        for weights, biases in best_params:
            stream.write(weights.astype("<f4").tobytes())
            stream.write(biases.astype("<f4").tobytes())

    metadata = {
        "format": "sleeptext-neural-v1",
        "version": 1,
        "architecture": ARCH,
        "embeddingDimensions": EMBED,
        "vocabulary": vocab,
        "weightsFile": "sleeptext-neural-v1.bin",
        "training": {
            "records": len(rows),
            "trainingRecords": len(training_rows),
            "validationRecords": len(validation_rows),
            "trainingExamples": len(train_samples),
            "validationExamples": len(valid_samples),
            "bestValidationLoss": best_loss,
            "bestEpoch": best_epoch,
            "seed": SEED
        }
    }
    (MODEL_DIR / "sleeptext-neural-v1.json").write_text(
        json.dumps(metadata, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    print(f"Exported {weights_path} ({weights_path.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
