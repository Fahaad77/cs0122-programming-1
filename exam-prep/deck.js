/* Adapted from Fahaad77/osoa-research-proposal (18ec8f8). */
const deck = document.querySelector(".deck");
const slides = Array.from(deck.querySelectorAll(".slide"));
const previousButton = document.querySelector("#previous");
const nextButton = document.querySelector("#next");
const positionButton = document.querySelector("#position");
const progress = document.querySelector(".progress");
const announcement = document.querySelector("#announcement");
const mobile = matchMedia("(max-aspect-ratio: 1/1), (max-width: 760px)");
const interactive = "button, a, input, textarea, select, summary, [contenteditable]";

const builds = slides.map(slide => {
  const groups = new Map();
  for (const fragment of slide.querySelectorAll(".frag")) {
    const key = fragment.dataset.build || fragment;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(fragment);
  }
  return Array.from(groups.values());
});

let slideNumber = -1;
let revealCount = 0;
let presenterWindow;
let presenterView;
let touchStart;
let lastSwipe = -Infinity;

function resizeDeck() {
  deck.style.setProperty("--scale", Math.min(document.documentElement.clientWidth / 1600, window.innerHeight / 900));
}

function jumpTo(index, count = 0, updateHash = true) {
  if (index < 0 || index >= slides.length) return;
  const changedSlide = index !== slideNumber;
  slideNumber = index;
  revealCount = count;
  render();
  if (updateHash && location.hash !== `#${index + 1}`) history.pushState(null, "", `#${index + 1}`);
  if (changedSlide && mobile.matches) window.scrollTo(0, 0);
}

function render() {
  const activeSlide = slides[slideNumber];
  const currentBuilds = builds[slideNumber];
  slides.forEach((slide, index) => { slide.hidden = index !== slideNumber; });
  currentBuilds.forEach((group, index) => {
    const revealed = index < revealCount;
    group.forEach(fragment => {
      fragment.classList.toggle("shown", revealed);
      fragment.inert = !revealed;
      fragment.setAttribute("aria-hidden", String(!revealed));
    });
  });
  deck.classList.toggle("dark-chrome", activeSlide.classList.contains("title"));
  positionButton.textContent = `${slideNumber + 1} / ${slides.length}`;
  progress.style.setProperty("--progress", `${100 * (slideNumber + 1) / slides.length}%`);
  progress.setAttribute("aria-valuenow", slideNumber + 1);
  overviewList.querySelectorAll("a").forEach((link, index) => {
    if (index === slideNumber) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  });
  const revealStatus = currentBuilds.length ? ` Reveal ${revealCount} of ${currentBuilds.length}.` : "";
  announcement.textContent = `Slide ${slideNumber + 1}, ${activeSlide.dataset.label}.${revealStatus}`;
  previousButton.disabled = slideNumber === 0 && revealCount === 0;
  nextButton.disabled = slideNumber === slides.length - 1 && revealCount === currentBuilds.length;
  nextButton.setAttribute("aria-label", revealCount < currentBuilds.length ? "Reveal next item" : "Next slide");
  renderPresenter();
}

function next() {
  if (revealCount < builds[slideNumber].length) {
    revealCount++;
    render();
    if (mobile.matches) {
      const fragment = builds[slideNumber][revealCount - 1].at(-1);
      const footer = document.querySelector(".deck-footer");
      const bounds = fragment.getBoundingClientRect();
      if (bounds.bottom > footer.getBoundingClientRect().top) {
        const offset = Math.min(bounds.top - 16, bounds.bottom - footer.getBoundingClientRect().top + 12);
        if (offset > 0) window.scrollBy(0, offset);
      }
    }
  } else {
    jumpTo(slideNumber + 1);
  }
}

function previous() {
  if (revealCount > 0) {
    revealCount--;
    render();
  } else if (slideNumber > 0) {
    jumpTo(slideNumber - 1, builds[slideNumber - 1].length);
  }
}

function readHash() {
  const hash = location.hash.slice(1);
  const index = /^\d+$/.test(hash) ? Number(hash) - 1 : 0;
  const validIndex = index >= 0 && index < slides.length ? index : 0;
  if (validIndex !== slideNumber) jumpTo(validIndex, 0, false);
}

function toggleFullscreen() {
  const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  change.catch(() => { announcement.textContent = "Fullscreen is unavailable in this browser."; });
}

function openDialog(id) {
  const dialog = document.getElementById(id);
  dialog.showModal();
  if (id === "overview") dialog.querySelector('[aria-current="step"]').focus();
}

