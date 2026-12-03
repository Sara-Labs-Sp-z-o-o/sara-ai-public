import test from "node:test";
import assert from "node:assert/strict";
import {
  maximumDifficulty,
  minimumDifficulty,
  nextTask,
  startEstimate,
  tasks,
  trialCount,
  updateEstimate,
} from "../docs/demo/adaptive.mjs";
import { measureText, samples } from "../docs/demo/text-signals.mjs";

test("the first answer can lower or raise the next item's difficulty", () => {
  const opening = nextTask(startEstimate, new Set());
  const seen = new Set([opening.id]);
  assert.equal(opening.difficulty, 3);
  assert.equal(nextTask(updateEstimate(startEstimate, false, 1), seen).difficulty, 2);
  assert.equal(nextTask(updateEstimate(startEstimate, true, 1), seen).difficulty, 4);
});

test("later answers change the estimate by less and respect both limits", () => {
  assert.ok(updateEstimate(3, true, 6) < updateEstimate(3, true, 1));
  assert.ok(updateEstimate(3, false, 6) > updateEstimate(3, false, 1));
  assert.equal(updateEstimate(maximumDifficulty, true, 1), maximumDifficulty);
  assert.equal(updateEstimate(minimumDifficulty, false, 1), minimumDifficulty);
});

test("every possible answer path finishes without repeating items", () => {
  for (let path = 0; path < 2 ** trialCount; path += 1) {
    const seen = new Set();
    let estimate = startEstimate;
    for (let trial = 1; trial <= trialCount; trial += 1) {
      const current = nextTask(estimate, seen);
      assert.ok(current);
      assert.equal(seen.has(current.id), false);
      seen.add(current.id);
      estimate = updateEstimate(estimate, Boolean(path & (1 << (trial - 1))), trial);
      assert.ok(estimate >= minimumDifficulty && estimate <= maximumDifficulty);
    }
    assert.equal(seen.size, trialCount);
  }
  assert.equal(nextTask(startEstimate, new Set(tasks.map(({ id }) => id))), null);
});

test("each synthetic item has a unique ID and one listed answer", () => {
  assert.equal(new Set(tasks.map(({ id }) => id)).size, tasks.length);
  for (const task of tasks) {
    assert.equal(new Set(task.choices).size, task.choices.length);
    assert.ok(task.choices[task.answer]);
    assert.ok(task.prompt.includes("___"));
  }
});

test("text signals count words, sentence length and case-insensitive vocabulary", () => {
  assert.deepEqual(measureText("Hello birds. Hello sunshine!"), {
    words: 4,
    wordsPerSentence: 2,
    uniqueWords: 3,
    longWords: 1,
  });
  assert.equal(measureText("It’s a postcard.").words, 3);
  assert.equal(measureText(samples[1].text).wordsPerSentence, 19);
});

test("empty or punctuation-only text has finite zero values", () => {
  assert.deepEqual(measureText("!? "), { words: 0, wordsPerSentence: 0, uniqueWords: 0, longWords: 0 });
});
