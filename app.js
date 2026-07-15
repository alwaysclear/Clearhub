
const views = [...document.querySelectorAll(".view")];
const dockButtons = [...document.querySelectorAll(".dock-app")];
const navButtons = [...document.querySelectorAll(".nav-button")];
const openButtons = [...document.querySelectorAll("[data-open]")];

function openView(id) {
  views.forEach(view => view.classList.toggle("active", view.id === id));
  dockButtons.forEach(button => button.classList.toggle("active", button.dataset.app === id));
  navButtons.forEach(button => button.classList.toggle("active", button.dataset.target === id));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

dockButtons.forEach(button => button.addEventListener("click", () => openView(button.dataset.app)));
navButtons.forEach(button => button.addEventListener("click", () => openView(button.dataset.target)));
openButtons.forEach(button => button.addEventListener("click", () => openView(button.dataset.open)));

function updateClock() {
  const now = new Date();
  const time = new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Sydney",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(now);

  const shortDate = new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Sydney",
    weekday: "short",
    day: "numeric",
    month: "short"
  }).format(now);

  const longDate = new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Sydney",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(now);

  document.getElementById("statusTime").textContent = time;
  document.getElementById("statusDate").textContent = shortDate;
  document.getElementById("largeTime").textContent = time;
  document.getElementById("largeDate").textContent = longDate;
}

updateClock();
setInterval(updateClock, 1000);
document.getElementById("year").textContent = new Date().getFullYear();

const quickIdea = document.getElementById("quickIdea");
const ideaStatus = document.getElementById("ideaStatus");
quickIdea.value = localStorage.getItem("clearhub.quickIdea") || "";
let ideaTimer;
quickIdea.addEventListener("input", () => {
  ideaStatus.textContent = "Saving…";
  clearTimeout(ideaTimer);
  ideaTimer = setTimeout(() => {
    localStorage.setItem("clearhub.quickIdea", quickIdea.value);
    ideaStatus.textContent = "Saved on this device.";
  }, 350);
});

const thoughts = [
  "Curiosity becomes powerful when it turns into a small action.",
  "A good system protects your ideas from being forgotten.",
  "Learning is easier when the subject feels connected to something you want to build.",
  "Creativity often begins as a question that refuses to go away.",
  "Small experiments create evidence. Evidence creates confidence.",
  "You do not need the whole plan before you begin the first useful step."
];
const dailyThought = document.getElementById("dailyThought");
function showThought() {
  const current = dailyThought.textContent;
  let next = thoughts[Math.floor(Math.random() * thoughts.length)];
  if (thoughts.length > 1) {
    while (next === current) next = thoughts[Math.floor(Math.random() * thoughts.length)];
  }
  dailyThought.textContent = next;
}
showThought();
document.getElementById("newThought").addEventListener("click", showThought);

const noteTitle = document.getElementById("noteTitle");
const noteBody = document.getElementById("noteBody");
const notesList = document.getElementById("notesList");

function getNotes() {
  try {
    return JSON.parse(localStorage.getItem("clearhub.notes") || "[]");
  } catch {
    return [];
  }
}
function setNotes(notes) {
  localStorage.setItem("clearhub.notes", JSON.stringify(notes));
}
function renderNotes() {
  const notes = getNotes();
  notesList.innerHTML = "";
  if (!notes.length) {
    notesList.innerHTML = '<p class="empty-state">No saved notes yet.</p>';
    return;
  }
  notes
    .slice()
    .reverse()
    .forEach(note => {
      const item = document.createElement("article");
      item.className = "saved-note";
      const preview = note.body.length > 95 ? note.body.slice(0, 95) + "…" : note.body;
      item.innerHTML = `<h4>${escapeHtml(note.title || "Untitled note")}</h4><p>${escapeHtml(preview || "Empty note")}</p>`;
      item.addEventListener("click", () => {
        noteTitle.value = note.title;
        noteBody.value = note.body;
      });
      notesList.appendChild(item);
    });
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[ch]));
}
document.getElementById("saveNote").addEventListener("click", () => {
  const title = noteTitle.value.trim();
  const body = noteBody.value.trim();
  if (!title && !body) return;
  const notes = getNotes();
  notes.push({ title, body, createdAt: new Date().toISOString() });
  setNotes(notes);
  noteTitle.value = "";
  noteBody.value = "";
  renderNotes();
});
document.getElementById("clearNote").addEventListener("click", () => {
  noteTitle.value = "";
  noteBody.value = "";
});
document.getElementById("deleteAllNotes").addEventListener("click", () => {
  if (confirm("Delete all saved notes from this device?")) {
    localStorage.removeItem("clearhub.notes");
    renderNotes();
  }
});
renderNotes();

const motionToggle = document.getElementById("motionToggle");
const compactToggle = document.getElementById("compactToggle");

function applySettings() {
  const reduced = localStorage.getItem("clearhub.reducedMotion") === "true";
  const compact = localStorage.getItem("clearhub.compactDock") === "true";
  document.body.classList.toggle("reduced-motion", reduced);
  document.body.classList.toggle("compact-dock", compact);
  motionToggle.checked = reduced;
  compactToggle.checked = compact;
}
motionToggle.addEventListener("change", () => {
  localStorage.setItem("clearhub.reducedMotion", String(motionToggle.checked));
  applySettings();
});
compactToggle.addEventListener("change", () => {
  localStorage.setItem("clearhub.compactDock", String(compactToggle.checked));
  applySettings();
});
document.getElementById("resetData").addEventListener("click", () => {
  if (!confirm("Reset all Clearhub data stored in this browser?")) return;
  Object.keys(localStorage)
    .filter(key => key.startsWith("clearhub."))
    .forEach(key => localStorage.removeItem(key));
  quickIdea.value = "";
  noteTitle.value = "";
  noteBody.value = "";
  applySettings();
  renderNotes();
  ideaStatus.textContent = "Saved on this device.";
});
applySettings();
