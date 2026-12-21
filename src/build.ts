import { writeFileSync } from "node:fs";
import { BRANCHES, EXAMPLES, PROJECTS, SHOWCASES, SOURCES, STAGES, TRACKS } from "./content.js";
import type { BranchKey, Stage, TrackKey } from "./content.js";

type NavigationEntry = readonly [label: string, href: string];

const TITLE = "AI Engineering Roadmap";
const sourceByKey = new Map(SOURCES.map(source => [source.key, source]));
const stageBySlug = new Map(STAGES.map((stage, index) => [stage.slug, { number: index + 1, stage }]));
const NAVIGATION: readonly NavigationEntry[] = [
  ["Learning Path", "learning.html"],
  ["Projects", "projects.html"],
  ["Library", "library.html"],
];
const COURSE_NAV: readonly NavigationEntry[] = [
  ["Learning Path", "learning.html"],
  ["Specializations", "specializations.html"],
];
const LIBRARY_NAV: readonly NavigationEntry[] = [
  ["Source Catalog", "library.html"],
  ["Branch Map", "branches.html"],
  ["AI Systems in Action", "in-action.html"],
  ["Coding Agent Guides", "tool-guides.html"],
];

function escape(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;");
}

function stageNumber(number: number): string {
  return String(number).padStart(2, "0");
}

function link(label: string, href: string, current = false): string {
  const active = current ? ' aria-current="page"' : "";
  return `<a href="${escape(href)}"${active}>${escape(label)}</a>`;
}

function navLinks(entries: readonly NavigationEntry[], active: string): string {
  return entries.map(([label, href]) => link(label, href, href === active)).join("");
}

function subnav(entries: readonly NavigationEntry[], active: string, name: string): string {
  return `<nav class="subnav" aria-label="${escape(name)}">${navLinks(entries, active)}</nav>`;
}

function stageLink(slug: string, label?: string): string {
  const entry = stageBySlug.get(slug);
  if (!entry) throw new Error(`Unknown stage: ${slug}`);
  return link(label ?? `${stageNumber(entry.number)} · ${entry.stage.title}`, `learning.html#${slug}`);
}

function catalogLink(label: string, branch: BranchKey): string {
  return link(label, `library.html?branch=${branch}#catalog`);
}

function external(key: string, label?: string): string {
  const source = sourceByKey.get(key);
  if (!source) throw new Error(`Unknown source: ${key}`);
  return link(label ?? source.title, source.url);
}

function page(title: string, description: string, body: string, primary: string, home: boolean): string {
  const heading = home ? title : `${title} | ${TITLE}`;
  const pageClass = home ? "home wrap" : "page wrap";
  return `<!doctype html>
<html lang="en" id="top">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  <meta name="theme-color" content="#f7f6f0">
  <title>${escape(heading)}</title>
  <link rel="icon" href="assets/mark.png" type="image/png">
  <link rel="stylesheet" href="assets/fonts.css">
  <link rel="stylesheet" href="assets/site.css">
  <script src="assets/site.js" defer></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="./"${home ? " aria-current=\"page\"" : ""}>
        <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span>${TITLE}</span>
      </a>
      <button class="menu-toggle" type="button" aria-controls="main-nav" aria-expanded="false" hidden>Menu</button>
      <nav class="main-nav" id="main-nav" aria-label="Main navigation">${navLinks(NAVIGATION, primary)}</nav>
    </div>
  </header>
  <main class="${pageClass}" id="main">
${body}
  </main>
  <footer class="wrap footer">
    <span>AI Engineering Roadmap</span>
    <a href="#top">Back to top ↑</a>
  </footer>
</body>
</html>
`;
}

function pageTop(title: string, description: string, actions = ""): string {
  const actionHtml = actions ? `\n      <div class="actions">${actions}</div>` : "";
  return `<div class="page-top">
      <h1>${escape(title)}</h1>
      <p>${escape(description)}</p>${actionHtml}
    </div>`;
}

