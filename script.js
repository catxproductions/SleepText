const state = { level: null, topic: null, objects: [], location: null, mood: null };
const $ = (selector) => document.querySelector(selector);
const pick = (items) => items[Math.floor(Math.random() * items.length)];
const chance = (probability) => Math.random() < probability;

const topics = {
  gaming: { thing: ["the game", "my game", "the server", "the controller"], actions: ["is doing the weird thing again", "keeps making that noise", "is not where i left it", "needs me to press the other button"] },
  school: { thing: ["my homework", "the classroom", "the assignment", "that pencil"], actions: ["is looking at me funny", "was due yesterday i think", "keeps moving around", "forgot what page it is on"] },
  animals: { thing: ["the animal", "that cat", "the dog", "the tiny creature"], actions: ["knows something i dont", "is making the floor noises", "keeps asking for the password", "is supposed to be asleep"] },
  food: { thing: ["the sandwich", "my dinner", "the cereal", "that banana"], actions: ["is not supposed to be warm", "keeps looking at the spoon", "was in the other room", "is somehow in charge now"] },
  technology: { thing: ["the computer", "my phone", "the wifi", "the keyboard"], actions: ["is thinking too loudly", "keeps opening the wrong thing", "has the wrong number of buttons", "is trying to tell me something"] },
  friends: { thing: ["my friend", "the group chat", "someone", "that one person"], actions: ["said the weirdest thing", "is probably still awake", "knows where it went", "sent me a message about soup"] },
  dreams: { thing: ["the dream", "that hallway", "the moon", "the clouds"], actions: ["was in the kitchen again", "keeps changing the rules", "said it was almost Tuesday", "is waiting for the elevator"] },
  random: { thing: ["the situation", "everything", "the thing", "this whole situation"], actions: ["is not adding up", "was different a minute ago", "has too many corners", "is probably made of toast"] }
};

const moodText = {
  panicked: ["WAIT WAIT", "OH NO", "HELP", "quick question"],
  worried: ["im a little concerned", "wait", "i think something is wrong", "not to worry but"],
  neutral: ["so", "anyway", "just saying", "okay"],
  happy: ["YAY", "this is great", "hehe", "good news"],
  sad: ["oh", "i miss", "i dont know why but", "its okay i guess"],
  scared: ["why is that moving", "im not going in there", "HELLO??", "something is wrong"],
  angry: ["ARE YOU SERIOUS", "bro", "im actually annoyed", "WHY"]
};

const objectDetails = {
  cat: ["the cat", "my cat", "that cat"], computer: ["the computer", "my computer"], banana: ["the banana", "a banana"],
  chair: ["the chair", "my chair"], spoon: ["the spoon", "that spoon"], submarine: ["the submarine", "a submarine"],
  fridge: ["the refrigerator", "the fridge"], keyboard: ["the keyboard", "my keyboard"], door: ["the door", "that door"],
  sock: ["my sock", "the sock"], toaster: ["the toaster", "that toaster"], fish: ["the fish", "a fish"]
};
const locationText = {
  bedroom: ["in my bedroom", "by the bed", "under the blanket"], kitchen: ["in the kitchen", "by the fridge", "under the table"],
  basement: ["in the basement", "downstairs", "under the house"], school: ["at school", "in the classroom", "by the lockers"],
  outside: ["outside", "in the yard", "by the road"], underwater: ["underwater", "at the bottom of the pool", "under the ocean"],
  none: ["nowhere", "in the wrong place", "somewhere else"]
};

const typoMap = [
  [/the/gi, ["teh", "th", "thee"]], [/you/gi, ["yu", "u", "yuo"]], [/your/gi, ["ur", "yor", "youre"]],
  [/what/gi, ["wat", "wht", "whut"]], [/because/gi, ["becuz", "bcause", "becase"]],
  [/going/gi, ["goign", "goin", "giong"]], [/where/gi, ["were", "wher", "wherre"]],
  [/there/gi, ["ther", "thre", "their"]], [/with/gi, ["wth", "whit", "wih"]]
];

function typoWord(word, intensity) {
  if (word.length < 3 || !/[a-z]/i.test(word)) return word;
  let result = word;
  if (chance(0.42)) {
    const match = typoMap.find(([pattern]) => pattern.test(result));
    if (match) result = pick(match[1]);
  }
  if (chance(0.35 + intensity * 0.1)) {
    const index = Math.floor(Math.random() * result.length);
    result = result.slice(0, index) + result.slice(index + 1);
  }
  if (chance(0.25 + intensity * 0.12)) {
    const index = Math.floor(Math.random() * result.length);
    result = result.slice(0, index) + result[index] + result.slice(index);
  }
  if (chance(0.2 + intensity * 0.12) && result.length > 3) {
    const index = 1 + Math.floor(Math.random() * (result.length - 2));
    const next = Math.min(index + 1, result.length - 1);
    result = result.slice(0, index) + result[next] + result[index] + result.slice(next + 1);
  }
  return result;
}

