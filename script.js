const state = { engine: "algorithm", level: null, topic: null, objects: [], location: null, mood: null };
const $ = (selector) => document.querySelector(selector);
const pick = (items) => items[Math.floor(Math.random() * items.length)];
const chance = (probability) => Math.random() < probability;
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/*
 * SleepText's sentence engine is a word-level trigram model.
 * It learns transitions from topic corpora, then generates each new
 * word from the previous two words. The only deliberately fixed text
 * is the small collection of opening and transition anchors.
 */
const GENERAL_CORPUS = [
  "can you tell me where the other one went because i thought it was beside the door",
  "when will we know if the room is ready and whether somebody moved the small table",
  "tell the person that i might need the thing from the other side of the house",
  "i was trying to remember what happened before the lights became quiet",
  "do you think the next part is supposed to happen now or after everyone leaves",
  "why is the little light turning on whenever nobody is looking at it",
  "where did we put the thing that was here a minute ago",
  "the other one was waiting near the window while the rest of the room stayed still",
  "could you move the chair because the computer is trying to use the table",
  "maybe we should ask somebody whether the answer is still in the same place",
  "i heard something outside and then the whole hallway became very quiet",
  "the cat sat beside the dog while the computer and phone waited near the banana",
  "a chair was next to the spoon and the submarine was near the refrigerator",
  "the keyboard was under the door while a sock sat beside the toaster and fish",
  "the pillow was near the lamp and the remote was inside the backpack",
  "the bicycle was beside the pizza while the clock watched the umbrella",
  "the book and trophy were sitting near the bedroom kitchen basement and school",
  "someone mentioned the bathroom garage mall forest beach rooftop and spaceship",
  "i thought we were going to put everything back before the morning started",
  "please tell me why the same thing keeps happening in a different order"
].join(". ");

const TOPIC_CORPUS = {
  gaming: [
    "the game was loading another level while the player waited beside the menu",
    "the server kept sending messages about a map that nobody remembered opening",
    "i pressed the button again but the character stayed inside the loading screen",
    "the controller was on the desk and the save file had moved to another day",
    "the game kept asking whether we wanted to continue after the screen went dark"
  ].join(". "),
  school: [
    "the teacher left the assignment on the desk beside a pencil and an open textbook",
    "we were looking for the classroom when the bell rang from somewhere down the hallway",
    "the homework had several pages but the answers seemed to be on the other side",
    "someone moved the timetable and now the class was waiting near the wrong door",
    "i thought the test started tomorrow but the clock was showing another number"
  ].join(". "),
  animals: [
    "the cat was watching the window while the dog waited beside the kitchen door",
    "a bird kept making noises outside and something moved behind the garden wall",
    "the fish was swimming in circles while the little creature watched from the floor",
    "the raccoon had found a bag and carried it toward the other side of the yard",
    "i think the animal knows where the missing thing went but it will not tell me"
  ].join(". "),
  food: [
    "the sandwich was sitting beside the plate while the soup cooled near the window",
    "someone left a banana on the table and the cereal was still inside the cupboard",
    "the pizza arrived late because the person at the counter forgot the other order",
    "the spoon was missing and the fridge kept making a noise after the kitchen became quiet",
    "i was looking for dinner when the toast appeared beside the milk"
  ].join(". "),
  technology: [
    "the computer was updating while the phone waited beside the keyboard",
    "the wifi stopped working after the printer started making a noise in the other room",
    "i opened another window but the screen showed the same message again",
    "the headphones were connected and the battery kept showing a different number",
    "the cursor moved across the page while nobody was touching the mouse"
  ].join(". "),
  friends: [
    "my friend sent a message while the group chat was waiting for somebody to reply",
    "someone asked where we were going but nobody remembered who started the conversation",
    "the message was still typing when the other person went offline",
    "we were talking about tomorrow and somehow the conversation moved to yesterday",
    "i wanted to tell everyone something but the words were in the wrong order"
  ].join(". "),
  family: [
    "someone downstairs was looking for the remote while the television stayed on",
    "my brother left a blanket beside the stairs and the living room was still bright",
    "the house made a noise near the kitchen after everyone had gone quiet",
    "someone asked where the other chair went and nobody knew which chair they meant",
    "the family was waiting for dinner while the clock moved toward another hour"
  ].join(". "),
  music: [
    "the song kept playing while the speaker waited beside the headphones",
    "the guitar was leaning against the wall and the next part would not come back",
    "the drums sounded different after somebody changed the volume near the window",
    "i was trying to remember the chorus while another song started playing",
    "the playlist moved to a track that nobody remembered adding"
  ].join(". "),
  sports: [
    "the team was waiting near the field while the scoreboard showed another number",
    "the ball rolled past the line and the referee looked toward the other side",
    "we were getting ready for the next game when the whistle sounded again",
    "the shoes were beside the bench and somebody had moved the water bottle",
    "the scoreboard changed after the players had already left the field"
  ].join(". "),
  weather: [
    "the rain was moving across the window while the wind pushed the clouds away",
    "the weather app showed a different forecast after the sky became darker",
    "the sun was behind the clouds and the air felt colder near the door",
    "i heard thunder outside but the street was completely quiet",
    "the umbrella was beside the window when the rain started moving sideways"
  ].join(". "),
  travel: [
    "the car was waiting near the road while the map showed another destination",
    "the train arrived after the bus had already left the station",
    "we packed the suitcase but nobody could find the other bag",
    "the road turned near the trees and the sign pointed toward another town",
    "i thought we were close but the map kept showing a different direction"
  ].join(". "),
  chores: [
    "the laundry was waiting beside the washing machine and the basket was full",
    "the dishes were near the sink while the broom rested against the wall",
    "someone moved the vacuum into another room before the floor was clean",
    "the missing sock appeared beside the towels after the washing machine stopped",
    "i was putting everything away when the trash bag moved near the door"
  ].join(". "),
  shopping: [
    "the shopping cart was near the checkout while the receipt waited beside the bags",
    "we needed milk and bread but the list was somewhere near the other aisle",
    "the grocery store was quiet while somebody searched for the correct price",
    "the cereal was on the wrong shelf and the bananas were near the entrance",
    "i forgot what we came to buy after the cart turned toward another aisle"
  ].join(". "),
  dreams: [
    "the hallway kept getting longer while the door opened into the same room",
    "the moon was near the ceiling and the staircase moved toward the window",
    "i was looking for the end of the dream but the clouds covered the path",
    "the room changed shape after the lights became quiet",
    "someone left a door in the sky and forgot where the stairs were"
  ].join(". "),
  random: [
    "the situation changed again while the other thing waited near the window",
    "i was trying to find a reason but everything had moved to another place",
    "the important part was missing and nobody remembered where it started",
    "something happened near the table before the room became quiet",
    "the answer might be somewhere else but the question keeps moving"
  ].join(". ")
};