function renderHome(): string {
  const shortcuts = [
    ["04–06", "Use AI Agents", "use", "prompting"],
    ["07–08 · 10", "Model Engineering", "models", "pretraining"],
    ["09–10 · 14", "GPUs & Inference", "gpu", "gpus"],
    ["11–14", "Build Agentic AI", "build", "rag"],
  ];
  const stripHtml = shortcuts.map(([numbers, label, track, slug]) =>
    `<a href="learning.html?track=${track}#${slug}"><small>Stages ${numbers}</small><strong>${escape(label)} ↗</strong></a>`,
  ).join("");
  return `<section class="hero" aria-labelledby="home-title">
      <div>
        <h1 id="home-title">AI Engineering Roadmap</h1>
        <p>A practical course on using coding agents, building AI systems, training models, and running them on GPUs. Start with basic Python and Git.</p>
        <div class="actions">
          <a class="button" href="learning.html#architecture">Start the learning path <span aria-hidden="true">→</span></a>
          <a class="button secondary" href="branches.html">Explore branches</a>
        </div>
      </div>
      <figure class="hero-picture">
        <img src="assets/ai-board.webp" width="1400" height="933" fetchpriority="high" alt="Close-up of a processor mounted on a green circuit board">
      </figure>
    </section>
    <nav class="path-strip" aria-label="Topic shortcuts">${stripHtml}</nav>
    <section class="home-directory" aria-labelledby="directory-title">
      <h2 class="section-title" id="directory-title">Explore the roadmap</h2>
      <div class="grids">
        <article class="card direct">
          <div class="card-top"><h3><a href="learning.html">Learning Path</a></h3><span class="card-arrow" aria-hidden="true">↗</span></div>
          <p>Follow 14 stages from whole-system architecture through models, agents, GPUs, and deployment.</p>
          <div class="card-end"><a href="specializations.html">See specializations →</a></div>
        </article>
        <article class="card direct">
          <div class="card-top"><h3><a href="projects.html">Projects</a></h3><span class="card-arrow" aria-hidden="true">↗</span></div>
          <p>Find optional portfolio briefs and a capstone with clear criteria for what to measure and report.</p>
          <div class="card-end"><a href="projects.html#capstone">Explore the capstone →</a></div>
        </article>
        <article class="card direct">
          <div class="card-top"><h3><a href="library.html">Library</a></h3><span class="card-arrow" aria-hidden="true">↗</span></div>
          <p>Browse first-party docs, courses, papers, and engineering case studies by topic.</p>
          <div class="card-end actions"><a href="library.html?kind=Course#catalog">Browse free courses →</a><a href="branches.html">Branch map</a></div>
        </article>
      </div>
    </section>`;
}

function renderStage(stage: Stage, index: number): string {
  const number = index + 1;
  const lessons = stage.lessons.map(([title, copy], lessonIndex) =>
    `<section class="lesson" id="${stage.slug}-lesson-${lessonIndex + 1}"><h3>${escape(title)}</h3><p>${escape(copy)}</p></section>`,
  ).join("");
  const flow = stage.flow.map(node => `<b>${escape(node)}</b>`).join('<span aria-hidden="true">→</span>');
  const sources = stage.sources.map(key => external(key)).join(" · ");
  const [question, answer] = stage.check;
  const [exampleTitle, exampleCopy] = EXAMPLES[stage.slug];
  const previousStage = STAGES[index - 1];
  const nextStage = STAGES[index + 1];
  const previous = previousStage ? link("← Previous stage", `#${previousStage.slug}`) : "";
  const following = nextStage ? link("Next stage →", `#${nextStage.slug}`) : link("Explore projects →", "projects.html");
  const toolGuides = stage.slug === "coding-agents"
    ? `\n        <p>${link("Open the coding agent guides →", "tool-guides.html")}</p>`
    : "";
  const openAttr = index === 0 ? " open" : "";
  return `<details class="stage" id="${stage.slug}" data-tracks="${stage.tracks.join(" ")}"${openAttr}>
      <summary>
        <span class="stage-number">${stageNumber(number)}</span>
        <span><strong>${escape(stage.title)}</strong><small>${escape(stage.description)} · ${stage.minutes} min read</small></span>
      </summary>
      <div class="stage-body">
        <div class="stage-flow" role="group" aria-label="Concept sequence">${flow}</div>
        ${lessons}
        <section class="callout example" id="${stage.slug}-example">
          <h4>${escape(exampleTitle)}</h4><p>${escape(exampleCopy)}</p>
        </section>
        <details class="self-check">
          <summary>${escape(question)}</summary>
          <p>${escape(answer)}</p>
        </details>${toolGuides}
        <p><strong>Study next</strong> · ${external(stage.study)}</p>
        <p><strong>Further reading</strong> · ${sources}</p>
        <div class="stage-foot">
          <label hidden><input type="checkbox"> Mark stage complete</label>
          <nav class="actions" aria-label="Stage ${number} navigation">${previous}${following}</nav>
        </div>
      </div>
    </details>`;
}