function renderPresenter() {
  const slide = slides[slideNumber];
  const notes = slide.querySelector(".notes");
  const fallback = document.querySelector("#notes-fallback");
  if (fallback.open) fallback.querySelector("#notes-fallback-content").replaceChildren(notes.firstElementChild.cloneNode(true));
  if (!presenterWindow || presenterWindow.closed) return;
  presenterView.heading.textContent = document.getElementById(slide.getAttribute("aria-labelledby")).textContent;
  const totalBuilds = builds[slideNumber].length;
  const revealStatus = totalBuilds ? ` · Reveal ${revealCount} / ${totalBuilds}` : "";
  presenterView.status.textContent = `Slide ${slideNumber + 1} / ${slides.length}${revealStatus}`;
  presenterView.notes.replaceChildren(notes.firstElementChild.cloneNode(true));
  presenterView.previous.disabled = previousButton.disabled;
  presenterView.next.disabled = nextButton.disabled;
}

function openPresenter() {
  if (presenterWindow && !presenterWindow.closed) {
    presenterWindow.focus();
    return;
  }
  presenterWindow = window.open("", "_blank", "popup,width=720,height=680");
  if (!presenterWindow) {
    announcement.textContent = "Allow pop-ups to open presenter notes.";
    openDialog("notes-fallback");
    renderPresenter();
    return;
  }
  const doc = presenterWindow.document;
  doc.open();
  doc.write(`<!doctype html><html lang="en"><meta charset="utf-8"><title>CS0122 · Presenter Notes</title>
    <style>
      body { max-width: 50rem; margin: auto; padding: 24px; color: #101820; background: #f7f5f0; font: 18px/1.5 system-ui, sans-serif; }
      h1 { color: #1c355e; font-size: 28px; } button { font: inherit; padding: 5px 12px; margin-right: 6px; }
    </style>
    <main><div id="status" role="status"></div><h1></h1>
    <button id="back">← Previous</button><button id="forward">Next →</button><div id="notes"></div></main></html>`);
  doc.close();
  presenterView = {
    heading: doc.querySelector("h1"),
    status: doc.querySelector("#status"),
    notes: doc.querySelector("#notes"),
    previous: doc.querySelector("#back"),
    next: doc.querySelector("#forward"),
  };
  presenterView.previous.addEventListener("click", previous);
  presenterView.next.addEventListener("click", next);
  doc.addEventListener("keydown", event => handleKeys(event, true));
  renderPresenter();
}

function handleKeys(event, inPresenter = false) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  if (!inPresenter && document.querySelector("dialog[open]")) return;
  if (event.target.closest(interactive) && [" ", "Enter"].includes(event.key)) return;

  const actions = {
    ArrowRight: next, ArrowDown: next, PageDown: next, " ": event.shiftKey ? previous : next,
    ArrowLeft: previous, ArrowUp: previous, PageUp: previous,
    Home: () => jumpTo(0), End: () => jumpTo(slides.length - 1),
    f: () => { if (document.fullscreenEnabled) toggleFullscreen(); },
    n: openPresenter, o: () => openDialog("overview"), "?": () => openDialog("help"),
  };
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (!Object.hasOwn(actions, key)) return;
  event.preventDefault();
  if (!event.repeat) actions[key]();
}

const overviewList = document.querySelector("#slide-links");
slides.forEach((slide, index) => {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = `#${index + 1}`;
  link.textContent = slide.dataset.label;
  link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.querySelector("#overview").close();
    jumpTo(index);
    positionButton.focus();
  });
  item.append(link);
  overviewList.append(item);
});

document.querySelectorAll("[data-dialog]").forEach(button => {
  button.addEventListener("click", () => openDialog(button.dataset.dialog));
});
document.querySelectorAll("dialog").forEach(dialog => {
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});
previousButton.addEventListener("click", previous);
nextButton.addEventListener("click", next);
document.querySelector("#presenter").addEventListener("click", openPresenter);
const fullscreenButton = document.querySelector("#fullscreen");
fullscreenButton.hidden = !document.fullscreenEnabled;
fullscreenButton.addEventListener("click", toggleFullscreen);

deck.addEventListener("click", event => {
  if (!event.target.closest(".slide") || event.target.closest(interactive)) return;
  if (performance.now() - lastSwipe < 500 || window.getSelection()?.toString()) return;
  next();
});
deck.addEventListener("touchstart", event => {
  if (event.touches.length !== 1 || event.target.closest(interactive) || !event.target.closest(".slide")) {
    touchStart = undefined;
    return;
  }
  const { clientX, clientY } = event.touches[0];
  touchStart = { clientX, clientY };
}, { passive: true });
deck.addEventListener("touchend", event => {
  if (!touchStart) return;
  const { clientX, clientY } = event.changedTouches[0];
  const dx = clientX - touchStart.clientX;
  const dy = clientY - touchStart.clientY;
  touchStart = undefined;
  if (Math.abs(dx) < 55 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
  lastSwipe = performance.now();
  if (dx < 0) next();
  else previous();
}, { passive: true });
deck.addEventListener("touchcancel", () => { touchStart = undefined; });

document.addEventListener("keydown", event => handleKeys(event));
window.addEventListener("hashchange", readHash);
window.addEventListener("resize", resizeDeck);
window.addEventListener("pagehide", () => { if (presenterWindow && !presenterWindow.closed) presenterWindow.close(); });
resizeDeck();
readHash();