function baseMessage() {
  const topic = topics[state.topic === "random" ? pick(Object.keys(topics).filter(k => k !== "random")) : state.topic];
  const thing = pick(topic.thing);
  const action = pick(topic.actions);
  const mood = pick(moodText[state.mood]);
  const selectedObjects = state.objects.map(id => pick(objectDetails[id]));
  const objectA = selectedObjects[0] || pick(["my phone", "the blanket", "the wall", "the pillow"]);
  const objectB = selectedObjects[1] || pick(["the floor", "the window", "the moon", "my other sock"]);
  const place = state.location ? pick(locationText[state.location]) : "";
  const placeBit = place ? " " + place : "";

  const patterns = [
    () => `${mood} ${thing} ${action}${placeBit} and ${objectA} is supposed to be helping`,
    () => `i was just trying to find ${objectA} but ${thing} ${action}${placeBit}`,
    () => `${thing} ${action} and now ${objectA} is talking to ${objectB}${placeBit}`,
    () => `why is ${objectA} next to ${thing} when ${action}${placeBit}`,
    () => `${mood} dont let ${objectA} touch ${objectB} because ${thing} ${action}${placeBit}`,
    () => `i think ${thing} ${action} but the ${objectA.replace(/^(the|my|a) /, "")} keeps moving${placeBit}`
  ];
  return pick(patterns)().replace(/\s+/g, " ").trim();
}

function scrambleOrder(text) {
  const words = text.split(" ");
  if (words.length < 7) return text;
  const start = 1 + Math.floor(Math.random() * Math.max(1, words.length - 4));
  const count = Math.min(2 + Math.floor(Math.random() * 3), words.length - start);
  const chunk = words.splice(start, count);
  const insertAt = Math.floor(Math.random() * (words.length + 1));
  words.splice(insertAt, 0, ...chunk);
  return words.join(" ");
}

function mergeWords(text, count) {
  let words = text.split(" ");
  for (let i = 0; i < count && words.length > 3; i++) {
    const index = Math.floor(Math.random() * (words.length - 1));
    if (words[index].length + words[index + 1].length < 18) {
      words[index] += words[index + 1];
      words.splice(index + 1, 1);
    }
  }
  return words.join(" ");
}

function addLetterIntrusions(text, count) {
  const letters = ["x", "y", "q", "z", "k", "Y", "X", "h"];
  const words = text.split(" ");
  for (let i = 0; i < count; i++) {
    const index = Math.floor(Math.random() * (words.length + 1));
    words.splice(index, 0, pick(letters));
  }
  return words.join(" ");
}

function sleepify(text, level) {
  const settings = {
    mild: { typo: 0.16, intrusions: 0, merges: 0, drops: 0, scramble: false },
    nonsense: { typo: 0.42, intrusions: 1, merges: 1, drops: 1, scramble: true },
    what: { typo: 0.72, intrusions: 3, merges: 3, drops: 2, scramble: true }
  }[level];

  let words = text.split(" ").map(word => chance(settings.typo) ? typoWord(word, level === "mild" ? 0 : level === "nonsense" ? 1 : 2) : word);
  text = words.join(" ");

  if (level !== "mild" && chance(level === "what" ? 0.8 : 0.48)) text = scrambleOrder(text);
  if (settings.merges) text = mergeWords(text, settings.merges + (level === "what" && chance(0.5) ? 1 : 0));
  if (settings.intrusions) text = addLetterIntrusions(text, settings.intrusions);

  if (level === "nonsense" && chance(0.45)) text += " " + pick(["wait what", "is that the word", "when you order the dog", "i think it moved"]);
  if (level === "what" && chance(0.75)) text += " " + pick(["is the when word is", "and it is up the", "why is the wall doing that", "the other one knows"]);
  for (let i = 0; i < settings.drops; i++) {
    const parts = text.split(" ");
    if (parts.length > 8) parts.splice(1 + Math.floor(Math.random() * (parts.length - 2)), 1);
    text = parts.join(" ");
  }

  if (level === "mild") {
    if (chance(0.3)) text = text.replace(/\b(and|but|because)\b/i, "");
    text = text.toLowerCase();
  } else if (level === "nonsense") {
    text = text.toLowerCase();
    if (chance(0.35)) text = text.replace(/\b(is|the|to|and)\b/i, "");
    if (chance(0.25)) text = text.replace(/\b([a-z]{3,})\b/i, "$1 $1");
  } else {
    if (chance(0.55)) text = text.toLowerCase();
    if (chance(0.35)) text = text.toUpperCase();
    if (chance(0.7)) text = text.replace(/\s/g, () => chance(0.35) ? "" : " ");
    if (chance(0.6)) text = text.replace(/\b([a-z]{3,})\b/i, "$1 " + pick(["y", "x", "q"]));
  }
  return text.replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "");
}

function updateButton(button, selected) {
  button.setAttribute("aria-pressed", String(selected));
  button.classList.toggle("selected", selected);
}

document.querySelectorAll(".choice-grid").forEach(group => {
  group.addEventListener("click", event => {
    const button = event.target.closest("button.choice");
    if (!button) return;
    const groupName = group.dataset.group;
    const value = button.dataset.value;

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

function refreshReadyState() {
  const ready = Boolean(state.level && state.topic && state.mood);
  $("#generateButton").disabled = !ready;
  $("#hint").textContent = ready
    ? `${state.objects.length} object${state.objects.length === 1 ? "" : "s"} selected · ${state.location && state.location !== "none" ? "location added" : "no location"} · ready to descend`
    : "Choose a drowsiness level, topic, and mood to begin.";
}

function generate() {
  if (!state.level || !state.topic || !state.mood) return;
  const result = sleepify(baseMessage(), state.level);
  $("#message").textContent = result;
  $("#message").classList.remove("placeholder");
  $("#sleepStatus").textContent = state.level === "what" ? "BRAIN CONNECTION LOST" : state.level === "nonsense" ? "SIGNAL GETTING WEIRD" : "BARELY AWAKE";
  $("#copyButton").disabled = false;
  $("#hint").textContent = "Message generated. Accuracy not guaranteed.";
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
