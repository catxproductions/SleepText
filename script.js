const state = { level: null, topic: null, objects: [], location: null, mood: null };
const $ = (selector) => document.querySelector(selector);
const pick = (items) => items[Math.floor(Math.random() * items.length)];
const chance = (probability) => Math.random() < probability;
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const topics = {
  gaming: {
    subjects: ["the game", "my game", "the server", "the controller", "the loading screen", "the save file"],
    problems: ["keeps loading the wrong level", "is waiting for the wrong player", "forgot where the buttons go", "is making the menu noise again", "moved my progress to yesterday"],
    actions: ["is hiding behind the settings", "keeps asking for a password", "is standing in the wrong lobby", "has been paused for three hours", "is trying to play the ceiling"],
    activities: ["save the game", "find the missing map", "turn the controller around", "ask the server what time it is", "put the buttons back"],
    quotes: ['"the map is asleep"', '"press the other Tuesday"', '"the player is in the fridge"', '"you have unlocked the wrong door"'],
    extras: ["the loading bar is going backwards", "the pause menu keeps blinking at me", "the boss fight is asking for a blanket"]
  },
  school: {
    subjects: ["my homework", "the classroom", "the assignment", "that pencil", "the textbook", "the school bell"],
    problems: ["forgot what page it is on", "keeps moving to a different class", "is due last Thursday apparently", "is asking me to spell the floor", "has too many numbers on it"],
    actions: ["is sitting in the wrong desk", "keeps handing me blank paper", "is writing on the ceiling", "has learned how to ring", "is hiding behind the timetable"],
    activities: ["find the right classroom", "finish the homework", "put the pencil back", "remember what subject it is", "ask the teacher about the other page"],
    quotes: ['"the test is made of soup"', '"please return the calculator"', '"class has been moved to the moon"', '"the answer is probably Tuesday"'],
    extras: ["i think the worksheet is looking at me", "the hallway is longer than it was before", "my backpack knows the bell schedule"]
  },
  animals: {
    subjects: ["the cat", "the dog", "the tiny creature", "the bird outside", "that raccoon", "the fish"],
    problems: ["knows something i dont", "is making the floor noises", "keeps asking for the password", "is supposed to be asleep", "has been appointed manager"],
    actions: ["is standing in the doorway", "keeps looking at the clock", "is carrying a very small briefcase", "has taken my place on the couch", "is whispering at the window"],
    activities: ["ask the dog what happened", "find out where the cat went", "move the fish back", "tell the bird goodnight", "explain the situation to the hamster"],
    quotes: ['"the moon is full of snacks"', '"i have seen the carpet"', '"your shoes are blinking"', '"we need to discuss the mailbox"'],
    extras: ["the cat is in charge of the weather", "the dog keeps saying seven", "something with paws has my receipt"]
  },
  food: {
    subjects: ["the sandwich", "my dinner", "the cereal", "that banana", "the pizza", "the soup"],
    problems: ["is not supposed to be warm", "keeps looking at the spoon", "was in the other room", "is somehow in charge now", "is waiting for the plate to answer"],
    actions: ["is sitting in the cupboard", "keeps making microwave sounds", "has put its shoes on", "is hiding behind the milk", "is asking for a blanket"],
    activities: ["put the cereal back", "find the missing slice", "ask the fridge about dinner", "move the spoon carefully", "check if the toast is still there"],
    quotes: ['"the fork knows too much"', '"please do not fold the cheese"', '"breakfast is at midnight"', '"the plate has left a note"'],
    extras: ["i think the leftovers are multiplying", "the toast is on the wrong side", "the fridge keeps saying almost"]
  },
  technology: {
    subjects: ["the computer", "my phone", "the wifi", "the keyboard", "the printer", "the headphones"],
    problems: ["is thinking too loudly", "keeps opening the wrong thing", "has the wrong number of buttons", "is trying to tell me something", "forgot how to connect to Tuesday"],
    actions: ["is updating the wrong room", "keeps making a tiny beep", "is typing without me", "has disconnected from the wall", "is looking for another charger"],
    activities: ["find the wifi", "plug the computer back in", "ask the phone what it wants", "close the extra window", "turn the keyboard off gently"],
    quotes: ['"connection is in the soup"', '"your device has become a chair"', '"please insert one Tuesday"', '"the password is under the pillow"'],
    extras: ["the cursor is walking away", "the battery is thinking about it", "my headphones are connected to the hallway"]
  },
  friends: {
    subjects: ["my friend", "the group chat", "someone", "that one person", "the person online", "the message"],
    problems: ["said the weirdest thing", "is probably still awake", "knows where it went", "sent me a message about soup", "forgot which conversation this is"],
    actions: ["is typing in slow motion", "keeps sending the same potato", "is standing next to the wrong chat", "has gone invisible", "is waiting for me to say the word"],
    activities: ["reply to the group chat", "find out who sent that", "tell everyone goodnight", "ask my friend about the window", "send the message later"],
    quotes: ['"do you still have my Tuesday"', '"the floor called me"', '"i put the moon in the cupboard"', '"what was the password to outside"'],
    extras: ["someone reacted to a message from tomorrow", "the group chat has become a sandwich", "i think i replied to the wrong person"]
  },
  family: {
    subjects: ["my family", "my brother", "my sister", "someone downstairs", "the living room", "the house"],
    problems: ["is asking where the other remote went", "keeps changing the dinner time", "has misplaced the quiet", "is waiting for the kettle to answer", "is discussing the hallway again"],
    actions: ["is watching the wrong television", "keeps opening the cupboard", "is standing by the stairs", "has taken the blanket", "is making suspicious toast"],
    activities: ["find the other remote", "ask everyone about the noise", "put the blanket back", "check if anyone moved the lamp", "tell the house goodnight"],
    quotes: ['"who moved the Tuesday"', '"the remote is not a vegetable"', '"please close the upstairs"', '"the hallway needs a snack"'],
    extras: ["someone left a light on in the wrong room", "the couch has become family property", "i heard the stairs say hello"]
  },
  music: {
    subjects: ["the song", "my headphones", "the guitar", "the playlist", "the speaker", "that one drum"],
    problems: ["keeps playing the last second", "is singing in the wrong key", "forgot the next part", "is louder on the left Tuesday", "has a different chorus now"],
    actions: ["is humming through the wall", "keeps skipping to silence", "is hiding behind the volume", "is playing the microwave", "has changed into a triangle"],
    activities: ["find the next song", "turn the music down", "put the headphones away", "remember the guitar part", "ask the speaker to stop blinking"],
    quotes: ['"the chorus is in the basement"', '"the bass has gone to bed"', '"please tune the window"', '"the song is wearing socks"'],
    extras: ["the song is still playing in my elbow", "the speaker keeps saying encore", "i think the drums are in the garden"]
  },
  sports: {
    subjects: ["the football", "the team", "the scoreboard", "my shoes", "the referee", "the ball"],
    problems: ["keeps rolling toward the wrong goal", "forgot what side we are on", "is waiting for the grass to move", "has counted the same point twice", "is asking for a water break"],
    actions: ["is sitting on the bench", "keeps running in a circle", "is holding the whistle backwards", "has kicked the calendar", "is hiding under the scoreboard"],
    activities: ["find the other goal", "put the ball away", "ask the team what happened", "get the shoes from the field", "check the score again"],
    quotes: ['"the goal is made of toast"', '"we are playing on Thursday"', '"the ball has called a meeting"', '"the referee is a traffic cone"'],
    extras: ["the scoreboard says banana", "someone moved the field three feet", "i think the whistle is asleep"]
  },
  weather: {
    subjects: ["the rain", "the clouds", "the weather app", "the wind", "the sun", "the thunder"],
    problems: ["is falling upward again", "keeps changing the forecast to soup", "is waiting for the roof to move", "has forgotten what season it is", "is making the sky look sideways"],
    actions: ["is under the table", "keeps knocking on the window", "is wearing a tiny hat", "has moved into the garden", "is asking for an umbrella"],
    activities: ["check if it is raining", "move the clouds back", "ask the wind to be quiet", "find the sunny part", "close the window carefully"],
    quotes: ['"the forecast is thirteen spoons"', '"it will be cloudy indoors"', '"the wind borrowed my shoes"', '"chance of meatballs is high"'],
    extras: ["the clouds are parked outside", "the rain sounds like someone typing", "i think the moon needs a coat"]
  },
  travel: {
    subjects: ["the car", "the bus", "the train", "the road", "the suitcase", "the map"],
    problems: ["is going to the wrong station", "keeps asking where we parked", "has moved the destination to yesterday", "forgot how to turn left", "is waiting for the luggage to wake up"],
    actions: ["is parked in the kitchen", "keeps taking the scenic hallway", "is driving in a very small circle", "has put the map upside down", "is asking the road for directions"],
    activities: ["find the right exit", "pack the suitcase", "check where the car went", "look at the map again", "get on the correct train"],
    quotes: ['"we have arrived at the cupboard"', '"the next stop is soup"', '"please fasten your shoelaces"', '"the map says keep swimming"'],
    extras: ["the road is longer on this side", "i think we missed the driveway", "the suitcase is making departure noises"]
  },
  chores: {
    subjects: ["the laundry", "the vacuum", "the dishes", "the broom", "the washing machine", "the trash bag"],
    problems: ["is not folded in the correct direction", "keeps moving to another basket", "is waiting for the floor to dry", "has made more socks somehow", "is asking me to do it tomorrow"],
    actions: ["is hiding behind the mop", "keeps cleaning the same corner", "is rolling toward the stairs", "has put the towels in order", "is making a very loud spin"],
    activities: ["put the laundry away", "find the missing sock", "finish cleaning the kitchen", "move the broom back", "ask the washing machine to wait"],
    quotes: ['"the socks have escaped"', '"the mop is on break"', '"please sort the teaspoons"', '"the dust has a schedule"'],
    extras: ["the laundry basket is full of yesterday", "the floor is not finished loading", "i think the broom moved by itself"]
  },
  shopping: {
    subjects: ["the shopping cart", "the receipt", "the grocery list", "the checkout", "the shopping bag", "the cereal aisle"],
    problems: ["has one extra banana on it", "keeps putting the milk first", "forgot what we came here for", "is asking me to scan a sock", "has moved the checkout to the parking lot"],
    actions: ["is waiting beside the onions", "keeps rolling away slowly", "has the wrong price tag", "is looking for the other aisle", "is asking for exact change"],
    activities: ["find the shopping list", "get the milk", "put the cart back", "check the receipt", "remember what we needed"],
    quotes: ['"please take your receipt to bed"', '"the bananas are in aisle Tuesday"', '"unexpected item in the pillow area"', '"your total is one moon"'],
    extras: ["i forgot what the shopping was for", "the cart has a very small wheel problem", "the receipt is longer than the hallway"]
  },
  dreams: {
    subjects: ["the dream", "that hallway", "the moon", "the clouds", "the staircase", "the door"],
    problems: ["was in the kitchen again", "keeps changing the rules", "said it was almost Tuesday", "is waiting for the elevator", "forgot how the sky works"],
    actions: ["is floating near the ceiling", "keeps opening into the same room", "has turned into a quiet fish", "is standing where the window was", "is counting backwards"],
    activities: ["find the end of the hallway", "ask the moon what time it is", "open the other door", "remember why we came here", "put the clouds back"],
    quotes: ['"you are late for the carpet"', '"the elevator only goes sideways"', '"please return the stars"', '"your pillow knows the ending"'],
    extras: ["i woke up inside the wrong dream", "the walls are a different color now", "someone left a staircase in the sky"]
  },
  random: {
    subjects: ["the situation", "everything", "the thing", "this whole situation", "the other one", "the important bit"],
    problems: ["is not adding up", "was different a minute ago", "has too many corners", "is probably made of toast", "forgot which way is forward"],
    actions: ["is standing in the wrong place", "keeps asking for a receipt", "has become slightly horizontal", "is making a quiet noise", "is waiting for the carpet"],
    activities: ["find the other thing", "move the important bit", "ask what day it is", "put everything back", "check if that is normal"],
    quotes: ['"the answer is under the window"', '"we need seven more Tuesdays"', '"the ceiling has the instructions"', '"please do not feed the carpet"'],
    extras: ["the other thing is still doing it", "i put it where the other one was", "there are too many directions"]
  }
};