const START_ANCHORS = [
  "can you", "when will", "tell the", "do you", "why is", "where did",
  "i think", "is the", "what if", "wait are", "please tell", "how did",
  "are we", "did the", "could you", "the other"
];

const TRANSITION_ANCHORS = [
  "and then", "but why", "so can", "when will", "tell the", "do you",
  "because the", "wait where", "i think", "what about", "is that", "and maybe"
];

const MOOD_ANCHORS = {
  panicked: ["can you", "wait why", "where is", "please tell"],
  worried: ["do you", "i think", "what if", "is the"],
  neutral: ["so the", "when will", "tell the", "did the"],
  happy: ["can we", "what about", "i think", "do you"],
  sad: ["i think", "where did", "do you", "why is"],
  scared: ["what was", "wait where", "why is", "can you"],
  angry: ["why did", "who moved", "tell the", "are you"]
};

const OBJECT_WORDS = {
  cat: ["cat"], dog: ["dog"], computer: ["computer", "pc"],
  phone: ["phone"], banana: ["banana"], chair: ["chair"],
  spoon: ["spoon"], submarine: ["submarine"], fridge: ["fridge", "refrigerator"],
  keyboard: ["keyboard"], door: ["door"], sock: ["sock"],
  toaster: ["toaster"], fish: ["fish"], pillow: ["pillow"],
  lamp: ["lamp"], remote: ["remote"], backpack: ["backpack"],
  bicycle: ["bicycle", "bike"], pizza: ["pizza"], clock: ["clock"],
  umbrella: ["umbrella"], book: ["book"], trophy: ["trophy"]
};

const LOCATION_WORDS = {
  bedroom: ["bedroom", "bed"], kitchen: ["kitchen"], basement: ["basement"],
  school: ["school", "classroom"], outside: ["outside", "yard"],
  underwater: ["underwater", "ocean"], bathroom: ["bathroom"],
  garage: ["garage"], mall: ["mall"], forest: ["forest", "trees"],
  beach: ["beach"], rooftop: ["rooftop"], spaceship: ["spaceship", "orbit"],
  none: []
};

const MOOD_WORDS = {
  panicked: ["help", "quick", "urgent", "wait", "now"],
  worried: ["maybe", "wrong", "worry", "sure", "think"],
  neutral: ["okay", "anyway", "probably", "maybe", "thing"],
  happy: ["good", "great", "happy", "nice", "yes"],
  sad: ["miss", "sorry", "quiet", "wish", "alone"],
  scared: ["noise", "dark", "strange", "moving", "there"],
  angry: ["why", "stop", "serious", "again", "annoyed"]
};

function addCount(map, key, word) {
  if (!map.has(key)) map.set(key, new Map());
  const counts = map.get(key);
  counts.set(word, (counts.get(word) || 0) + 1);
}

