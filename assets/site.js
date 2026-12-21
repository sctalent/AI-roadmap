"use strict";

const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");
const narrow = matchMedia("(max-width: 650px)");

if (menu && navigation) {
  const updateMenu = () => {
    menu.hidden = !narrow.matches;
    menu.setAttribute("aria-expanded", "false");
    navigation.hidden = narrow.matches;
  };
  menu.addEventListener("click", () => {
    navigation.hidden = !navigation.hidden;
    menu.setAttribute("aria-expanded", String(!navigation.hidden));
  });
  narrow.addEventListener("change", updateMenu);
  updateMenu();
}

const stages = [...document.querySelectorAll(".stage")];

if (stages.length) {
  const storageKey = "ai-roadmap-progress-v1";
  const filters = [...document.querySelectorAll("[data-track-filter]")];
  const links = [...document.querySelectorAll("[data-stage-link]")];
  const status = document.querySelector("#stage-count");
  const progress = document.querySelector("#stage-progress");
  const progressText = document.querySelector("#progress-text");
  const mobileText = document.querySelector("#mobile-progress");
  let completed = new Set();

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (Array.isArray(saved)) completed = new Set(saved);
  } catch {
    // The checklist can still be used during this visit.
  }

  function setFilter(requestedTrack, updateUrl = false) {
    const track = filters.some(button => button.dataset.trackFilter === requestedTrack)
      ? requestedTrack : "all";
    for (const button of filters) {
      button.setAttribute("aria-pressed", String(button.dataset.trackFilter === track));
    }
    const visible = new Set();
    for (const stage of stages) {
      stage.hidden = track !== "all" && !stage.dataset.tracks.split(" ").includes(track);
      if (!stage.hidden) visible.add(stage.id);
    }
    for (const link of links) link.hidden = !visible.has(link.dataset.stageLink);
    status.textContent = `${visible.size} of ${stages.length} stages visible`;
    if (updateUrl) {
      const url = new URL(location.href);
      if (track === "all") url.searchParams.delete("track");
      else url.searchParams.set("track", track);
      if (hashTarget()?.closest(".stage")?.hidden) url.hash = "";
      history.replaceState(null, "", url);
    }
  }

  function updateProgress() {
    let count = 0;
    for (const stage of stages) {
      const checked = completed.has(stage.id);
      stage.dataset.complete = String(checked);
      stage.querySelector("input").checked = checked;
      if (checked) count++;
    }
    progress.value = count;
    const label = `${count} of ${stages.length} stages complete`;
    progressText.textContent = label;
    mobileText.textContent = label;
  }

  function hashTarget() {
    try {
      return document.getElementById(decodeURIComponent(location.hash.slice(1)));
    } catch {
      return null;
    }
  }

  function revealHash() {
    const target = hashTarget();
    const stage = target?.closest(".stage");
    if (!stage) return;
    if (stage.hidden) setFilter("all", true);
    stage.open = true;
    for (const link of links) {
      if (link.dataset.stageLink === stage.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    requestAnimationFrame(() => target.scrollIntoView());
  }

  for (const stage of stages) {
    const label = stage.querySelector(".stage-foot label");
    label.hidden = false;
    label.querySelector("input").addEventListener("change", event => {
      if (event.target.checked) completed.add(stage.id);
      else completed.delete(stage.id);
      try {
        localStorage.setItem(storageKey, JSON.stringify([...completed]));
      } catch {
        // Keep the updated checklist in memory if persistence is unavailable.
      }
      updateProgress();
    });
  }

  for (const button of filters) {
    button.addEventListener("click", () => setFilter(button.dataset.trackFilter, true));
  }
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    link.addEventListener("click", () => {
      if (link.hash === location.hash) revealHash();
    });
  }

  document.querySelector("#stage-filters").hidden = false;
  status.hidden = false;
  progress.closest(".progress-box").hidden = false;
  mobileText.hidden = false;
  setFilter(new URLSearchParams(location.search).get("track"));
  updateProgress();
  revealHash();
  window.addEventListener("hashchange", revealHash);

  let printState = [];
  window.addEventListener("beforeprint", () => {
    printState = stages.map(stage => [stage.hidden, stage.open]);
    for (const stage of stages) { stage.hidden = false; stage.open = true; }
  });
  window.addEventListener("afterprint", () => {
    stages.forEach((stage, index) => {
      [stage.hidden, stage.open] = printState[index];
    });
  });
}

const sourceFilters = document.querySelector("#source-filters");
if (sourceFilters) {
  const search = sourceFilters.querySelector("[type=search]");
  const selects = [...sourceFilters.querySelectorAll("select")];
  const sources = [...document.querySelectorAll("[data-source]")];
  const status = document.querySelector("#source-count");
  const empty = document.querySelector("#source-empty");
  const params = new URLSearchParams(location.search);

  function filterSources() {
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const source of sources) {
      const haystack = source.textContent.toLowerCase();
      source.hidden = !words.every(word => haystack.includes(word))
        || !selects.every(select => !select.value || source.dataset[select.name] === select.value);
      if (!source.hidden) count++;
    }
    status.textContent = `${count} ${count === 1 ? "source" : "sources"}`;
    empty.hidden = count > 0;
  }

  for (const select of selects) {
    const requested = params.get(select.name);
    if ([...select.options].some(option => option.value === requested)) select.value = requested;
    select.addEventListener("change", filterSources);
  }
  sourceFilters.addEventListener("submit", event => event.preventDefault());
  search.addEventListener("input", filterSources);
  sourceFilters.hidden = false;
  status.hidden = false;
  filterSources();
}
