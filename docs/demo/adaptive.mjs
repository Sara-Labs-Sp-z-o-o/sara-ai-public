export const trialCount = 6;
export const startEstimate = 3;
export const minimumDifficulty = 1;
export const maximumDifficulty = 5;

const taskGroups = [
  [
    ["My sister ___ in a small bookshop.", ["work", "works", "working"], 1],
    ["There ___ two cups on the table.", ["are", "is", "be"], 0],
    ["I ___ the bus to town yesterday.", ["take", "taking", "took"], 2],
    ["We usually eat lunch ___ noon.", ["on", "at", "from"], 1],
  ],
  [
    ["Please turn ___ the light before you leave.", ["up", "to", "off"], 2],
    ["This route is ___ than the road through town.", ["shorter", "shortest", "shortly"], 0],
    ["Ava has lived here ___ 2020.", ["for", "since", "during"], 1],
    ["If the museum is open, we ___ inside.", ["will go", "went", "would have gone"], 0],
  ],
  [
    ["The library was closed, ___ we returned the books the next day.", ["although", "so", "unless"], 1],
    ["I was cooking when the doorbell ___.", ["rings", "had rung", "rang"], 2],
    ["Maya asked me ___ I had missed the train.", ["why", "which", "who"], 0],
    ["I wish I ___ more time to read on weekdays.", ["have", "had", "will have"], 1],
  ],
  [
    ["I would have joined the walk if I ___ about it.", ["had known", "would know", "have known"], 0],
    ["The hall was empty except ___ the caretaker.", ["of", "with", "for"], 2],
    ["By the time the lights came on, the audience ___ to leave.", ["begins", "had begun", "has begun"], 1],
    ["The timetable was revised to ___ the extra stop.", ["account for", "come across", "look into"], 0],
  ],
  [
    ["Only after the rain stopped ___ that the path had flooded.", ["we did notice", "we noticed", "did we notice"], 2],
    ["Had the notice been clearer, fewer people ___ yesterday’s meeting.", ["would have missed", "had missed", "will miss"], 0],
    ["The committee recommended that the proposal ___ before the vote.", ["is revising", "be revised", "has revised"], 1],
    ["___ the room shared by two classes, the timetable might work better.", ["Should", "Had", "Were"], 2],
  ],
];

export const tasks = taskGroups.flatMap((group, index) => {
  const difficulty = index + 1;
  return group.map(([prompt, choices, answer], itemIndex) => ({
    id: `${difficulty}.${itemIndex + 1}`,
    difficulty,
    prompt,
    choices,
    answer,
  }));
});

export function nextTask(estimate, seen) {
  let nearest = null;
  let smallestDistance = Infinity;
  for (const task of tasks) {
    const distance = Math.abs(task.difficulty - estimate);
    if (!seen.has(task.id) && distance < smallestDistance) {
      nearest = task;
      smallestDistance = distance;
    }
  }
  return nearest;
}

export function updateEstimate(previous, correct, trialNumber) {
  const targetSuccessRate = 0.65;
  const gain = 2 / Math.sqrt(trialNumber);
  const updated = previous + gain * (Number(correct) - targetSuccessRate);
  return Math.min(maximumDifficulty, Math.max(minimumDifficulty, updated));
}