function renderLearning(): string {
  const index = STAGES.map((stage, position) =>
    `<a href="#${stage.slug}" data-stage-link="${stage.slug}"><span>${stageNumber(position + 1)}</span>${escape(stage.title)}</a>`,
  ).join("");
  const filterOptions = [{ key: "all", title: "All stages" }, ...TRACKS];
  const filters = filterOptions.map(({ key, title }) =>
    `<button type="button" data-track-filter="${key}" aria-pressed="false">${escape(title)}</button>`,
  ).join("");
  const renderedStages = STAGES.map(renderStage).join("");
  return `${subnav(COURSE_NAV, "learning.html", "Curriculum")}
    ${pageTop("Learning Path", "Start with the whole system. Follow the stages in order or filter by the part of AI you want to understand.")}
    <div class="course">
      <aside class="stage-aside" aria-label="Stage index">
        <h2>Learning stages</h2>
        <div class="progress-box" hidden>
          <progress id="stage-progress" max="${STAGES.length}" value="0" aria-label="Overall course progress"></progress>
          <span id="progress-text" role="status"></span>
        </div>
        <nav aria-label="Learning stages">${index}</nav>
      </aside>
      <div>
        <section class="callout" aria-label="Prerequisites">
          <h3>Before you start</h3>
          <p>Read the course with basic Python and Git. Hardware examples include recorded GPU results so you can follow the performance discussions on any computer.</p>
        </section>
        <div class="filters" id="stage-filters" role="group" aria-label="Filter by specialization" hidden>${filters}</div>
        <p class="meta neutral" id="stage-count" role="status" hidden></p>
        <p class="mobile-progress progress-box" id="mobile-progress" role="status" hidden></p>
        <div class="stages block">
          ${renderedStages}
        </div>
      </div>
    </div>`;
}

