"use strict";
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
    const storageKey = "ai-roadmap-progress-v1";
    const filters = [...filterBar.querySelectorAll("[data-track-filter]")];
    const links = [...document.querySelectorAll("[data-stage-link]")];
    const completed = new Set();
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
        if (Array.isArray(saved)) {
            for (const id of saved) {
                if (typeof id === "string")
                    completed.add(id);
            }
        }
    }
    catch {
        // The checklist can still be used during this visit.
    }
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
            try {
                localStorage.setItem(storageKey, JSON.stringify([...completed]));
            }
            catch {
                // Keep the updated checklist in memory if persistence is unavailable.
            }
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
initializeMenu();
initializeLearning();
initializeSourceCatalog();
