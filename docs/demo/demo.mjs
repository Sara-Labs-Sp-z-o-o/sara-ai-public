import { maximumDifficulty, minimumDifficulty, nextTask, startEstimate, trialCount, updateEstimate } from "./adaptive.mjs";
import { measureText, samples } from "./text-signals.mjs";
import { getDemoCopy } from "./demo-copy.mjs";

const locale = document.documentElement.lang;
const copy = getDemoCopy(locale);
const decimal = new Intl.NumberFormat(locale, {minimumFractionDigits: 2, maximumFractionDigits: 2});
const average = new Intl.NumberFormat(locale, {minimumFractionDigits: 1, maximumFractionDigits: 1});

const byId = (id) => document.getElementById(id);
const adaptive = byId("adaptive-demo");
const form = byId("adaptive-form");
const legend = byId("item-prompt");
const choices = byId("item-choices");
const feedback = byId("demo-feedback");
const chart = byId("demo-chart");
const log = byId("demo-log");
const reset = byId("demo-reset");
const fieldset = byId("answer-fieldset");
const check = byId("check-answer");
const advance = byId("next-question");
const progress = byId("demo-completed");
const complete = byId("demo-complete");

let current;
let estimate;
let history;
let seen;

function svgElement(name, attributes, value) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [attribute, setting] of Object.entries(attributes)) element.setAttribute(attribute, setting);
  if (value !== undefined) element.textContent = value;
  return element;
}

function renderChart() {
  const firstX = 46;
  const firstY = 16;
  const plotWidth = 294;
  const plotHeight = 137;
  const x = (question) => firstX + (question - 1) * plotWidth / (trialCount - 1);
  const y = (difficulty) => firstY + (maximumDifficulty - difficulty) * plotHeight / (maximumDifficulty - minimumDifficulty);
  const append = (name, attributes, value) => chart.append(svgElement(name, attributes, value));

  chart.replaceChildren();
  byId("plot-empty").hidden = history.length > 0;
  for (let difficulty = minimumDifficulty; difficulty <= maximumDifficulty; difficulty += 1) {
    append("line", { class: "demo-gridline", x1: firstX, x2: x(trialCount), y1: y(difficulty), y2: y(difficulty) });
    append("text", { x: 23, y: y(difficulty) + 4, "text-anchor": "middle" }, difficulty);
  }
  for (let question = 1; question <= trialCount; question += 1) {
    append("text", { x: x(question), y: 175, "text-anchor": "middle" }, question);
  }
  append("text", { x: 193, y: 194, "text-anchor": "middle" }, copy.chartAxis);

  for (const [field, className] of [["difficulty", "demo-series-item"], ["estimate", "demo-series-estimate"]]) {
    const points = history.map((trial, index) => [x(index + 1), y(trial[field])]);
    if (points.length > 1) append("polyline", { points: points.map((point) => point.join(",")).join(" "), class: className });
    for (const [cx, cy] of points) append("circle", { cx, cy, r: 4, class: className });
  }
}

function appendTableRow(body, label, values) {
  const row = body.insertRow();
  const heading = document.createElement("th");
  heading.scope = "row";
  heading.textContent = label;
  row.append(heading);
  for (const value of values) row.insertCell().textContent = value;
}

function renderQuestion() {
  byId("demo-progress").textContent = copy.question(history.length + 1, trialCount);
  byId("question-difficulty").textContent = copy.difficulty(current.difficulty, maximumDifficulty);
  fieldset.disabled = false;
  feedback.hidden = true;
  feedback.replaceChildren();
  advance.hidden = true;
  check.hidden = false;
  check.disabled = true;

  legend.textContent = current.prompt;
  choices.replaceChildren();
  current.choices.forEach((value, index) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "answer";
    input.value = index;
    label.append(input, document.createTextNode(value));
    choices.append(label);
  });
}

function startRun() {
  estimate = startEstimate;
  history = [];
  seen = new Set();
  current = nextTask(estimate, seen);
  progress.max = trialCount;
  progress.value = 0;
  form.hidden = false;
  complete.hidden = true;
  byId("demo-estimate").textContent = decimal.format(estimate);
  byId("demo-change").textContent = copy.startingEstimate;
  log.replaceChildren();
  const placeholder = log.insertRow().insertCell();
  placeholder.colSpan = 4;
  placeholder.textContent = copy.emptyLog;
  renderQuestion();
  renderChart();
}