const moodText = {
  panicked: ["WAIT WAIT", "OH NO", "HELP", "quick question", "THIS IS IMPORTANT"],
  worried: ["im a little concerned", "wait", "i think something is wrong", "not to worry but", "is it supposed to do that"],
  neutral: ["so", "anyway", "just saying", "okay", "small update"],
  happy: ["YAY", "this is great", "hehe", "good news", "im so happy"],
  sad: ["oh", "i miss", "i dont know why but", "its okay i guess", "not to be sad but"],
  scared: ["why is that moving", "im not going in there", "HELLO??", "something is wrong", "i heard it again"],
  angry: ["ARE YOU SERIOUS", "bro", "im actually annoyed", "WHY", "im not doing this again"]
};

const objectDetails = {
  cat: ["the cat", "my cat", "that cat"], dog: ["the dog", "my dog", "that dog"],
  computer: ["the computer", "my computer"], phone: ["my phone", "the phone"],
  banana: ["the banana", "a banana"], chair: ["the chair", "my chair"],
  spoon: ["the spoon", "that spoon"], submarine: ["the submarine", "a submarine"],
  fridge: ["the refrigerator", "the fridge"], keyboard: ["the keyboard", "my keyboard"],
  door: ["the door", "that door"], sock: ["my sock", "the sock"],
  toaster: ["the toaster", "that toaster"], fish: ["the fish", "a fish"],
  pillow: ["the pillow", "my pillow"], lamp: ["the lamp", "that lamp"],
  remote: ["the remote", "the TV remote"], backpack: ["my backpack", "the backpack"],
  bicycle: ["the bicycle", "my bike"], pizza: ["the pizza", "that pizza"],
  clock: ["the clock", "my clock"], umbrella: ["the umbrella", "that umbrella"],
  book: ["the book", "my book"], trophy: ["the trophy", "that trophy"]
};

