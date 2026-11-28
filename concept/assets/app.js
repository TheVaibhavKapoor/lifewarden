import { SAMPLE_DOCUMENTS } from "./data.js";

const DAY = 86400000;

const KIND = {
  passport: {
    label: "Passport",
    article: "passport",
    notice: "One message: the renewal window is open.",
    act: "Book or post the renewal — leave room for processing.",
    deadline: "The passport lapses. Travel and ID checks stop being simple.",
  },
  lease: {
    label: "Lease",
    article: "lease",
    notice: "One message: the notice window is about to open.",
    act: "Confirm the renewal or serve notice in writing.",
    deadline: "The lease ends. Rent or notice terms change from here.",
  },
  prescription: {
    label: "Prescription refill",
    article: "refill",
    notice: "One message: the refill needs requesting this week.",
    act: "Request the refill from the pharmacy.",
    deadline: "The last strip runs out.",
  },
  insurance: {
    label: "Insurance",
    article: "cover",
    notice: "One message: time to compare cover before it lapses.",
    act: "Compare cover and renew before it lapses.",
    deadline: "Cover lapses. Any gap may need declaring later.",
  },
  bill: {
    label: "Bill",
    article: "bill",
    notice: "One message: the amount is known and the date is close.",
    act: "Check the amount and schedule the payment.",
    deadline: "Payment is due.",
  },
};

/* ---------- date helpers ---------- */

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

const TODAY = startOfDay(new Date());

function toInputValue(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseInputDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!match) return null;
  const [, y, m, d] = match;
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  if (date.getMonth() !== Number(m) - 1 || date.getDate() !== Number(d)) return null;
  return startOfDay(date);
}

const longDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function addDays(date, days) {
  return new Date(date.getTime() + days * DAY);
}

function daysBetween(from, to) {
  return Math.round((to.getTime() - from.getTime()) / DAY);
}

function relative(days) {
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  if (days < 0) return `${Math.abs(days)} days ago`;
  return `in ${days} days`;
}

/* ---------- header + mobile nav ---------- */

const header = document.getElementById("site-header");
const menuToggle = document.getElementById("menu-toggle");
const nav = document.getElementById("nav");

function onScroll() {
  header.classList.toggle("is-scrolled", window.scrollY > 8);
}
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  nav.classList.toggle("is-open", open);
}
menuToggle.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuToggle.focus();
  }
});
window.addEventListener("resize", () => {
  if (window.innerWidth >= 900) setMenu(false);
});

/* ---------- use case tabs ---------- */

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));

function selectTab(tab, focus = true) {
  tabs.forEach((item) => {
    const selected = item === tab;
    item.setAttribute("aria-selected", String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
  });
  if (focus) tab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectTab(tab, false));
  tab.addEventListener("keydown", (event) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    selectTab(tabs[next]);
  });
});

/* ---------- playground ---------- */

const form = document.getElementById("safeguard-form");
const kindField = document.getElementById("kind");
const dueField = document.getElementById("due");
const leadField = document.getElementById("lead");
const errorBox = document.getElementById("form-error");
const buildBtn = document.getElementById("build-btn");
const timeline = document.getElementById("timeline");

dueField.min = toInputValue(addDays(TODAY, 1));

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  dueField.setAttribute("aria-invalid", "true");
  dueField.setAttribute("aria-describedby", "form-error");
  dueField.focus();
}

function clearError() {
  errorBox.hidden = true;
  errorBox.textContent = "";
  dueField.removeAttribute("aria-invalid");
  dueField.removeAttribute("aria-describedby");
}

function renderSkeleton() {
  timeline.setAttribute("aria-busy", "true");
  timeline.innerHTML = `
    <div class="tl__skeleton" aria-hidden="true">
      <span></span><span></span><span></span><span></span>
    </div>
    <p class="tl__copy" style="margin-top:var(--s-5)">Building three reminders…</p>`;
}

function milestone(label, date, copy, variant) {
  const days = daysBetween(TODAY, date);
  const passed = days < 0;
  const when = `${longDate.format(date)} · ${relative(days)}`;
  return `
    <li class="tl__item${variant ? ` tl__item--${variant}` : ""}">
      <p class="tl__when">${when}</p>
      <p class="tl__what">${label}${passed ? " · already passed" : ""}</p>
      <p class="tl__copy">${copy}</p>
    </li>`;
}