function markAnswer(index, state, message) {
  const option = choices.children[index];
  const note = document.createElement("span");
  note.dataset.result = "";
  note.lang = locale;
  note.textContent = message;
  option.dataset.answer = state;
  option.append(note);
}

form.addEventListener("change", () => { check.disabled = false; });

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const selected = new FormData(form).get("answer");
  if (selected === null || fieldset.disabled) return;

  const answered = current;
  const correct = Number(selected) === answered.answer;
  const previous = estimate;
  estimate = updateEstimate(estimate, correct, history.length + 1);
  history.push({ difficulty: answered.difficulty, estimate });
  seen.add(answered.id);
  current = history.length < trialCount ? nextTask(estimate, seen) : null;

  if (history.length === 1) log.replaceChildren();
  appendTableRow(log, history.length, [answered.difficulty, decimal.format(estimate), correct ? copy.correct : copy.miss]);
  progress.value = history.length;
  byId("demo-estimate").textContent = decimal.format(estimate);
  const delta = Number(estimate.toFixed(2)) - Number(previous.toFixed(2));
  byId("demo-change").textContent = delta === 0 ? copy.noChange : copy.change(`${delta > 0 ? "+" : "−"}${decimal.format(Math.abs(delta))}`);

  markAnswer(answered.answer, "correct", copy.correctAnswer);
  if (!correct) markAnswer(Number(selected), "miss", copy.yourAnswer);
  fieldset.disabled = true;
  const next = current
    ? copy.closest(current.difficulty)
    : copy.answeredAll(trialCount);
  feedback.hidden = false;
  feedback.textContent = copy.feedback(correct, decimal.format(estimate), next);
  renderChart();

  check.hidden = true;
  advance.hidden = false;
  advance.textContent = current ? copy.next : copy.finish;
  advance.focus();
});

advance.addEventListener("click", () => {
  if (current) {
    renderQuestion();
    legend.focus();
    return;
  }
  form.hidden = true;
  complete.hidden = false;
  byId("demo-progress").textContent = copy.completed(trialCount);
  byId("question-difficulty").textContent = "";
  byId("complete-summary").textContent = copy.final(decimal.format(estimate), maximumDifficulty);
  byId("complete-title").focus();
});

reset.addEventListener("click", () => {
  startRun();
  legend.focus();
});

startRun();
adaptive.hidden = false;
byId("adaptive-fallback").hidden = true;

const sampleLabels = copy.sampleLabels ?? samples.map(({ label }) => label);
const firstSelect = byId("sample-a");
const secondSelect = byId("sample-b");
for (const select of [firstSelect, secondSelect]) {
  sampleLabels.forEach((label, index) => select.add(new Option(label, index)));
}
secondSelect.value = "1";

function renderSamples(announce = false) {
  const first = samples[Number(firstSelect.value)];
  const second = samples[Number(secondSelect.value)];
  const firstMetrics = measureText(first.text);
  const secondMetrics = measureText(second.text);
  byId("sample-quote-a").textContent = first.text;
  byId("sample-quote-b").textContent = second.text;
  const firstLabel = sampleLabels[Number(firstSelect.value)];
  const secondLabel = sampleLabels[Number(secondSelect.value)];
  byId("sample-name-a").textContent = firstLabel;
  byId("sample-name-b").textContent = secondLabel;

  const results = byId("sample-metrics");
  results.replaceChildren();
  const metrics = ["words", "wordsPerSentence", "uniqueWords", "longWords"];
  for (const [index, key] of metrics.entries()) {
    const values = [firstMetrics[key], secondMetrics[key]];
    appendTableRow(results, copy.metrics[index], key === "wordsPerSentence" ? values.map(value => average.format(value)) : values);
  }
  if (announce) byId("sample-status").textContent = copy.comparison(firstLabel, secondLabel);
}

firstSelect.addEventListener("change", () => renderSamples(true));
secondSelect.addEventListener("change", () => renderSamples(true));
renderSamples();
byId("text-demo").hidden = false;
byId("text-fallback").hidden = true;
