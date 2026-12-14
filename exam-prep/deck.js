"use strict";

const stage = document.querySelector(".stage");
const slides = Array.from(stage.querySelectorAll(".slide"));
const nextButton = document.querySelector("[data-next]");
const previousButton = document.querySelector("[data-previous]");
const fullButton = document.querySelector("[data-fullscreen]");
const notesDialog = document.querySelector("#presenter");
const overviewDialog = document.querySelector("#overview");
const helpDialog = document.querySelector("#help");
const progress = document.querySelector(".progress");
const status = document.querySelector("[data-status]");
let index = 0;
let revealed = 0;

document.documentElement.classList.add("js");

function slideNumberFromHash() {
  const value = /^#([1-9]\d*)$/.exec(location.hash);
  return value ? Math.min(Number(value[1]), slides.length) - 1 : 0;
}

function fragments() {
  return Array.from(slides[index].querySelectorAll("[data-reveal]"));
}

function updatePresenter() {
  notesDialog.querySelector("[data-note-title]").textContent =
    slides[index].querySelector("h1, h2").textContent;
  notesDialog.querySelector("[data-note-text]").textContent =
    slides[index].querySelector("template").content.textContent.trim();
  notesDialog.querySelector("[data-note-count]").textContent = `${index + 1} / ${slides.length}`;
  notesDialog.querySelector("[data-presenter-prev]").disabled = index === 0;
  notesDialog.querySelector("[data-presenter-next]").disabled = index === slides.length - 1;
}

function update() {
  const items = fragments();
  items.forEach((fragment, position) => {
    const visible = position < revealed;
    fragment.classList.toggle("shown", visible);
    fragment.inert = !visible;
  });
  const label = `${index + 1} / ${slides.length}`;
  document.querySelector("[data-position]").textContent = label;
  const title = slides[index].querySelector("h1, h2").textContent;
  status.textContent = `Slide ${index + 1} of ${slides.length}. ${title}`;
  progress.setAttribute("aria-valuenow", index + 1);
  progress.firstElementChild.style.transform = `scaleX(${(index + 1) / slides.length})`;
  nextButton.disabled = index === slides.length - 1 && revealed >= items.length;
  previousButton.disabled = index === 0 && revealed === 0;
  updatePresenter();
}

function show(target, revealAll = false, writeUrl = true) {
  index = Math.max(0, Math.min(target, slides.length - 1));
  revealed = revealAll ? fragments().length : 0;
  slides.forEach((slide, position) => { slide.hidden = position !== index; });
  if (writeUrl && location.hash !== `#${index + 1}`) {
    history.replaceState(null, "", `#${index + 1}`);
  }
  update();
  if (!document.querySelector("dialog[open]")) window.scrollTo(0, 0);
}

function next() {
  if (revealed < fragments().length) {
    revealed++;
    update();
  } else if (index < slides.length - 1) {
    show(index + 1);
  }
}

function previous() {
  if (revealed > 0) {
    revealed--;
    update();
  } else if (index > 0) {
    show(index - 1, true);
  }
}

async function fullscreen() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (document.fullscreenEnabled) {
      await document.documentElement.requestFullscreen();
    } else {
      status.textContent = "Fullscreen is unavailable in this browser.";
    }
  } catch {
    status.textContent = "Fullscreen could not be opened.";
  }
}

function openOverview() {
  overviewDialog.querySelectorAll("[data-jump]").forEach((button, position) => {
    if (position === index) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
  overviewDialog.showModal();
  overviewDialog.querySelector("[aria-current]").focus();
}

const overviewList = overviewDialog.querySelector("ol");
slides.forEach((slide, position) => {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.jump = position;
  button.textContent = slide.querySelector("h1, h2").textContent;
  button.addEventListener("click", () => {
    overviewDialog.close();
    show(position, true);
    stage.focus();
  });
  item.append(button);
  overviewList.append(item);
});

previousButton.addEventListener("click", previous);
nextButton.addEventListener("click", next);
fullButton.addEventListener("click", fullscreen);
fullButton.hidden = !document.fullscreenEnabled;
document.querySelector("[data-overview]").addEventListener("click", openOverview);
document.querySelector("[data-notes]").addEventListener("click", () => notesDialog.showModal());
document.querySelector("[data-help]").addEventListener("click", () => helpDialog.showModal());
notesDialog.querySelector("[data-presenter-prev]").addEventListener("click", () => show(index - 1, true));
notesDialog.querySelector("[data-presenter-next]").addEventListener("click", () => show(index + 1, true));

document.addEventListener("fullscreenchange", () => {
  fullButton.textContent = document.fullscreenElement ? "Exit fullscreen" : "Fullscreen";
});
window.addEventListener("hashchange", () => show(slideNumberFromHash(), true, false));
document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
  const activeDialog = document.querySelector("dialog[open]");
  if (activeDialog) {
    if (activeDialog !== notesDialog) return;
    if (["ArrowLeft", "PageUp"].includes(event.key)) {
      event.preventDefault();
      show(index - 1, true);
    } else if (["ArrowRight", "PageDown"].includes(event.key)) {
      event.preventDefault();
      show(index + 1, true);
    }
    return;
  }
  if (event.key === " " && event.target.closest("button, a, input, textarea, select")) return;
  const actions = {
    ArrowRight: next, ArrowDown: next, PageDown: next, " ": event.shiftKey ? previous : next,
    ArrowLeft: previous, ArrowUp: previous, PageUp: previous,
    Home: () => show(0), End: () => show(slides.length - 1, true),
    f: fullscreen, o: openOverview, n: () => notesDialog.showModal(),
    "?": () => helpDialog.showModal()
  };
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (Object.hasOwn(actions, key)) {
    event.preventDefault();
    actions[key]();
  }
});

progress.setAttribute("aria-valuemax", slides.length);
show(slideNumberFromHash(), Boolean(location.hash));