const locationText = {
  bedroom: ["in my bedroom", "by the bed", "under the blanket", "next to the nightstand"],
  kitchen: ["in the kitchen", "by the fridge", "under the table", "near the sink"],
  basement: ["in the basement", "downstairs", "under the house", "by the boxes"],
  school: ["at school", "in the classroom", "by the lockers", "near the gym"],
  outside: ["outside", "in the yard", "by the road", "under the porch"],
  underwater: ["underwater", "at the bottom of the pool", "under the ocean", "inside the aquarium"],
  bathroom: ["in the bathroom", "next to the bathtub", "by the sink", "behind the shower curtain"],
  garage: ["in the garage", "by the car", "behind the toolbox", "next to the bikes"],
  mall: ["at the mall", "by the food court", "near the escalator", "outside the wrong shop"],
  forest: ["in the forest", "by the trees", "near the path", "behind a very tall bush"],
  beach: ["at the beach", "by the water", "under the umbrella", "near the sand"],
  rooftop: ["on the rooftop", "above the street", "by the air vent", "next to the stairs"],
  spaceship: ["inside the spaceship", "near the airlock", "by the control panel", "somewhere in orbit"],
  none: ["nowhere", "in the wrong place", "somewhere else", "outside the map"]
};

const fallbackObjects = ["my blanket", "the phone", "the wall", "the pillow", "the window", "my other sock"];
const autocorrectPairs = [
  ["goodnight", "good knight"], ["where", "wear"], ["their", "there"], ["tomorrow", "to marrow"],
  ["something", "some thing"], ["alright", "a light"], ["probably", "probly"], ["because", "becuz"],
  ["the", "teh"], ["you", "yuo"], ["your", "you're"], ["right", "write"], ["here", "hear"],
  ["one", "won"], ["with", "witch"], ["to", "too"], ["night", "knight"]
];
const strayLetters = ["x", "y", "q", "z", "k", "Y", "X", "h", "m"];
const nonsenseFragments = [
  "when you order the dog", "is that the word", "i think it moved", "the other one is tomorrow",
  "why is the floor on", "and then the Tuesday happened", "wait thats not my sentence",
  "the word is under the table", "i forgot the rest of the middle"
];
const whatFragments = [
  "and it is up the when you wall", "is not Y is the when word is ur alpha word",
  "when wilyuo order the dog", "the other one knows the ceiling",
  "theres a cat party in the bas ment", "and then the spoon was the blue",
  "wait the wall is not the when", "it was in the up when i did the"
];