function renderTimeline(kind, due, lead) {
  const meta = KIND[kind];
  const noticeDate = addDays(due, -lead);
  const actDate = addDays(due, -Math.round(lead / 2));
  const daysLeft = daysBetween(TODAY, due);
  const firstIn = daysBetween(TODAY, noticeDate);

  const noticeCopy = firstIn < 0
    ? "With this lead time the first notice would already have gone out — Lifewarden would tell you now instead of later."
    : meta.notice;

  const summary = firstIn < 0
    ? `${daysLeft} days to go. The ${lead}-day lead time has partly elapsed, so the first moment is now.`
    : `${daysLeft} days to go. First notice ${relative(firstIn)}.`;

  const items = [
    milestone("First notice", noticeDate, noticeCopy, "now"),
    milestone("Best week to act", actDate, meta.act),
    milestone("Deadline", due, meta.deadline, "due"),
  ];

  timeline.removeAttribute("aria-busy");
  timeline.innerHTML = `
    <div class="tl__head">
      <p class="tl__eyebrow">Safeguard built</p>
      <h3 class="tl__title">${meta.label} · ${shortDate.format(due)}</h3>
      <p class="tl__sub">${summary}</p>
    </div>
    <ol class="tl__rail">
      ${items.join("")}
    </ol>
    <p class="tl__foot">Nothing is saved. Build another, or start a real safeguard when accounts open.</p>`;

  timeline.querySelectorAll(".tl__item").forEach((item, index) => {
    item.style.animationDelay = `${index * 110}ms`;
  });

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  timeline.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();

  const due = parseInputDate(dueField.value);
  if (!due) {
    showError("Add the date it is due, and the timeline will be built from it.");
    return;
  }
  if (due <= TODAY) {
    showError("That date has already passed. Choose the next time it comes round.");
    return;
  }

  const kind = kindField.value in KIND ? kindField.value : "passport";
  const lead = Number(leadField.value) || 60;

  buildBtn.disabled = true;
  renderSkeleton();

  window.setTimeout(() => {
    renderTimeline(kind, due, lead);
    buildBtn.disabled = false;
  }, 420);
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const days = Number(chip.dataset.days);
    kindField.value = chip.dataset.kind;
    leadField.value = chip.dataset.lead;
    dueField.value = toInputValue(addDays(TODAY, days));
    form.requestSubmit();
  });
});

/* ---------- document cards ---------- */

const docsGrid = document.getElementById("docs-grid");

function statusFor(days) {
  if (days <= 14) return "Act now";
  if (days <= 30) return "This month";
  if (days <= 60) return "Coming up";
  return "Tracking";
}

function docCard(doc) {
  const days = doc.dueInDays;
  const width = Math.min(100, Math.max(4, Math.round((days / 90) * 100)));
  const warn = days <= 30;
  const article = document.createElement("article");
  article.className = "doc";
  article.innerHTML = `
    <p class="doc__kind">${doc.kind}</p>
    <h3 class="doc__title">${doc.title}</h3>
    <p class="doc__meta">Due ${shortDate.format(addDays(TODAY, days))} · ${doc.leadDays}-day lead</p>
    <div class="doc__bar${warn ? " doc__bar--warn" : ""}" aria-hidden="true">
      <span style="width:${width}%"></span>
    </div>
    <div class="doc__foot">
      <span class="doc__days">${relative(days)}</span>
      <span class="doc__status">${statusFor(days)}</span>
    </div>`;
  return article;
}

function renderDocuments() {
  docsGrid.setAttribute("aria-busy", "false");
  docsGrid.replaceChildren(...SAMPLE_DOCUMENTS.map(docCard));
}

function renderDocsError() {
  docsGrid.setAttribute("aria-busy", "false");
  const box = document.createElement("div");
  box.className = "docs-error";
  box.innerHTML = `
    <p>Your document cards could not load just now. Nothing is lost — this is only the sample view.</p>
    <button class="btn btn--primary btn--small" type="button">Try again</button>`;
  box.querySelector("button").addEventListener("click", () => {
    docsGrid.setAttribute("aria-busy", "true");
    docsGrid.replaceChildren();
    loadDocuments(false);
  });
  docsGrid.replaceChildren(box);
}

const forcedDocsError = new URLSearchParams(window.location.search).get("state") === "error";

function loadDocuments(firstLoad = true) {
  const fail = forcedDocsError && firstLoad;
  window.setTimeout(() => {
    if (fail) renderDocsError();
    else renderDocuments();
  }, 520);
}

loadDocuments();
