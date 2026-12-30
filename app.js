import { classify, wordsFrom } from "./classifier.js";

const queues = {
  bug: {
    name: "Bug report",
    next: "Send to engineering. Ask for reproduction steps, the device or browser, and what the customer expected to happen.",
    example: "Exporting a CSV from the dashboard fails every time. I get a server error as soon as I click Download."
  },
  feature: {
    name: "Feature request",
    next: "Log in the product backlog. Capture the problem the customer wants to solve and when it comes up.",
    example: "Please add a dark mode. It would be useful when I work in the app at night."
  },
  question: {
    name: "How-to question",
    next: "Send to support. Reply with the steps or the relevant help article.",
    example: "How do I invite a teammate to my workspace and give them editor access?"
  },
  feedback: {
    name: "General feedback",
    next: "Share with the product team. Record what worked well or where the experience was frustrating.",
    example: "The new dashboard is much easier to scan. I really like the cleaner layout and the updated charts."
  }
};
const review = {
  name: "Needs review",
  next: "Read the original message or ask for more context before choosing a queue."
};

const form = document.querySelector("#triage");
const message = document.querySelector("#message");
const clear = document.querySelector("#clear");
const count = document.querySelector("#count");
const submit = document.querySelector("#classify");
const inputError = document.querySelector("#input-error");
const modelError = document.querySelector("#model-error");
const retry = document.querySelector("#retry");
const empty = document.querySelector("#empty");
const answer = document.querySelector("#answer");
const recommendation = document.querySelector("#recommendation");
const destination = document.querySelector("#destination");
const nextStep = document.querySelector("#next-step");
const scores = document.querySelector("#scores");
const copy = document.querySelector("#copy");
const announcement = document.querySelector("#announcement");

let model;
let currentResult;

async function loadModel() {
  modelError.hidden = true;
  try {
    const response = await fetch(new URL("./model.json", import.meta.url));
    if (!response.ok) throw new Error("Model unavailable");
    const data = await response.json();
    if (data.weights?.length !== Object.keys(queues).length || !data.vocabulary) {
      throw new Error("Invalid model");
    }
    data.vocabulary = Object.assign(Object.create(null), data.vocabulary);
    model = data;
    submit.disabled = false;
  } catch {
    modelError.hidden = false;
  }
}

function resetResult() {
  currentResult = undefined;
  empty.hidden = false;
  answer.hidden = true;
  copy.hidden = true;
  copy.textContent = "Copy note";
  announcement.textContent = "";
}

function updateInput() {
  clear.disabled = !message.value;
  count.textContent = `${message.value.length.toLocaleString("en-US")} / 1,500`;
  message.removeAttribute("aria-invalid");
  inputError.hidden = true;
  resetResult();
}

function displayScores(ranked) {
  const items = ranked.map(({ id, score }) => {
    const percentage = score * 100;
    const whole = Math.floor(percentage);
    return { id, whole, remainder: percentage - whole };
  });
  const remaining = 100 - items.reduce((sum, item) => sum + item.whole, 0);
  const byRemainder = [...items].sort((a, b) => b.remainder - a.remainder);
  for (const item of byRemainder.slice(0, remaining)) item.whole++;
  return items;
}

function scoreRow({ id, whole }) {
  const row = document.createElement("li");
  row.className = "score";
  const name = document.createElement("span");
  name.textContent = queues[id].name;
  const track = document.createElement("span");
  track.className = "track";
  track.setAttribute("aria-hidden", "true");
  const fill = document.createElement("span");
  fill.className = "fill";
  fill.style.width = `${whole}%`;
  track.append(fill);
  const value = document.createElement("span");
  value.className = "score-value";
  value.textContent = `${whole}%`;
  row.append(name, track, value);
  return row;
}

function showResult(result) {
  const route = result.queue ? queues[result.queue] : review;
  currentResult = route;
  recommendation.classList.toggle("review", !result.queue);
  destination.textContent = route.name;
  nextStep.textContent = route.next;
  scores.replaceChildren(...displayScores(result.ranked).map(scoreRow));
  empty.hidden = true;
  answer.hidden = false;
  copy.hidden = !navigator.clipboard;
  copy.textContent = "Copy note";
  announcement.textContent = `${route.name}. ${route.next}`;
  if (recommendation.getBoundingClientRect().bottom > window.innerHeight) {
    answer.closest(".result").scrollIntoView({ block: "nearest" });
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!model) return;
  if (wordsFrom(message.value).filter(word => word.length > 1).length < 2) {
    message.setAttribute("aria-invalid", "true");
    inputError.textContent = "Enter at least two English words.";
    inputError.hidden = false;
    message.focus();
    return;
  }
  showResult(classify(message.value, model));
});

message.addEventListener("input", updateInput);
clear.addEventListener("click", () => {
  message.value = "";
  updateInput();
  message.focus();
});
for (const chip of form.querySelectorAll("[data-example]")) {
  chip.addEventListener("click", () => {
    message.value = queues[chip.dataset.example].example;
    updateInput();
    message.focus();
  });
}

copy.addEventListener("click", async () => {
  const route = currentResult;
  if (!route) return;
  try {
    await navigator.clipboard.writeText(`${route.name}\n${route.next}`);
    if (currentResult === route) {
      copy.textContent = "Copied";
      announcement.textContent = "Routing note copied.";
    }
  } catch {
    if (currentResult === route) {
      copy.textContent = "Retry copy";
      announcement.textContent = "Couldn’t copy the routing note.";
    }
  }
});

retry.addEventListener("click", loadModel);
updateInput();
loadModel();