function getTopicData() {
  if (state.topic !== "random") return topics[state.topic];
  const keys = Object.keys(topics).filter((key) => key !== "random");
  return topics[pick(keys)];
}

function getSelectedObjects() {
  return state.objects.map((id) => pick(objectDetails[id]));
}

function buildMessage() {
  const topic = getTopicData();
  const subject = pick(topic.subjects);
  const problem = pick(topic.problems);
  const action = pick(topic.actions);
  const activity = pick(topic.activities);
  const quote = pick(topic.quotes);
  const mood = pick(moodText[state.mood]);
  const objects = getSelectedObjects();
  const itemA = objects[0] || pick(fallbackObjects);
  const itemB = objects.length > 1 ? objects[1] : pick(fallbackObjects.filter((item) => item !== itemA));
  const place = state.location ? pick(locationText[state.location]) : "";
  const placeBit = place ? " " + place : "";
  const connectors = ["but", "and then", "except", "because", "when", "so"];
  const patterns = [
    () => mood + " " + subject + " " + problem + placeBit,
    () => "i was just trying to " + activity + " but " + subject + " " + problem + placeBit,
    () => "why is " + itemA + " " + pick(["next to", "inside", "asking", "carrying", "following"]) + " " + subject + " when it " + action + placeBit,
    () => subject + " said " + quote + " and now " + itemA + " " + action + placeBit,
    () => "did you see " + itemA + " " + action + " because " + subject + " " + problem + placeBit,
    () => "i left " + itemA + " " + place + " and now " + subject + " " + problem,
    () => mood + " can you tell " + subject + " that " + itemA + " needs to " + pick(["go home", "stop doing that", "be quiet", "move a little", "go back where it was"]) + placeBit,
    () => "the plan was to " + activity + " but " + itemA + " " + action + " " + pick(connectors) + " " + subject + " " + problem,
    () => "i think " + subject + " " + problem + " and " + itemA + " is supposed to be helping " + place,
    () => "please dont move " + itemA + " because " + subject + " " + action + placeBit,
    () => "someone said " + quote + " and i have been trying to " + activity + " ever since",
    () => "wait " + subject + " " + problem + " but " + itemB + " " + action + placeBit
  ];

  let message = pick(patterns)();
  if (state.objects.length > 2 && chance(0.48)) {
    const extra = objects[2];
    message += " and " + extra + " is also there";
  }
  if (chance(0.34)) message += " " + pick(topic.extras);
  if (chance(0.44) && !moodText[state.mood].some((lead) => message.toLowerCase().startsWith(lead.toLowerCase()))) {
    message = pick(moodText[state.mood]) + " " + message;
  }
  return message.replace(/\s+/g, " ").trim();
}