function renderSpecializations(): string {
  const starts: Record<TrackKey, string> = { use: "prompting", build: "rag", models: "pretraining", gpu: "gpus" };
  const topics = TRACKS.map(({ key, title, numbers, note, project }) => `<article class="card">
        <p class="meta">Stages ${numbers}</p>
        <h3>${escape(title)}</h3>
        <p>${escape(note)}</p>
        <div class="card-end actions">
          ${link("Open stages →", `learning.html?track=${key}#${starts[key]}`)}
          ${link("Project brief", `projects.html#${project}`)}
          ${catalogLink("Sources", key)}
        </div>
      </article>`).join("");
  return `${subnav(COURSE_NAV, "specializations.html", "Curriculum")}
    ${pageTop("Specializations", "Read stages 01–03 first, then follow a route based on what you want to do with AI.")}
    <section class="grids two" aria-label="Specialization routes">${topics}</section>`;
}

function renderProjects(): string {
  const projects = PROJECTS.map(({ slug, category, title, note, prereq, stage, evidence }) => `<article class="card" id="${slug}">
        <p class="meta">${escape(category)}</p>
        <h3>${escape(title)}</h3>
        <p>${escape(note)}</p>
        <p><strong>Evidence</strong> · ${escape(evidence)}</p>
        <div class="card-end actions">${stageLink(stage, prereq)}
        ${slug === "gpu-profile" ? external("recorded-gpu", "Read the recorded GPU benchmark ↗") : ""}</div>
      </article>`).join("");
  return `${pageTop("Projects", "Optional portfolio projects for readers who want to turn a topic into a repeatable comparison.")}
    <nav class="subnav" aria-label="Project sections">
      <a href="#project-ideas">Project ideas</a><a href="#gpu-profile">GPU project</a><a href="#capstone">Research capstone</a><a href="#portfolio-examples">Portfolio examples</a>
    </nav>
    <section class="block" id="project-ideas" aria-labelledby="ideas-title">
      <h2 class="section-title" id="ideas-title">Project ideas</h2>
      <div class="project-list">${projects}</div>
    </section>
    <section class="block callout" id="capstone" aria-labelledby="capstone-title">
      <h2 id="capstone-title">Research capstone</h2>
      <p>Take a working baseline from one specialization and test a change someone else can reproduce.</p>
      <ol class="plain-list">
        <li><strong>Study.</strong> Form a testable question, read the closest work, and decide the conditions and metrics before comparing results.</li>
        <li><strong>Compare.</strong> Run the baseline and one change on the same held-out inputs. Explain how you handled variation and report representative failures.</li>
        <li><strong>Publish.</strong> Record versions, data sources, commands, results, and what the evidence supports. Include an architecture diagram and a repeatable evaluation.</li>
      </ol>
    </section>
    <section class="block" id="portfolio-examples" aria-labelledby="portfolio-title">
      <h2 class="section-title" id="portfolio-title">Portfolio examples</h2>
      <div class="grids two">
        <article class="card"><h3>${external("recorded-gpu")}</h3><p>Look at how the report identifies its hardware, model, input and output lengths, and comparison workload.</p></article>
        <article class="card"><h3>${external("rag-paper")}</h3><p>Look at how the authors define baselines and compare retrieval plus generation across tasks.</p></article>
      </div>
    </section>`;
}

function optionGroup(name: string, label: string, options: readonly (readonly [string, string])[], placeholder: string): string {
  const choices = options.map(([key, text]) => `<option value="${escape(key)}">${escape(text)}</option>`).join("");
  return `<label>${escape(label)}<select name="${name}"><option value="">${escape(placeholder)}</option>${choices}</select></label>`;
}

function renderLibrary(): string {
  const branchNames = BRANCHES.map(({ slug, title }) => [slug, title] as const);
  const branchTitles = Object.fromEntries(branchNames);
  const publishers = [...new Set(SOURCES.map(source => source.publisher))]
    .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  const kinds = [...new Set(SOURCES.map(source => source.kind))].sort();
  const courses = SOURCES.filter(source => source.kind === "Course");
  const references = SOURCES.filter(source => source.kind !== "Course");
  const results = [...courses, ...references].map(source => `<article class="source-row" data-source data-branch="${source.branch}" data-publisher="${escape(source.publisher)}" data-kind="${source.kind}">
          <h3>${external(source.key)}</h3>
          <span class="meta">${escape(source.publisher)} · ${source.kind}</span>
          <p>${escape(source.note)} <span class="meta neutral">${escape(branchTitles[source.branch])}</span></p>
        </article>`).join("");
  return `${subnav(LIBRARY_NAV, "library.html", "Library pages")}
    ${pageTop("Source Catalog", "Find free university and company courses alongside official documentation, papers, and engineering guides. Optional API or GPU exercises may have usage costs.", '<a class="button" href="library.html?kind=Course#catalog">Browse free courses →</a>')}
    <div id="catalog">
      <form class="source-controls" id="source-filters" hidden>
        <label>Search<input type="search" name="query" placeholder="Try CUDA, Codex, or evaluation"></label>
        ${optionGroup("branch", "Branch", branchNames, "All branches")}
        ${optionGroup("publisher", "Publisher", publishers.map(value => [value, value]), "All publishers")}
        ${optionGroup("kind", "Resource type", kinds.map(value => [value, value]), "All resource types")}
      </form>
      <p class="meta neutral" id="source-count" role="status" hidden></p>
      <p id="source-empty" hidden>No sources match those filters.</p>
      <div class="references block">${results}</div>
    </div>`;
}

function renderBranches(): string {
  const sections = BRANCHES.map(({ slug, title, note, stage }) => `<article class="card" id="${slug}">
        <h3>${escape(title)}</h3>
        <p>${escape(note)}</p>
        <div class="card-end actions">
          ${stageLink(stage, "Start reading →")}
          ${catalogLink("Browse sources", slug)}
        </div>
      </article>`).join("");
  return `${subnav(LIBRARY_NAV, "branches.html", "Library pages")}
    ${pageTop("Branch Map", "Explore six practical areas of AI. Each branch leads to a starting lesson and a focused group of references.")}
    <section class="grids" aria-label="AI branches">${sections}</section>`;
}

function renderShowcases(): string {
  const sections = SHOWCASES.map(({ category, title, note, source, stage }) => `<article class="card">
        <p class="meta">${escape(category)}</p>
        <h3>${escape(title)}</h3>
        <p>${escape(note)}</p>
        <div class="card-end actions">${external(source, "Open the example ↗")}${stageLink(stage, "Related stage")}</div>
      </article>`).join("");
  return `${subnav(LIBRARY_NAV, "in-action.html", "Library pages")}
    ${pageTop("AI Systems in Action", "Follow real tool workflows, research implementations, and measured serving results.")}
    <section class="grids two" aria-label="Examples">${sections}</section>`;
}

function renderGuides(): string {
  return `${subnav(LIBRARY_NAV, "tool-guides.html", "Library pages")}
    ${pageTop("Coding Agent Guides", "Use the same review process for Codex and Claude Code. The vendor links cover installation and current command or permission behavior.")}
    <div class="grids two">
      <article class="card" id="codex">
        <h3>Codex</h3>
        <ol class="plain-list">
          <li>Open Codex for the repository using the official CLI guide.</li>
          <li>Record repository conventions and test commands in <code>AGENTS.md</code>.</li>
          <li>Describe the issue, allowed changes, and acceptance criteria. Review the proposed work with the diff and run the relevant checks.</li>
        </ol>
        <div class="card-end actions">${external("codex-cli")}${external("agents-md", "AGENTS.md guide")}</div>
      </article>
      <article class="card" id="claude-code">
        <h3>Claude Code</h3>
        <ol class="plain-list">
          <li>Open Claude Code for the repository using the official quickstart.</li>
          <li>Put durable repository guidance in <code>CLAUDE.md</code>.</li>
          <li>Supply the same issue and acceptance criteria. Review file changes and independently confirm the tests.</li>
        </ol>
        <div class="card-end actions">${external("claude-code")}${external("claude-memory", "Project instructions")}</div>
      </article>
    </div>
    <div class="callout block">
      <h3>Compare the workflow</h3>
      <p>Use a contained issue, a clean baseline, identical inputs, and the same tests. Capture the information the agent asked for and the changes you had to correct.</p>
      <p>${stageLink("coding-agents", "Read the coding agents stage →")}</p>
    </div>`;
}

const pages = [
  ["index.html", TITLE, "A practical AI course for developers, covering agents, models, and GPUs.", renderHome, "", true],
  ["learning.html", "Learning Path", "Follow 14 stages in practical AI engineering.", renderLearning, "learning.html", false],
  ["specializations.html", "Specializations", "Choose a route through the AI Engineering Roadmap.", renderSpecializations, "learning.html", false],
  ["projects.html", "Projects", "Optional portfolio projects and an AI research capstone.", renderProjects, "projects.html", false],
  ["library.html", "Source Catalog", "Find first-party AI documentation, papers, and courses.", renderLibrary, "library.html", false],
  ["branches.html", "Branch Map", "Explore six practical branches of AI engineering.", renderBranches, "library.html", false],
  ["in-action.html", "AI Systems in Action", "Explore examples of practical AI systems.", renderShowcases, "library.html", false],
  ["tool-guides.html", "Coding Agent Guides", "Walk through Codex and Claude Code workflows.", renderGuides, "library.html", false],
] as const;

const root = new URL("../", import.meta.url);

for (const [filename, title, description, render, primary, home] of pages) {
  writeFileSync(new URL(filename, root), page(title, description, render(), primary, home), "utf8");
}