function trainWordModel(text) {
  const model = { trigrams: new Map(), bigrams: new Map(), unigrams: new Map() };
  const sentences = text.toLowerCase().split(/[.!?]+/);
  for (const sentence of sentences) {
    const words = sentence.match(/[a-z']+/g);
    if (!words || !words.length) continue;
    const sequence = ["<s>", "<s>", ...words, "</s>"];
    for (let i = 2; i < sequence.length; i++) {
      const previous = sequence[i - 2];
      const current = sequence[i - 1];
      const next = sequence[i];
      addCount(model.trigrams, previous + " " + current, next);
      addCount(model.bigrams, current, next);
      model.unigrams.set(next, (model.unigrams.get(next) || 0) + 1);
    }
  }
  return model;
}

function addCandidateWeights(target, source, multiplier) {
  for (const [word, count] of source) {
    target.set(word, (target.get(word) || 0) + count * multiplier);
  }
}

function weightedWord(weights, boosts, recentWords) {
  let total = 0;
  const candidates = [];
  for (const [word, baseWeight] of weights) {
    if (word === "</s>" || word === "<s>") continue;
    let weight = baseWeight * (boosts[word] || 1);
    if (recentWords.includes(word)) weight *= 0.42;
    if (!/[a-z]/.test(word)) continue;
    total += weight;
    candidates.push([word, total]);
  }
  if (!candidates.length || total <= 0) return null;
  const value = Math.random() * total;
  return candidates.find((candidate) => value <= candidate[1])[0];
}

function nextWord(model, words, boosts) {
  const previous = words[words.length - 2] || "<s>";
  const current = words[words.length - 1] || "<s>";
  const weights = new Map();

  const trigram = model.trigrams.get(previous + " " + current);
  const bigram = model.bigrams.get(current);
  if (trigram) addCandidateWeights(weights, trigram, 5);
  if (bigram) addCandidateWeights(weights, bigram, 1.4);
  addCandidateWeights(weights, model.unigrams, 0.055);

  const recent = words.slice(-4);
  return weightedWord(weights, boosts, recent) || pick(Array.from(model.unigrams.keys()).filter((word) => word !== "</s>" && word !== "<s>"));
}

function contextBoosts() {
  const boosts = {};
  const strengthen = (word, factor) => {
    boosts[word] = (boosts[word] || 1) * factor;
  };

  for (const id of state.objects) {
    for (const word of (OBJECT_WORDS[id] || [])) strengthen(word, 5.5);
  }
  for (const word of (LOCATION_WORDS[state.location] || [])) strengthen(word, 3.2);
  for (const word of (MOOD_WORDS[state.mood] || [])) strengthen(word, 2.0);
  return boosts;
}

function generateSegment(model, anchor, count, boosts) {
  const words = anchor.toLowerCase().split(/\s+/);
  for (let i = 0; i < count; i++) words.push(nextWord(model, words, boosts));
  return words;
}

function buildMessage() {
  const topic = state.topic === "random"
    ? pick(Object.keys(TOPIC_CORPUS).filter((key) => key !== "random"))
    : state.topic;
  // Keep each generation scoped to its chosen topic. The old global corpus
  // mixed every location and object into every topic, which caused drift.
  const scopedCorpus = [TOPIC_CORPUS[topic]];
  for (const objectId of state.objects) {
    const objectWord = (OBJECT_WORDS[objectId] || [])[0];
    if (objectWord) scopedCorpus.push("the " + objectWord + " was here beside the table");
  }
  for (const locationWord of (LOCATION_WORDS[state.location] || []).slice(0, 1)) {
    scopedCorpus.push("we were in the " + locationWord + " and stayed near the door");
  }
  const moodWords = MOOD_WORDS[state.mood] || [];
  if (moodWords.length) scopedCorpus.push("the message felt " + moodWords.slice(0, 3).join(" ") + " tonight");
  const model = trainWordModel(scopedCorpus.join(". "));
  const boosts = contextBoosts();
  const openingChoices = [...START_ANCHORS, ...(MOOD_ANCHORS[state.mood] || [])];
  const opening = pick(openingChoices);
  const first = generateSegment(model, opening, randomInt(7, 11), boosts);
  let words = first;

  const transitionChance = state.level === "mild" ? 0.36 : state.level === "nonsense" ? 0.68 : 0.88;
  if (chance(transitionChance)) {
    const transition = pick(TRANSITION_ANCHORS);
    words = words.concat(["|", ...generateSegment(model, transition, randomInt(5, 9), boosts)]);
  }
  if (state.level === "what" && chance(0.42)) {
    words = words.concat(["|", ...generateSegment(model, pick(TRANSITION_ANCHORS), randomInt(4, 7), boosts)]);
  }

  return words.join(" ").replace(/\s+\|/g, ",").replace(/\|/g, ",");
}

function typoWord(word, intensity) {
  if (word.length < 4) return word;
  const start = /^[A-Z]/.test(word) ? 1 : 0;
  const end = /[.!?,]$/.test(word) ? word.length - 1 : word.length;
  let core = word.slice(start, end);
  if (core.length < 3) return word;

  const mode = randomInt(0, intensity === 0 ? 2 : 4);
  if (mode === 0 && core.length > 3) {
    const index = randomInt(1, core.length - 2);
    core = core.slice(0, index) + core[index + 1] + core[index] + core.slice(index + 2);
  } else if (mode === 1) {
    const index = randomInt(1, core.length - 1);
    core = core.slice(0, index) + core[index] + core.slice(index);
  } else if (mode === 2 && core.length > 3) {
    const index = randomInt(1, core.length - 2);
    core = core.slice(0, index) + core.slice(index + 1);
  } else if (mode === 3) {
    const index = randomInt(1, core.length - 1);
    core = core.slice(0, index) + pick(["s", "y", "h", "e", "i"]) + core.slice(index);
  } else {
    const keys = { a: "s", s: "a", e: "r", r: "e", t: "y", y: "t", i: "o", o: "i", n: "m", m: "n" };
    const index = randomInt(1, core.length - 1);
    const letter = core[index].toLowerCase();
    if (keys[letter]) core = core.slice(0, index) + keys[letter] + core.slice(index + 1);
  }
  return word.slice(0, start) + core + word.slice(end);
}

function mutateWords(text, probability, intensity) {
  return text.replace(/[A-Za-z]{4,}/g, (word) => chance(probability) ? typoWord(word, intensity) : word);
}

function addLetterIntrusions(text, count) {
  const words = text.split(" ");
  for (let i = 0; i < count; i++) {
    const candidates = words.map((word, index) => ({ word, index }))
      .filter(({ word }) => /^[a-z]{4,}$/i.test(word));
    if (candidates.length && chance(0.78)) {
      const candidate = pick(candidates);
      const index = randomInt(1, candidate.word.length - 1);
      words[candidate.index] = candidate.word.slice(0, index) + pick(["x", "y", "q", "z", "k", "Y", "X", "h", "m"]) + candidate.word.slice(index);
    } else {
      words.splice(randomInt(0, words.length), 0, pick(["x", "y", "q", "z", "k"]));
    }
  }
  return words.join(" ");
}

function mergeWords(text, count) {
  const words = text.split(" ");
  for (let i = 0; i < count && words.length > 3; i++) {
    const index = randomInt(0, words.length - 2);
    if (words[index].length + words[index + 1].length < 19) {
      words[index] += words[index + 1];
      words.splice(index + 1, 1);
    }
  }
  return words.join(" ");
}

function splitWord(text, count) {
  const words = text.split(" ");
  for (let i = 0; i < count; i++) {
    const candidates = words.map((word, index) => ({ word, index }))
      .filter(({ word }) => /^[a-z]{5,}$/i.test(word));
    if (!candidates.length) break;
    const candidate = pick(candidates);
    const splitAt = randomInt(2, candidate.word.length - 2);
    words[candidate.index] = candidate.word.slice(0, splitAt) + " " + candidate.word.slice(splitAt);
  }
  return words.join(" ");
}

function duplicateWord(text) {
  const words = text.split(" ");
  const candidates = words.map((word, index) => ({ word, index }))
    .filter(({ word }) => /^[a-z]{3,}$/i.test(word));
  if (!candidates.length) return text;
  const candidate = pick(candidates);
  words.splice(candidate.index, 0, candidate.word);
  return words.join(" ");
}

function dropWord(text) {
  const words = text.split(" ");
  const candidates = words.map((word, index) => ({ word, index }))
    .filter(({ word, index }) => index > 1 && index < words.length - 1 &&
      /^(the|a|to|is|and|but|that|my|it|when|with|for)$/i.test(word));
  if (!candidates.length) return text;
  words.splice(pick(candidates).index, 1);
  return words.join(" ");
}

function scrambleChunk(text) {
  const words = text.split(" ");
  if (words.length < 8) return text;
  const start = randomInt(1, words.length - 4);
  const count = randomInt(2, Math.min(4, words.length - start));
  const chunk = words.splice(start, count);
  words.splice(randomInt(1, words.length - 1), 0, ...chunk);
  return words.join(" ");
}

function sleepify(text, level) {
  const profiles = {
    mild: { typos: 0.09, intrusions: 0, merges: 0, splits: 0, drops: 0 },
    nonsense: { typos: 0.25, intrusions: 1, merges: 1, splits: 1, drops: 1 },
    what: { typos: 0.46, intrusions: randomInt(2, 4), merges: randomInt(1, 3), splits: randomInt(1, 2), drops: randomInt(1, 3) }
  };
  const profile = profiles[level];
  const intensity = level === "mild" ? 0 : level === "nonsense" ? 1 : 2;

  text = mutateWords(text, profile.typos, intensity);
  for (let i = 0; i < profile.intrusions; i++) text = addLetterIntrusions(text, 1);
  for (let i = 0; i < profile.merges; i++) text = mergeWords(text, 1);
  for (let i = 0; i < profile.splits; i++) text = splitWord(text, 1);
  for (let i = 0; i < profile.drops; i++) {
    if (chance(level === "what" ? 0.75 : 0.52)) text = dropWord(text);
  }

  if (level === "nonsense" && chance(0.34)) text = duplicateWord(text);
  if (level === "what" && chance(0.68)) text = scrambleChunk(text);
  if (level === "what" && chance(0.34)) text = duplicateWord(text);

  if (level !== "what" || chance(0.64)) text = text.toLowerCase();
  if (level === "what" && chance(0.22)) {
    const words = text.split(" ");
    const candidates = words.map((word, index) => ({ word, index }))
      .filter(({ word }) => /^[a-z]{3,}$/i.test(word));
    if (candidates.length) {
      const chosen = pick(candidates);
      words[chosen.index] = chosen.word.toUpperCase();
      text = words.join(" ");
    }
  }
  if (level === "what" && chance(0.35)) text = text.replace(/ /g, () => chance(0.38) ? "" : " ");

  text = text.replace(/\s+/g, " ").trim();
  if (chance(level === "what" ? 0.38 : 0.18)) text += pick([".", "..", "??", ""]);
  else text = text.replace(/[.!?]+$/, "");
  if ((state.mood === "panicked" || state.mood === "scared") && chance(0.4)) text += pick(["!!", "??", "!!!"]);
  return text.trim();
}


/*
 * Neural engine foundation.
 *
 * Model bundle contract:
 *   models/sleeptext-neural-v1.json
 *   models/sleeptext-neural-v1.bin
 *
 * The JSON metadata contains:
 *   format, version, architecture, embeddingDimensions,
 *   vocabulary (exactly 512 tokens), and weightsFile.
 *
 * The binary contains Float32 values in this order:
 *   1. 512 x 8 word-embedding table
 *   2. For each dense layer: output-major weights, then biases
 *
 * The training/export pipeline will produce these assets in a later phase.
 */
const NEURAL_ARCHITECTURE = Object.freeze([83, 150, 160, 170, 180, 180, 170, 160, 150, 512]);
const NEURAL_EMBEDDING_SIZE = 8;
const NEURAL_VOCABULARY_SIZE = 512;
const NEURAL_METADATA_URL = new URL("models/sleeptext-neural-v1.json", document.baseURI);
const NEURAL_SPECIAL_TOKENS = [
  "<UNK>", "<START>", "<END>", "<THOUGHT>",
  "<PERIOD>", "<QUESTION>", "<COMMA>"
];

const NEURAL_TOPIC_IDS = Object.keys(TOPIC_CORPUS);
const NEURAL_MOOD_IDS = Object.keys(MOOD_WORDS);
const NEURAL_LEVEL_IDS = ["mild", "nonsense", "what"];
const NEURAL_LOCATION_IDS = Object.keys(LOCATION_WORDS);
const NEURAL_OBJECT_IDS = Object.keys(OBJECT_WORDS);
  if (!NEURAL_LOCATION_IDS.includes("none")) {
    throw new Error("Neural location inputs must include the none category.");
  }


const NEURAL_EXPECTED_PARAMETER_COUNT = (() => {
  let count = NEURAL_VOCABULARY_SIZE * NEURAL_EMBEDDING_SIZE;
  for (let i = 0; i < NEURAL_ARCHITECTURE.length - 1; i++) {
    const inputSize = NEURAL_ARCHITECTURE[i];
    const outputSize = NEURAL_ARCHITECTURE[i + 1];
    count += inputSize * outputSize + outputSize;
  }
  return count;
})();

let neuralModel = null;
let neuralLoadPromise = null;
let neuralStatus = "not-loaded";
let generationInProgress = false;

function setNeuralStatus(status) {
  neuralStatus = status;

  const neuralButton = document.querySelector('.engine-choice[data-value="neural"]');
  const badge = neuralButton && neuralButton.querySelector(".engine-badge");
  const help = $("#engineHelp");

  const labels = {
    "not-loaded": "AUTO-LOAD",
    loading: "LOADING",
    ready: "READY",
    unavailable: "MODEL PENDING"
  };

  if (badge) badge.textContent = labels[status] || "NEURAL ENGINE";
  if (neuralButton) {
    neuralButton.setAttribute("aria-busy", String(status === "loading"));
    neuralButton.disabled = status === "loading";
  }

  if (!help) return;
  if (state.engine !== "neural") {
    help.textContent = "Both engines use the same settings. Just choose one and generate.";
  } else if (status === "loading") {
    help.textContent = "Loading the neural model automatically. This only happens when you first choose this engine.";
  } else if (status === "ready") {
    help.textContent = "Neural Network is ready. Generation runs locally in this browser.";
  } else if (status === "unavailable") {
    help.textContent = "The trained neural model is not included in this build yet. Algorithm is still ready to use.";
  } else {
    help.textContent = "Choose Neural Network and SleepText will check for its model automatically.";
  }
}

function validateNeuralMetadata(metadata) {
  if (!metadata || metadata.format !== "sleeptext-neural-v1") {
    throw new Error("Unsupported neural model format.");
  }
  if (!Array.isArray(metadata.architecture) ||
      metadata.architecture.length !== NEURAL_ARCHITECTURE.length ||
      metadata.architecture.some((size, index) => size !== NEURAL_ARCHITECTURE[index])) {
    throw new Error("Neural model architecture does not match this SleepText version.");
  }
  if (metadata.embeddingDimensions !== NEURAL_EMBEDDING_SIZE) {
    throw new Error("Neural model embedding size is incompatible.");
  }
  if (!Array.isArray(metadata.vocabulary) ||
      metadata.vocabulary.length !== NEURAL_VOCABULARY_SIZE ||
      metadata.vocabulary.some((token) => typeof token !== "string" || !token.trim())) {
    throw new Error("Neural model vocabulary must contain exactly 512 valid tokens.");
  }
  if (new Set(metadata.vocabulary).size !== NEURAL_VOCABULARY_SIZE) {
    throw new Error("Neural model vocabulary contains duplicate tokens.");
  }
  for (const token of NEURAL_SPECIAL_TOKENS) {
    if (!metadata.vocabulary.includes(token)) {
      throw new Error("Neural model is missing a required special token.");
    }
  }
  if (typeof metadata.weightsFile !== "string" ||
      !metadata.weightsFile ||
      metadata.weightsFile.startsWith("/") ||
      metadata.weightsFile.includes("..")) {
    throw new Error("Neural model weight-file path is invalid.");
  }
}

async function loadNeuralModel() {
  const metadataResponse = await fetch(NEURAL_METADATA_URL, { cache: "force-cache" });
  if (!metadataResponse.ok) {
    throw new Error("Neural model metadata could not be loaded.");
  }

  const metadata = await metadataResponse.json();
  validateNeuralMetadata(metadata);

  const weightsUrl = new URL(metadata.weightsFile, NEURAL_METADATA_URL);
  if (weightsUrl.origin !== NEURAL_METADATA_URL.origin) {
    throw new Error("Neural model weights must be hosted with SleepText.");
  }

  const weightsResponse = await fetch(weightsUrl, { cache: "force-cache" });
  if (!weightsResponse.ok) {
    throw new Error("Neural model weights could not be loaded.");
  }

  const buffer = await weightsResponse.arrayBuffer();
  const expectedBytes = NEURAL_EXPECTED_PARAMETER_COUNT * Float32Array.BYTES_PER_ELEMENT;
  if (buffer.byteLength !== expectedBytes) {
    throw new Error("Neural model weight file has an unexpected size.");
  }

  const parameters = new Float32Array(buffer);
  for (let i = 0; i < parameters.length; i++) {
    if (!Number.isFinite(parameters[i])) {
      throw new Error("Neural model contains an invalid weight.");
    }
  }

  const embeddingsLength = NEURAL_VOCABULARY_SIZE * NEURAL_EMBEDDING_SIZE;
  const embeddings = parameters.subarray(0, embeddingsLength);
  const layers = [];
  let offset = embeddingsLength;

  for (let i = 0; i < NEURAL_ARCHITECTURE.length - 1; i++) {
    const inputSize = NEURAL_ARCHITECTURE[i];
    const outputSize = NEURAL_ARCHITECTURE[i + 1];
    const weightsLength = inputSize * outputSize;
    const weights = parameters.subarray(offset, offset + weightsLength);
    offset += weightsLength;
    const biases = parameters.subarray(offset, offset + outputSize);
    offset += outputSize;
    layers.push({ inputSize, outputSize, weights, biases });
  }

  if (offset !== parameters.length) {
    throw new Error("Neural model parameter layout is invalid.");
  }

  return {
    metadata,
    vocabulary: metadata.vocabulary,
    wordToIndex: new Map(metadata.vocabulary.map((token, index) => [token, index])),
    embeddings,
    layers
  };
}

async function ensureNeuralModel() {
  if (neuralModel) return neuralModel;
  if (neuralLoadPromise) return neuralLoadPromise;

  setNeuralStatus("loading");
  refreshReadyState();

  neuralLoadPromise = loadNeuralModel()
    .then((model) => {
      neuralModel = model;
      setNeuralStatus("ready");
      return model;
    })
    .catch((error) => {
      console.warn("SleepText neural model is not ready:", error);
      setNeuralStatus("unavailable");
      return null;
    })
    .finally(() => {
      neuralLoadPromise = null;
      refreshReadyState();
    });

  return neuralLoadPromise;
}

function writeNeuralEmbedding(vector, offset, token, model) {
  const unknownId = model.wordToIndex.get("<UNK>");
  const tokenId = model.wordToIndex.has(token) ? model.wordToIndex.get(token) : unknownId;
  const embeddingOffset = tokenId * NEURAL_EMBEDDING_SIZE;
  for (let i = 0; i < NEURAL_EMBEDDING_SIZE; i++) {
    vector[offset + i] = model.embeddings[embeddingOffset + i];
  }
  return offset + NEURAL_EMBEDDING_SIZE;
}

function writeNeuralOneHot(vector, offset, choices, selected) {
  const index = choices.indexOf(selected);
  if (index >= 0) vector[offset + index] = 1;
  return offset + choices.length;
}

function encodeNeuralInput(model, context, settings, position, sentenceStart, thoughtStart, previousPunctuation) {
  const vector = new Float32Array(NEURAL_ARCHITECTURE[0]);
  let offset = 0;

  const previous = context.length > 1 ? context[context.length - 2] : "<START>";
  const current = context.length ? context[context.length - 1] : "<START>";
  offset = writeNeuralEmbedding(vector, offset, previous, model);
  offset = writeNeuralEmbedding(vector, offset, current, model);

  offset = writeNeuralOneHot(vector, offset, NEURAL_TOPIC_IDS, settings.topic || "random");
  offset = writeNeuralOneHot(vector, offset, NEURAL_MOOD_IDS, settings.mood);
  offset = writeNeuralOneHot(vector, offset, NEURAL_LEVEL_IDS, settings.level);
  offset = writeNeuralOneHot(vector, offset, NEURAL_LOCATION_IDS, settings.location || "none");

  for (const objectId of NEURAL_OBJECT_IDS) {
    vector[offset++] = settings.objects.includes(objectId) ? 1 : 0;
  }

  vector[offset++] = Math.min(position / 40, 1);
  vector[offset++] = sentenceStart ? 1 : 0;
  vector[offset++] = thoughtStart ? 1 : 0;
  vector[offset++] = previousPunctuation ? 1 : 0;

  if (offset !== NEURAL_ARCHITECTURE[0]) {
    throw new Error("SleepText neural input encoding does not match the 83-input architecture.");
  }
  return vector;
}

function softmax(logits) {
  let maximum = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    if (logits[i] > maximum) maximum = logits[i];
  }

  const probabilities = new Float32Array(logits.length);
  let total = 0;
  for (let i = 0; i < logits.length; i++) {
    const value = Math.exp(logits[i] - maximum);
    probabilities[i] = value;
    total += value;
  }

  if (!Number.isFinite(total) || total <= 0) {
    throw new Error("Neural model produced invalid prediction scores.");
  }
  for (let i = 0; i < probabilities.length; i++) probabilities[i] /= total;
  return probabilities;
}

function predictNeuralToken(model, input) {
  let activations = input;

  for (let layerIndex = 0; layerIndex < model.layers.length; layerIndex++) {
    const layer = model.layers[layerIndex];
    const output = new Float32Array(layer.outputSize);
    const isOutputLayer = layerIndex === model.layers.length - 1;

    for (let out = 0; out < layer.outputSize; out++) {
      let sum = layer.biases[out];
      const weightOffset = out * layer.inputSize;
      for (let inputIndex = 0; inputIndex < layer.inputSize; inputIndex++) {
        sum += layer.weights[weightOffset + inputIndex] * activations[inputIndex];
      }
      output[out] = isOutputLayer ? sum : Math.max(0, sum);
    }
    activations = output;
  }

  return softmax(activations);
}

function collectRequiredNeuralWords(settings) {
  const required = new Set();
  for (const objectId of settings.objects) {
    for (const word of (OBJECT_WORDS[objectId] || [])) required.add(word);
  }
  for (const word of (LOCATION_WORDS[settings.location] || [])) required.add(word);
  return required;
}

function chooseNeuralToken(probabilities, model, settings, recentTokens, usedWords, requiredWords, allowEnd, personalBoosts = new Map()) {
  const temperature = settings.level === "mild" ? 0.88 : settings.level === "nonsense" ? 1.08 : 1.28;
  const candidates = [];

  for (let i = 0; i < probabilities.length; i++) {
    const token = model.vocabulary[i];
    if (token === "<UNK>" || token === "<START>" || token === "<THOUGHT>" || token.startsWith("<UNUSED_")) continue;
    if (token === "<END>" && !allowEnd) continue;

    const isPunctuation = token === "<PERIOD>" || token === "<QUESTION>" || token === "<COMMA>" || token === "<THOUGHT>";
    if (isPunctuation && recentTokens.length && 
        ["<PERIOD>", "<QUESTION>", "<COMMA>", "<THOUGHT>"].includes(recentTokens[recentTokens.length - 1])) {
      continue;
    }

    let score = Math.log(Math.max(probabilities[i], 1e-12)) / temperature;
    if (personalBoosts.has(token)) score += Math.log(personalBoosts.get(token));
    if (recentTokens.slice(-4).includes(token)) score -= 0.65;
    if (requiredWords.has(token) && !usedWords.has(token)) score += 0.95;
    candidates.push({ token, score });
  }

  if (!candidates.length) return null;
  candidates.sort((a, b) => b.score - a.score);
  const shortlist = candidates.slice(0, 32);
  const maximum = shortlist[0].score;
  const weights = shortlist.map((item) => Math.exp(item.score - maximum));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let pickValue = Math.random() * total;

  for (let i = 0; i < shortlist.length; i++) {
    pickValue -= weights[i];
    if (pickValue <= 0) return shortlist[i].token;
  }
  return shortlist[shortlist.length - 1].token;
}

function renderNeuralTokens(tokens) {
  let output = "";
  for (const token of tokens) {
    if (token === "<END>" || token === "<START>" || token === "<UNK>") continue;
    if (token === "<THOUGHT>") {
      output = output.replace(/[.!?]+$/, "");
      if (output && !output.endsWith(",")) output += ",";
      continue;
    }
    if (token === "<PERIOD>" || token === "<QUESTION>" || token === "<COMMA>") {
      output = output.trimEnd();
      output += token === "<PERIOD>" ? "." : token === "<QUESTION>" ? "?" : ",";
      continue;
    }
    output += (output ? " " : "") + token;
  }
  return output.trim();
}

function buildNeuralMessage(model) {
  const openingChoices = [...START_ANCHORS, ...(MOOD_ANCHORS[state.mood] || [])];
  let opening = pick(openingChoices).toLowerCase().split(/\s+/);
  opening = opening.map((word) => model.wordToIndex.has(word) ? word : "<UNK>");
  if (opening.includes("<UNK>")) {
    const fallbackWords = model.vocabulary.filter((word) => /^[a-z]+$/.test(word));
    opening = fallbackWords.length >= 2 ? fallbackWords.slice(0, 2) : ["can", "you"];
  }

  const tokens = opening.slice();
  const requiredWords = collectRequiredNeuralWords(state);
  const usedWords = new Set(tokens);
  const minimumWords = state.level === "mild" ? 12 : state.level === "nonsense" ? 14 : 16;
  const maximumWords = Math.min(48, 25 + state.objects.length * 2 + (state.location && state.location !== "none" ? 3 : 0));
  let generatedWords = tokens.length;
  let sentenceStart = false;
  let thoughtStart = false;
  let previousPunctuation = false;

  for (let step = 0; step < maximumWords + 12; step++) {
    const input = encodeNeuralInput(
      model, tokens, state, generatedWords, sentenceStart, thoughtStart, previousPunctuation
    );
    const probabilities = predictNeuralToken(model, input);
    const personalBoosts = getPersonalTokenBoosts(tokens, model, state);
    const next = chooseNeuralToken(
      probabilities, model, state, tokens.slice(-4), usedWords, requiredWords, generatedWords >= minimumWords, personalBoosts
    );
    if (!next) break;
    if (next === "<END>") break;

    tokens.push(next);
    if (next === "<THOUGHT>") {
      thoughtStart = true;
      previousPunctuation = false;
    } else if (next === "<PERIOD>" || next === "<QUESTION>") {
      sentenceStart = true;
      thoughtStart = false;
      previousPunctuation = true;
    } else if (next === "<COMMA>") {
      previousPunctuation = true;
    } else {
      generatedWords++;
      usedWords.add(next);
      sentenceStart = false;
      thoughtStart = false;
      previousPunctuation = false;
    }

    if (generatedWords >= maximumWords) break;
  }

  return renderNeuralTokens(tokens);
}


/* Personal training: a per-browser next-token adaptation layer.
 * Published network weights remain immutable; user examples create
 * local word-transition counts that bias matching neural predictions.
 */
const PERSONAL_TRAINING_KEY = "sleeptext.personal-training.v1";
const MAX_PERSONAL_EXAMPLES = 250;
let personalTrainingExamples = loadPersonalTraining();

function loadPersonalTraining() {
  try {
    const saved = JSON.parse(localStorage.getItem(PERSONAL_TRAINING_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) => item && typeof item.text === "string" &&
      typeof item.topic === "string" && typeof item.mood === "string" &&
      typeof item.level === "string").slice(-MAX_PERSONAL_EXAMPLES);
  } catch (error) {
    console.warn("Could not load personal SleepText training:", error);
    return [];
  }
}

function savePersonalTraining() {
  try {
    localStorage.setItem(PERSONAL_TRAINING_KEY, JSON.stringify(personalTrainingExamples));
    updateTrainingStatus();
    return true;
  } catch (error) {
    console.warn("Could not save personal SleepText training:", error);
    $("#trainingStatus").textContent = "Storage is unavailable or full. Export or remove some examples.";
    return false;
  }
}

function neuralTrainingTokens(text, model) {
  const raw = text.toLowerCase().match(/[a-z']+|[.!?,]/g) || [];
  const special = { ".": "<PERIOD>", "!": "<PERIOD>", "?": "<QUESTION>", ",": "<COMMA>" };
  return raw.map((token) => {
    const mapped = special[token] || token;
    return model.wordToIndex.has(mapped) ? mapped : "<UNK>";
  });
}

function getPersonalTokenBoosts(context, model, settings) {
  if (!personalTrainingExamples.length || context.length < 2) return new Map();
  const previous = context[context.length - 2];
  const current = context[context.length - 1];
  const exactCounts = new Map();
  const fallbackCounts = new Map();

  for (const example of personalTrainingExamples) {
    const contextMatch =
      (example.topic === settings.topic || example.topic === "random") &&
      example.mood === settings.mood &&
      example.level === settings.level &&
      (example.location || "none") === (settings.location || "none") &&
      JSON.stringify([...(example.objects || [])].sort()) === JSON.stringify([...(settings.objects || [])].sort());
    if (!contextMatch) continue;

    const tokens = neuralTrainingTokens(example.text, model);
    const sequence = ["<START>", "<START>", ...tokens, "<END>"];
    for (let i = 2; i < sequence.length; i++) {
      if (sequence[i - 1] !== current) continue;
      const target = sequence[i];
      if (target === "<END>" || target === "<UNK>" || target.startsWith("<UNUSED_")) continue;
      fallbackCounts.set(target, (fallbackCounts.get(target) || 0) + 1);
      if (sequence[i - 2] === previous) {
        exactCounts.set(target, (exactCounts.get(target) || 0) + 1);
      }
    }
  }

  // Prefer exact trigram matches. If an example does not contain that exact
  // pair, fall back to the current word's learned next-word distribution.
  const counts = exactCounts.size ? exactCounts : fallbackCounts;
  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  const boosts = new Map();
  for (const [token, count] of counts) {
    boosts.set(token, 1 + Math.min(2.5, count / Math.max(1, total) * 8));
  }
  return boosts;
}

function updateTrainingStatus(message) {
  const status = $("#trainingStatus");
  if (!status) return;
  if (message) status.textContent = message;
  else {
    const count = personalTrainingExamples.length;
    status.textContent = count
      ? count + " personal example" + (count === 1 ? "" : "s") + " saved on this device."
      : "No personal examples added yet.";
  }
  $("#exportTrainingButton").disabled = personalTrainingExamples.length === 0;
  $("#resetTrainingButton").disabled = personalTrainingExamples.length === 0;
}

$("#trainingToggle")?.addEventListener("click", () => {
  const workspace = $("#trainingWorkspace");
  const open = workspace.hidden;
  workspace.hidden = !open;
  $("#trainingToggle").setAttribute("aria-expanded", String(open));
  $("#trainingToggle").textContent = open ? "CLOSE TRAINING MODE" : "OPEN TRAINING MODE";
  if (open) $("#trainingExample").focus();
});

$("#teachExampleButton")?.addEventListener("click", () => {
  const text = $("#trainingExample").value.trim();
  const words = text.match(/[a-z']+/gi) || [];
  if (!state.topic || !state.mood || !state.level) {
    updateTrainingStatus("Choose a topic, mood, and drowsiness level above first.");
    return;
  }
  if (words.length < 3) {
    updateTrainingStatus("Add a message with at least three words so it has useful transitions to learn.");
    return;
  }

  personalTrainingExamples.push({
    text: text.slice(0, 500),
    topic: state.topic,
    mood: state.mood,
    level: state.level,
    location: state.location || "none",
    objects: [...state.objects],
    createdAt: new Date().toISOString()
  });
  personalTrainingExamples = personalTrainingExamples.slice(-MAX_PERSONAL_EXAMPLES);
  if (savePersonalTraining()) {
    $("#trainingExample").value = "";
    updateTrainingStatus("Example learned. Add more examples to shape your personal style.");
  }
});

$("#exportTrainingButton")?.addEventListener("click", () => {
  if (!personalTrainingExamples.length) return;
  const payload = { format: "sleeptext-personal-training-v1", exportedAt: new Date().toISOString(), examples: personalTrainingExamples };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "sleeptext-my-training.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  updateTrainingStatus("Your personal examples were exported.");
});

$("#resetTrainingButton")?.addEventListener("click", () => {
  if (!personalTrainingExamples.length) return;
  if (!window.confirm("Clear all personal SleepText training saved on this device?")) return;
  personalTrainingExamples = [];
  try {
    localStorage.removeItem(PERSONAL_TRAINING_KEY);
    updateTrainingStatus("Personal training cleared. The official model was not changed.");
  } catch (error) {
    updateTrainingStatus("Could not clear browser storage.");
  }
});

updateTrainingStatus();

function updateButton(button, selected) {
  button.setAttribute("aria-pressed", String(selected));
  button.classList.toggle("selected", selected);
}

document.querySelectorAll(".choice-grid").forEach((group) => {
  group.addEventListener("click", (event) => {
    const button = event.target.closest("button.choice");
    if (!button) return;
    const groupName = group.dataset.group;
    const value = button.dataset.value;

    if (groupName === "engine") {
      const previous = group.querySelector('[aria-pressed="true"]');
      if (previous !== button) {
        if (previous) updateButton(previous, false);
        updateButton(button, true);
        state.engine = value;
        handleEngineSelection();
      }
      refreshReadyState();
      return;
    }

    if (groupName === "objects") {
      const index = state.objects.indexOf(value);
      if (index >= 0) state.objects.splice(index, 1);
      else state.objects.push(value);
      updateButton(button, index < 0);
    } else {
      const previous = group.querySelector('[aria-pressed="true"]');
      if (previous && previous !== button) updateButton(previous, false);
      const isSelected = button.getAttribute("aria-pressed") !== "true";
      updateButton(button, isSelected);
      state[groupName] = isSelected ? value : null;
    }
    refreshReadyState();
  });
});


function handleEngineSelection() {
  if (state.engine === "neural") {
    setNeuralStatus(neuralModel ? "ready" : neuralStatus);
    if (!neuralModel && neuralStatus !== "unavailable") ensureNeuralModel();
  } else {
    setNeuralStatus(neuralStatus);
  }
  refreshReadyState();
}

function refreshReadyState(preserveHint = false) {
  const settingsReady = Boolean(state.level && state.topic && state.mood);
  const engineReady = state.engine === "algorithm" || neuralStatus === "ready";
  $("#generateButton").disabled = !settingsReady || !engineReady || generationInProgress;

  if (preserveHint) return;

  if (!settingsReady) {
    $("#hint").textContent = "Choose a drowsiness level, topic, and mood to begin.";
  } else if (state.engine === "neural" && neuralStatus === "loading") {
    $("#hint").textContent = "Loading the neural model automatically...";
  } else if (state.engine === "neural" && neuralStatus !== "ready") {
    $("#hint").textContent = "The neural model is not available in this build yet. Switch to Algorithm to generate text.";
  } else {
    $("#hint").textContent = state.objects.length + " object" + (state.objects.length === 1 ? "" : "s") + " selected · " +
      (state.location && state.location !== "none" ? "location added" : "no location") + " · ready to descend";
  }
}

async function generate() {
  if (!state.level || !state.topic || !state.mood || generationInProgress) return;

  generationInProgress = true;
  refreshReadyState(true);

  try {
    let rawMessage;
    if (state.engine === "neural") {
      const model = await ensureNeuralModel();
      if (!model) return;
      rawMessage = buildNeuralMessage(model);
    } else {
      rawMessage = buildMessage();
    }

    const result = sleepify(rawMessage, state.level);
    $("#message").textContent = result;
    $("#message").classList.remove("placeholder");
    $("#sleepStatus").textContent = state.engine === "neural"
      ? "NEURAL SIGNAL GENERATED"
      : state.level === "what"
        ? "BRAIN CONNECTION LOST"
        : state.level === "nonsense" ? "SIGNAL GETTING WEIRD" : "BARELY AWAKE";
    $("#copyButton").disabled = false;
    $("#hint").textContent = "Message generated. The keyboard may have its own plans.";
  } catch (error) {
    console.error("SleepText generation failed:", error);
    $("#sleepStatus").textContent = "GENERATION ERROR";
    $("#hint").textContent = "Something went wrong while generating. Try the other engine.";
  } finally {
    generationInProgress = false;
    refreshReadyState(true);
  }
}

$("#generateButton").addEventListener("click", generate);
$("#copyButton").addEventListener("click", async () => {
  const text = $("#message").textContent;
  try {
    await navigator.clipboard.writeText(text);
    $("#copyButton").textContent = "COPIED ✓";
    setTimeout(() => { $("#copyButton").textContent = "COPY"; }, 1400);
  } catch {
    $("#hint").textContent = "Clipboard access unavailable here — select and copy the message manually.";
  }
});
refreshReadyState();
