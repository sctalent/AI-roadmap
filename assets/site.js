"use strict";
const STAGES_KEY = "ai-roadmap-progress-v1";
const LABS_KEY = "ai-roadmap-labs-v1";
const REVIEW_KEY = "ai-roadmap-review-v1";
function readSaved(key) {
    try {
        return JSON.parse(localStorage.getItem(key) ?? "null");
    }
    catch {
        return null;
    }
}
function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    }
    catch {
        // Progress still works during this visit if storage is unavailable.
    }
}
function readIds(key) {
    const saved = readSaved(key);
    return new Set(Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : []);
}
function initializeMenu() {
    const menu = document.querySelector(".menu-toggle");
    const navigation = document.querySelector(".main-nav");
    if (!menu || !navigation)
        return;
    const narrow = matchMedia("(max-width: 650px)");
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
function initializeLearning() {
    const stages = [...document.querySelectorAll(".stage")];
    const filterBar = document.querySelector("#stage-filters");
    const stageCount = document.querySelector("#stage-count");
    const progress = document.querySelector("#stage-progress");
    const progressBox = progress?.closest(".progress-box");
    const progressText = document.querySelector("#progress-text");
    const mobileText = document.querySelector("#mobile-progress");
    if (!stages.length || !filterBar || !stageCount || !progress || !progressBox || !progressText || !mobileText)
        return;
    const filters = [...filterBar.querySelectorAll("[data-track-filter]")];
    const links = [...document.querySelectorAll("[data-stage-link]")];
    const completed = readIds(STAGES_KEY);
    const checkboxes = new Map(stages.map(stage => [stage, stage.querySelector('.stage-foot input[type="checkbox"]')]));
    function hashTarget() {
        try {
            return document.getElementById(decodeURIComponent(location.hash.slice(1)));
        }
        catch {
            return null;
        }
    }
    const setFilter = (requestedTrack, updateUrl = false) => {
        const track = requestedTrack && filters.some(button => button.dataset.trackFilter === requestedTrack)
            ? requestedTrack : "all";
        for (const button of filters) {
            button.setAttribute("aria-pressed", String(button.dataset.trackFilter === track));
        }
        const visible = new Set();
        for (const stage of stages) {
            stage.hidden = track !== "all" && !stage.dataset.tracks?.split(" ").includes(track);
            if (!stage.hidden)
                visible.add(stage.id);
        }
        for (const link of links)
            link.hidden = !visible.has(link.dataset.stageLink ?? "");
        stageCount.textContent = `${visible.size} of ${stages.length} stages visible`;
        if (updateUrl) {
            const url = new URL(location.href);
            if (track === "all")
                url.searchParams.delete("track");
            else
                url.searchParams.set("track", track);
            if (hashTarget()?.closest(".stage")?.hidden)
                url.hash = "";
            history.replaceState(null, "", url);
        }
    };
    const updateProgress = () => {
        let count = 0;
        for (const [stage, checkbox] of checkboxes) {
            const checked = completed.has(stage.id);
            stage.dataset.complete = String(checked);
            if (checkbox)
                checkbox.checked = checked;
            if (checked)
                count++;
        }
        progress.value = count;
        const label = `${count} of ${stages.length} stages complete`;
        progressText.textContent = label;
        mobileText.textContent = label;
    };
    function revealHash() {
        const target = hashTarget();
        const stage = target?.closest(".stage");
        if (!target || !stage)
            return;
        if (stage.hidden)
            setFilter("all", true);
        stage.open = true;
        for (const link of links) {
            if (link.dataset.stageLink === stage.id)
                link.setAttribute("aria-current", "location");
            else
                link.removeAttribute("aria-current");
        }
        requestAnimationFrame(() => target.scrollIntoView());
    }
    for (const [stage, checkbox] of checkboxes) {
        const label = checkbox?.closest("label");
        if (!checkbox || !label)
            continue;
        label.hidden = false;
        checkbox.addEventListener("change", () => {
            if (checkbox.checked)
                completed.add(stage.id);
            else
                completed.delete(stage.id);
            save(STAGES_KEY, [...completed]);
            updateProgress();
        });
    }
    for (const button of filters) {
        button.addEventListener("click", () => setFilter(button.dataset.trackFilter ?? null, true));
    }
    for (const link of document.querySelectorAll('a[href^="#"]')) {
        link.addEventListener("click", () => {
            if (link.hash === location.hash)
                revealHash();
        });
    }
    filterBar.hidden = false;
    stageCount.hidden = false;
    progressBox.hidden = false;
    mobileText.hidden = false;
    setFilter(new URLSearchParams(location.search).get("track"));
    updateProgress();
    revealHash();
    window.addEventListener("hashchange", revealHash);
    let printState = [];
    window.addEventListener("beforeprint", () => {
        printState = stages.map(stage => ({ stage, hidden: stage.hidden, open: stage.open }));
        for (const stage of stages) {
            stage.hidden = false;
            stage.open = true;
        }
    });
    window.addEventListener("afterprint", () => {
        for (const { stage, hidden, open } of printState) {
            stage.hidden = hidden;
            stage.open = open;
        }
    });
}
function initializeSourceCatalog() {
    const sourceFilters = document.querySelector("#source-filters");
    const search = sourceFilters?.querySelector('[type="search"]');
    const sourceCount = document.querySelector("#source-count");
    const empty = document.querySelector("#source-empty");
    if (!sourceFilters || !search || !sourceCount || !empty)
        return;
    const selects = [...sourceFilters.querySelectorAll("select")];
    const sources = [...document.querySelectorAll("[data-source]")];
    const params = new URLSearchParams(location.search);
    const filterSources = () => {
        const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
        let count = 0;
        for (const source of sources) {
            const haystack = source.textContent?.toLowerCase() ?? "";
            source.hidden = !words.every(word => haystack.includes(word))
                || !selects.every(select => !select.value || source.dataset[select.name] === select.value);
            if (!source.hidden)
                count++;
        }
        sourceCount.textContent = `${count} ${count === 1 ? "source" : "sources"}`;
        empty.hidden = count > 0;
    };
    for (const select of selects) {
        const requested = params.get(select.name);
        if (requested !== null && [...select.options].some(option => option.value === requested)) {
            select.value = requested;
        }
        select.addEventListener("change", filterSources);
    }
    sourceFilters.addEventListener("submit", event => event.preventDefault());
    search.addEventListener("input", filterSources);
    sourceFilters.hidden = false;
    sourceCount.hidden = false;
    filterSources();
}
function initializeLabs() {
    const labs = [...document.querySelectorAll("[data-lab]")];
    const progress = document.querySelector("#lab-progress");
    const text = document.querySelector("#lab-progress-text");
    const box = progress?.closest(".progress-box");
    if (!labs.length || !progress || !text || !box)
        return;
    const finished = readIds(LABS_KEY);
    const update = () => {
        const count = labs.filter(lab => finished.has(lab.dataset.lab ?? "")).length;
        progress.value = count;
        text.textContent = `${count} of ${labs.length} labs finished`;
    };
    for (const lab of labs) {
        const id = lab.dataset.lab ?? "";
        const checkbox = lab.querySelector('input[type="checkbox"]');
        const label = checkbox?.closest("label");
        if (!checkbox || !label)
            continue;
        checkbox.checked = finished.has(id);
        label.hidden = false;
        checkbox.addEventListener("change", () => {
            if (checkbox.checked)
                finished.add(id);
            else
                finished.delete(id);
            save(LABS_KEY, [...finished]);
            update();
        });
    }
    box.hidden = false;
    update();
}
function initializeReview() {
    const section = document.querySelector("#review");
    const scope = document.querySelector("#review-scope");
    const status = document.querySelector("#review-status");
    const slot = document.querySelector("#review-card");
    const actions = document.querySelector("#review-actions");
    const show = document.querySelector("#review-show");
    const again = document.querySelector("#review-again");
    const good = document.querySelector("#review-good");
    if (!section || !scope || !status || !slot || !actions || !show || !again || !good)
        return;
    const intervals = [1, 3, 7, 14, 30];
    const newPerDay = 10;
    const cards = [...document.querySelectorAll("[data-card]")];
    const completed = readIds(STAGES_KEY);
    const saved = readSaved(REVIEW_KEY);
    const states = new Map();
    if (saved && typeof saved === "object") {
        for (const [id, value] of Object.entries(saved)) {
            const state = value;
            if (state && [state.level, state.due, state.added].every(Number.isInteger))
                states.set(id, state);
        }
    }
    // Whole days in local time, so cards become due at midnight.
    const today = () => {
        const now = new Date();
        return Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000);
    };
    const cardId = (card) => card.dataset.card ?? "";
    let queue = [];
    const render = () => {
        const card = queue[0];
        slot.replaceChildren();
        actions.hidden = !card;
        if (!card)
            return;
        const copy = card.cloneNode(true);
        copy.open = false;
        copy.addEventListener("toggle", () => {
            show.hidden = copy.open;
            again.hidden = good.hidden = !copy.open;
        });
        show.hidden = false;
        again.hidden = good.hidden = true;
        slot.append(copy);
        status.textContent = `${queue.length} ${queue.length === 1 ? "card" : "cards"} left today`;
    };
    const start = () => {
        const day = today();
        const inScope = cards.filter(({ dataset }) => scope.value === "all"
            || (scope.value === "completed" ? completed.has(dataset.stage ?? "") : dataset.stage === scope.value));
        const known = inScope.filter(card => states.has(cardId(card)));
        const due = known.filter(card => (states.get(cardId(card))?.due ?? 0) <= day);
        const addedToday = [...states.values()].filter(state => state.added === day).length;
        const fresh = inScope.filter(card => !states.has(cardId(card))).slice(0, Math.max(newPerDay - addedToday, 0));
        queue = [...due, ...fresh];
        render();
        if (queue.length)
            return;
        if (!inScope.length) {
            status.textContent = "You have not marked a stage complete yet. Finish one, or choose a stage above.";
            return;
        }
        const next = Math.min(...known.map(card => states.get(cardId(card))?.due ?? Infinity));
        const days = next - day;
        status.textContent = Number.isFinite(days) && days > 1 && known.length === inScope.length
            ? `Nothing is due. The next card comes back in ${days} days.`
            : "You are done for today. More cards will be ready tomorrow.";
    };
    const answer = (knewIt) => {
        const card = queue.shift();
        if (!card)
            return;
        const day = today();
        const state = states.get(cardId(card)) ?? { level: 0, due: day, added: day };
        if (knewIt) {
            state.due = day + intervals[Math.min(state.level, intervals.length - 1)];
            state.level = Math.min(state.level + 1, intervals.length - 1);
        }
        else {
            state.level = 0;
            state.due = day;
            queue.push(card);
        }
        states.set(cardId(card), state);
        save(REVIEW_KEY, Object.fromEntries(states));
        if (queue.length) {
            render();
            show.focus();
        }
        else {
            start();
        }
    };
    show.addEventListener("click", () => {
        const card = slot.querySelector("details");
        if (card)
            card.open = true;
        show.hidden = true;
        again.hidden = good.hidden = false;
        good.focus();
    });
    again.addEventListener("click", () => answer(false));
    good.addEventListener("click", () => answer(true));
    scope.addEventListener("change", start);
    if (!completed.size)
        scope.value = scope.options[2]?.value ?? "all";
    section.hidden = false;
    start();
}
function initializeGlossary() {
    const form = document.querySelector("#term-filter");
    const search = form?.querySelector('[type="search"]');
    const count = document.querySelector("#term-count");
    const terms = [...document.querySelectorAll("[data-term]")];
    if (!form || !search || !count)
        return;
    const filter = () => {
        const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
        for (const term of terms) {
            const text = term.textContent?.toLowerCase() ?? "";
            term.hidden = !words.every(word => text.includes(word));
        }
        const visible = terms.filter(term => !term.hidden).length;
        count.textContent = visible ? `${visible} ${visible === 1 ? "term" : "terms"}` : "No terms match that search.";
    };
    form.addEventListener("submit", event => event.preventDefault());
    search.addEventListener("input", filter);
    form.hidden = false;
    count.hidden = false;
    filter();
}
function initializeCopyButtons() {
    if (!navigator.clipboard)
        return;
    for (const block of document.querySelectorAll("pre[data-copy]")) {
        const label = block.dataset.copy ?? "Copy";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "copy";
        button.textContent = label;
        button.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(block.textContent ?? "");
                button.textContent = "Copied";
            }
            catch {
                button.textContent = "Select the text to copy it";
            }
            setTimeout(() => { button.textContent = label; }, 2000);
        });
        block.after(button);
    }
}
initializeMenu();
initializeLearning();
initializeSourceCatalog();
initializeLabs();
initializeReview();
initializeGlossary();
initializeCopyButtons();