function typoWord(word, intensity) {
  if (word.length < 3 || !/[a-z]/i.test(word)) return word;
  const start = word[0] === '"' || word[0] === "'" ? 1 : 0;
  const end = /["'!?.,]$/.test(word) ? word.length - 1 : word.length;
  let core = word.slice(start, end);
  if (core.length < 3) return word;
  const lower = core.toLowerCase();
  const known = {
    the: ["teh", "th", "thee"], you: ["yu", "u", "yuo"], your: ["ur", "yor", "youre"],
    what: ["wat", "wht", "whut"], because: ["becuz", "bcause", "becase"],
    going: ["goign", "goin", "giong"], where: ["were", "wher", "wherre"],
    there: ["ther", "thre", "their"], with: ["wth", "whit", "wih"],
    about: ["abotu", "bout", "abot"], friend: ["freind", "frend"], please: ["plese", "pls"]
  };
  if (known[lower] && chance(0.42)) {
    core = pick(known[lower]);
  } else {
    const mode = randomInt(0, intensity > 1 ? 4 : 3);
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
      if (keys[letter]) core = core.slice(0, index) + (core[index] === letter ? keys[letter] : keys[letter].toUpperCase()) + core.slice(index + 1);
    }
  }
  return word.slice(0, start) + core + word.slice(end);
}

function mutateWords(text, probability, intensity) {
  return text.split(" ").map((word) => {
    if (!/[a-z]{3,}/i.test(word) || !chance(probability)) return word;
    return typoWord(word, intensity);
  }).join(" ");
}

function addLetterIntrusions(text, count) {
  const words = text.split(" ");
  for (let i = 0; i < count; i++) {
    const candidates = words.map((word, index) => ({ word, index })).filter(({ word }) => /^[a-z]{4,}$/i.test(word));
    if (candidates.length && chance(0.78)) {
      const candidate = pick(candidates);
      const index = randomInt(1, candidate.word.length - 1);
      const letter = pick(strayLetters);
      words[candidate.index] = candidate.word.slice(0, index) + letter + candidate.word.slice(index);
    } else {
      words.splice(randomInt(0, words.length), 0, pick(strayLetters));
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
    const candidates = words.map((word, index) => ({ word, index })).filter(({ word }) => /^[a-z]{5,}$/i.test(word));
    if (!candidates.length) break;
    const candidate = pick(candidates);
    const splitAt = randomInt(2, candidate.word.length - 2);
    words[candidate.index] = candidate.word.slice(0, splitAt) + " " + candidate.word.slice(splitAt);
  }
  return words.join(" ");
}

function duplicateWord(text) {
  const words = text.split(" ");
  const candidates = words.map((word, index) => ({ word, index })).filter(({ word }) => /^[a-z]{3,}$/i.test(word));
  if (!candidates.length) return text;
  const candidate = pick(candidates);
  words.splice(candidate.index, 0, candidate.word);
  return words.join(" ");
}

function dropWord(text) {
  const words = text.split(" ");
  const candidates = words.map((word, index) => ({ word, index })).filter(({ word, index }) => index > 1 && index < words.length - 1 && /^(the|a|to|is|and|but|that|my|it|when|with|for)$/i.test(word));
  if (!candidates.length) return text;
  const candidate = pick(candidates);
  words.splice(candidate.index, 1);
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

function autocorrectSlip(text) {
  const available = autocorrectPairs.filter(([from]) => new RegExp("\\\\b" + from + "\\\\b", "i").test(text));
  if (!available.length) return text;
  const pair = pick(available);
  return text.replace(new RegExp("\\\\b" + pair[0] + "\\\\b", "i"), pair[1]);
}

function sleepify(text, level) {
  const profiles = {
    mild: { typos: 0.13, intrusions: 0, merges: 0, splits: 0, drops: 0, extra: 0.14 },
    nonsense: { typos: 0.34, intrusions: 1, merges: 1, splits: 1, drops: 1, extra: 0.5 },
    what: { typos: 0.55, intrusions: randomInt(2, 4), merges: randomInt(1, 3), splits: randomInt(1, 2), drops: randomInt(1, 3), extra: 0.8 }
  };
  const profile = profiles[level];
  const intensity = level === "mild" ? 0 : level === "nonsense" ? 1 : 2;

  text = mutateWords(text, profile.typos, intensity);
  if (level !== "mild" && chance(0.38)) text = autocorrectSlip(text);
  if (level === "nonsense" && chance(0.42)) text += " " + pick(nonsenseFragments);
  if (level === "what" && chance(profile.extra)) text += " " + pick(whatFragments);

  for (let i = 0; i < profile.intrusions; i++) text = addLetterIntrusions(text, 1);
  for (let i = 0; i < profile.merges; i++) text = mergeWords(text, 1);
  for (let i = 0; i < profile.splits; i++) text = splitWord(text, 1);
  for (let i = 0; i < profile.drops; i++) {
    if (chance(level === "what" ? 0.75 : 0.52)) text = dropWord(text);
  }

  if (level === "nonsense" && chance(0.38)) text = duplicateWord(text);
  if (level === "what" && chance(0.72)) text = scrambleChunk(text);
  if (level === "what" && chance(0.34)) text = duplicateWord(text);

  if (level === "mild") {
    text = text.toLowerCase();
    if (chance(0.3)) text = text.replace(/\b(and|but|because)\b/i, "");
  } else if (level === "nonsense") {
    text = text.toLowerCase();
    if (chance(0.38)) text = text.replace(/\b(is|the|to|and|when)\b/i, "");
    if (chance(0.25)) text += " " + pick(["wait", "and the", "for some reason", "i think"]);
  } else {
    if (chance(0.64)) text = text.toLowerCase();
    if (chance(0.22)) {
      const words = text.split(" ");
      const candidates = words.map((word, index) => ({ word, index })).filter(({ word }) => /^[a-z]{3,}$/i.test(word));
      if (candidates.length) {
        const chosen = pick(candidates);
        words[chosen.index] = chosen.word.toUpperCase();
        text = words.join(" ");
      }
    }
    if (chance(0.35)) text = text.replace(/ /g, () => chance(0.38) ? "" : " ");
  }

  text = text.replace(/\s+/g, " ").trim();
  if (chance(level === "what" ? 0.38 : 0.18)) text += pick([".", "..", "??", ""]);
  else text = text.replace(/[.!?]+$/, "");
  if ((state.mood === "panicked" || state.mood === "scared") && chance(0.4)) text += pick(["!!", "??", "!!!"]);
  return text.trim();
}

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
    ? state.objects.length + " object" + (state.objects.length === 1 ? "" : "s") + " selected · " +
      (state.location && state.location !== "none" ? "location added" : "no location") + " · ready to descend"
    : "Choose a drowsiness level, topic, and mood to begin.";
}

function generate() {
  if (!state.level || !state.topic || !state.mood) return;
  const result = sleepify(buildMessage(), state.level);
  $("#message").textContent = result;
  $("#message").classList.remove("placeholder");
  $("#sleepStatus").textContent = state.level === "what"
    ? "BRAIN CONNECTION LOST"
    : state.level === "nonsense" ? "SIGNAL GETTING WEIRD" : "BARELY AWAKE";
  $("#copyButton").disabled = false;
  $("#hint").textContent = "Message generated. The keyboard may have its own plans.";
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
