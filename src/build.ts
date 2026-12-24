import { readFileSync, writeFileSync } from "node:fs";
import { BRANCHES, EXAMPLES, PROJECTS, SHOWCASES, SOURCES, STAGES, TRACKS } from "./content.js";
import type { BranchKey, Stage, TrackKey } from "./content.js";
import { READINESS, STUDY, STUDY_LOG, STUDY_LOOP } from "./study.js";
import type { StageStudy } from "./study.js";

type NavigationEntry = readonly [label: string, href: string];

const TITLE = "AI Engineering Roadmap";
const REPOSITORY = "https://github.com/sctalent/AI-roadmap";
const root = new URL("../", import.meta.url);
const sourceByKey = new Map(SOURCES.map(source => [source.key, source]));
const stageBySlug = new Map(STAGES.map((stage, index) => [stage.slug, { number: index + 1, stage }]));
const NAVIGATION: readonly NavigationEntry[] = [
  ["Learning Path", "learning.html"],
  ["Practice", "practice.html"],
  ["Projects", "projects.html"],
  ["Library", "library.html"],
];
const COURSE_NAV: readonly NavigationEntry[] = [
  ["Learning Path", "learning.html"],
  ["Specializations", "specializations.html"],
  ["Study Plan", "study-plan.html"],
];
const PRACTICE_NAV: readonly NavigationEntry[] = [
  ["Labs", "practice.html"],
  ["Review Cards", "review.html"],
  ["Glossary", "glossary.html"],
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

function studyFor(stage: Stage): StageStudy {
  const study = STUDY[stage.slug];
  if (!study) throw new Error(`Missing study material: ${stage.slug}`);
  return study;
}

const CORE = STAGES.filter(stage => TRACKS.every(({ key }) => stage.tracks.includes(key)));

function focusStages(track: TrackKey): Stage[] {
  return STAGES.filter(stage => stage.tracks.includes(track) && !CORE.includes(stage));
}

/** Compact stage numbers, such as "04–06, 14–15". */
function stageRanges(stages: readonly Stage[]): string {
  const ranges: [first: number, last: number][] = [];
  for (const stage of stages) {
    const number = STAGES.indexOf(stage) + 1;
    const current = ranges.at(-1);
    if (current && number === current[1] + 1) current[1] = number;
    else ranges.push([number, number]);
  }
  return ranges
    .map(([first, last]) => first === last ? stageNumber(first) : `${stageNumber(first)}–${stageNumber(last)}`)
    .join(", ");
}

/** Reading time at an unhurried study pace of 120 words per minute. */
function readingMinutes(stage: Stage): number {
  const { outcomes, deeper, exercises, checks } = studyFor(stage);
  const text = [outcomes, ...stage.lessons, EXAMPLES[stage.slug], ...deeper, ...exercises, stage.check, ...checks].flat().join(" ");
  return Math.ceil(text.split(/\s+/).length / 120);
}

function codeBlock(code: string, copyLabel: string): string {
  return `<pre data-copy="${escape(copyLabel)}" tabindex="0"><code>${escape(code)}</code></pre>`;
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
  const shortcuts: readonly (readonly [string, TrackKey])[] = [
    ["Use AI Agents", "use"],
    ["Model Engineering", "models"],
    ["GPUs & Inference", "gpu"],
    ["Build Agentic AI", "build"],
  ];
  const stripHtml = shortcuts.map(([label, track]) => {
    const stages = focusStages(track);
    return `<a href="learning.html?track=${track}#${stages[0].slug}"><small>Stages ${stageRanges(stages)}</small><strong>${escape(label)} ↗</strong></a>`;
  }).join("");
  return `<section class="hero" aria-labelledby="home-title">
      <div>
        <h1 id="home-title">AI Engineering Roadmap</h1>
        <p>A practical course on using coding agents, building AI systems, training models, and running them on GPUs. Start with basic Python and Git.</p>
        <div class="actions">
          <a class="button" href="learning.html#architecture">Start the learning path <span aria-hidden="true">→</span></a>
          <a class="button secondary" href="study-plan.html">Plan your study</a>
        </div>
      </div>
      <figure class="hero-picture">
        <img src="assets/ai-board.webp" width="1400" height="933" fetchpriority="high" alt="Close-up of a processor mounted on a green circuit board">
      </figure>
    </section>
    <nav class="path-strip" aria-label="Topic shortcuts">${stripHtml}</nav>
    <section class="home-directory" aria-labelledby="directory-title">
      <h2 class="section-title" id="directory-title">Explore the roadmap</h2>
      <div class="grids two">
        <article class="card direct">
          <div class="card-top"><h3><a href="learning.html">Learning Path</a></h3><span class="card-arrow" aria-hidden="true">↗</span></div>
          <p>Follow ${STAGES.length} stages from whole-system architecture through models, agents, GPUs, security, and deployment.</p>
          <div class="card-end"><a href="specializations.html">See specializations →</a></div>
        </article>
        <article class="card direct">
          <div class="card-top"><h3><a href="practice.html">Practice</a></h3><span class="card-arrow" aria-hidden="true">↗</span></div>
          <p>Do one Python lab per stage with automatic checks. No API key, GPU, or extra packages needed.</p>
          <div class="card-end actions"><a href="review.html">Review cards →</a><a href="glossary.html">Glossary</a></div>
        </article>
        <article class="card direct">
          <div class="card-top"><h3><a href="projects.html">Projects</a></h3><span class="card-arrow" aria-hidden="true">↗</span></div>
          <p>Follow step-by-step portfolio briefs and a capstone with a rubric for scoring your own work.</p>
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
  const study = studyFor(stage);
  const renderLesson = ([title, copy]: readonly [string, string], id: string) =>
    `<section class="lesson" id="${stage.slug}-${id}"><h3>${escape(title)}</h3><p>${escape(copy)}</p></section>`;
  const lessons = stage.lessons.map((lesson, position) => renderLesson(lesson, `lesson-${position + 1}`)).join("");
  const deeper = study.deeper.map((lesson, position) => renderLesson(lesson, `deeper-${position + 1}`)).join("");
  const reveal = ([question, answer]: readonly [string, string]) =>
    `<details class="self-check"><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`;
  const outcomes = study.outcomes.map(outcome => `<li>${escape(outcome)}</li>`).join("");
  const exercises = study.exercises.map(reveal).join("");
  const checks = [stage.check, ...study.checks].map(reveal).join("");
  const terms = study.terms.map(([term, meaning]) => `<dt>${escape(term)}</dt><dd>${escape(meaning)}</dd>`).join("");
  const flow = stage.flow.map(node => `<b>${escape(node)}</b>`).join('<span aria-hidden="true">→</span>');
  const sources = stage.sources.map(key => external(key)).join(" · ");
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
        <span><strong>${escape(stage.title)}</strong><small>${escape(stage.description)} · ${readingMinutes(stage)} min read · ${study.lab.minutes} min lab</small></span>
      </summary>
      <div class="stage-body">
        <section class="outcomes" aria-label="Learning outcomes">
          <h3>After this stage you can</h3>
          <ul class="plain-list">${outcomes}</ul>
        </section>
        <div class="stage-flow" role="group" aria-label="Concept sequence">${flow}</div>
        ${lessons}
        <section class="callout example" id="${stage.slug}-example">
          <h4>${escape(exampleTitle)}</h4><p>${escape(exampleCopy)}</p>
        </section>
        ${deeper}
        <section class="callout lab" id="${stage.slug}-lab">
          <p class="meta">Lab · about ${study.lab.minutes} minutes</p>
          <h3>${escape(study.lab.title)}</h3>
          <p>${escape(study.lab.goal)}</p>
          <p>${link("Open the lab →", `practice.html#lab-${stage.slug}`)}</p>
        </section>
        <section id="${stage.slug}-exercises">
          <h3>Exercises</h3>
          <p>Write your answer down before you open the solution.</p>
          ${exercises}
        </section>
        <section id="${stage.slug}-checks">
          <h3>Check yourself</h3>
          ${checks}
        </section>
        <details class="self-check terms"><summary>Key terms</summary><dl>${terms}</dl></details>${toolGuides}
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
          <p>You need basic Python and Git. ${link("Check whether you are ready", "study-plan.html#ready")} and choose a pace. Every lab runs on an ordinary computer, and the GPU lessons include recorded results.</p>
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
  const topics = TRACKS.map(({ key, title, note, project }) => `<article class="card">
        <p class="meta">Stages ${stageRanges(focusStages(key))}</p>
        <h3>${escape(title)}</h3>
        <p>${escape(note)}</p>
        <div class="card-end actions">
          ${link("Open stages →", `learning.html?track=${key}#${focusStages(key)[0].slug}`)}
          ${link("Project brief", `projects.html#${project}`)}
          ${catalogLink("Sources", key)}
        </div>
      </article>`).join("");
  return `${subnav(COURSE_NAV, "specializations.html", "Curriculum")}
    ${pageTop("Specializations", `Read stages ${stageRanges(CORE)} first, then follow a route based on what you want to do with AI.`, link("See the weekly plan →", "study-plan.html#weeks"))}
    <section class="grids two" aria-label="Specialization routes">${topics}</section>`;
}

const RUBRIC: readonly (readonly [criterion: string, notYet: string, solid: string, strong: string])[] = [
  ["Question", "The goal is to try a tool.", "One question that a measurement can answer.", "The question names the result that would change your decision."],
  ["Comparison", "No baseline.", "A baseline and one change on the same held-out cases.", "Also reports sample size and uncertainty."],
  ["Failures", "Only successful examples.", "Shows failures and the component that caused them.", "Groups failures by cause and tests a fix for the largest group."],
  ["Reproducibility", "Works on your computer.", "Versions, data, and commands are recorded.", "Someone else has repeated it from your notes."],
  ["Limits", "Claims more than was measured.", "Says what the evidence does not show.", "Names the next experiment and why it matters."],
];

function renderProjects(): string {
  const projects = PROJECTS.map(({ slug, category, title, note, stage, steps, evidence }) => `<article class="card" id="${slug}">
        <p class="meta">${escape(category)}</p>
        <h3>${escape(title)}</h3>
        <p>${escape(note)}</p>
        <h4>Steps</h4>
        <ol class="plain-list">${steps.map(step => `<li>${escape(step)}</li>`).join("")}</ol>
        <p><strong>Evidence</strong> · ${escape(evidence)}</p>
        <div class="card-end actions">${stageLink(stage)}
        ${slug === "gpu-profile" ? external("recorded-gpu", "Read the recorded GPU benchmark ↗") : ""}</div>
      </article>`).join("");
  const rubric = RUBRIC.map(([criterion, ...levels]) =>
    `<tr><th scope="row">${escape(criterion)}</th>${levels.map(level => `<td>${escape(level)}</td>`).join("")}</tr>`,
  ).join("");
  return `${pageTop("Projects", "Optional portfolio projects for readers who want to turn a topic into a repeatable comparison.")}
    <nav class="subnav" aria-label="Project sections">
      <a href="#project-ideas">Project ideas</a><a href="#gpu-profile">GPU project</a><a href="#capstone">Research capstone</a><a href="#rubric">Rubric</a><a href="#portfolio-examples">Portfolio examples</a>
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
    <section class="block" id="rubric" aria-labelledby="rubric-title">
      <h2 class="section-title" id="rubric-title">Score your own work</h2>
      <p>Score each row from 0 to 2 before you share a project. Improve any row that scores 0, however good the rest is.</p>
      <div class="table-scroll" tabindex="0" role="region" aria-labelledby="rubric-title"><table>
        <thead><tr><th scope="col">Criterion</th><th scope="col">0 · Not yet</th><th scope="col">1 · Solid</th><th scope="col">2 · Strong</th></tr></thead>
        <tbody>${rubric}</tbody>
      </table></div>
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

function readLab(path: string): string {
  return readFileSync(new URL(`labs/${path}`, root), "utf8").trimEnd();
}

function renderPractice(): string {
  const labs = STAGES.map((stage, index) => {
    const { lab } = studyFor(stage);
    const filename = `${stage.slug.replaceAll("-", "_")}.py`;
    return `<article class="card lab-card" id="lab-${stage.slug}" data-lab="${stage.slug}">
        <p class="meta">Lab ${stageNumber(index + 1)} · about ${lab.minutes} minutes</p>
        <h3>${escape(lab.title)}</h3>
        <p>${escape(lab.goal)}</p>
        <p>Edit <code>labs/${filename}</code>, then run:</p>
        ${codeBlock(`python3 labs/check.py ${stage.slug}`, "Copy command")}
        <details class="self-check"><summary>Starter code</summary>${codeBlock(readLab(filename), "Copy code")}</details>
        <details class="self-check"><summary>Reference solution (try the lab first)</summary>${codeBlock(readLab(`solutions/${filename}`), "Copy code")}</details>
        <p><strong>Go further</strong> · ${escape(lab.stretch)}</p>
        <div class="stage-foot">
          <label hidden><input type="checkbox"> All checks pass</label>
          ${stageLink(stage.slug)}
        </div>
      </article>`;
  }).join("");
  return `${subnav(PRACTICE_NAV, "practice.html", "Practice pages")}
    ${pageTop("Labs", "Build a small working version of the main idea in every stage. Automatic checks tell you what is still missing.")}
    <section class="callout" aria-labelledby="setup-title">
      <h2 class="small-title" id="setup-title">Set up once</h2>
      <p>You need Git and Python 3.10 or later. The labs use only the standard library, so there is nothing to install and no API key or GPU is needed.</p>
      ${codeBlock(`git clone ${REPOSITORY}.git\ncd AI-roadmap\npython3 labs/check.py`, "Copy commands")}
      <p>The last command lists all labs and shows how many checks pass. A check reports PASS, FAIL with the expected and actual value, or TODO for a function you have not written yet. On Windows, use <code>py</code> instead of <code>python3</code>.</p>
    </section>
    <div class="progress-box lab-progress" hidden>
      <progress id="lab-progress" max="${STAGES.length}" value="0" aria-label="Labs finished"></progress>
      <span id="lab-progress-text" role="status"></span>
    </div>
    <section class="project-list block" aria-label="Labs">${labs}</section>`;
}

function renderReview(): string {
  // Card IDs are saved in the browser. Append new questions to a stage instead of reordering them.
  const cards = STAGES.flatMap(stage => {
    const study = studyFor(stage);
    const questions = [stage.check, ...study.checks].map(([front, back], index) => ({ id: `${stage.slug}:q${index + 1}`, front, back }));
    const terms = study.terms.map(([term, back]) => ({ id: `${stage.slug}:${term}`, front: `What does this mean? ${term}`, back }));
    return [...questions, ...terms].map(({ id, front, back }) =>
      `<details class="card flashcard" data-card="${escape(id)}" data-stage="${stage.slug}">
        <summary>${escape(front)}</summary>
        <p>${escape(back)}</p>
        <p>${stageLink(stage.slug)}</p>
      </details>`);
  }).join("");
  const options = STAGES.map((stage, index) =>
    `<option value="${stage.slug}">${stageNumber(index + 1)} · ${escape(stage.title)}</option>`).join("");
  return `${subnav(PRACTICE_NAV, "review.html", "Practice pages")}
    ${pageTop("Review Cards", "Answer from memory, then check. Cards you know come back after 1, 3, 7, 14, and 30 days. Cards you miss come back in the same session.")}
    <section class="review" id="review" hidden>
      <div class="source-controls review-controls">
        <label>Cards from<select id="review-scope">
          <option value="completed">Stages I marked complete</option>
          <option value="all">All stages</option>
          ${options}
        </select></label>
      </div>
      <p class="meta neutral" id="review-status" role="status"></p>
      <div id="review-card"></div>
      <div class="actions" id="review-actions">
        <button class="button" type="button" id="review-show">Show answer</button>
        <button class="button secondary" type="button" id="review-again" hidden>Show again soon</button>
        <button class="button" type="button" id="review-good" hidden>I knew it</button>
      </div>
    </section>
    <h2 class="section-title block">All cards</h2>
    <div class="references" id="cards">${cards}</div>`;
}

function renderGlossary(): string {
  const entries = STAGES
    .flatMap(stage => studyFor(stage).terms.map(([term, meaning]) => ({ term, meaning, stage })))
    .sort((a, b) => a.term.toLowerCase().localeCompare(b.term.toLowerCase(), "en"));
  const duplicate = entries.find(({ term }, index) => entries[index - 1]?.term === term);
  if (duplicate) throw new Error(`Glossary term defined twice: ${duplicate.term}`);
  const rows = entries.map(({ term, meaning, stage }) =>
    `<div class="source-row" data-term><dt>${escape(term)}</dt><dd>${escape(meaning)} ${stageLink(stage.slug)}</dd></div>`).join("");
  return `${subnav(PRACTICE_NAV, "glossary.html", "Practice pages")}
    ${pageTop("Glossary", `Look up ${entries.length} terms in plain language. Each one links to the stage that explains it.`)}
    <form class="source-controls glossary-controls" id="term-filter" hidden>
      <label>Search<input type="search" name="query" placeholder="Try cache, recall, or injection"></label>
    </form>
    <p class="meta neutral" id="term-count" role="status" hidden></p>
    <dl class="references glossary">${rows}</dl>`;
}

function renderStudyPlan(): string {
  const readiness = READINESS.map(({ skill, link: [label, href] }) => `<li>${escape(skill)} If not: ${link(label, href)}.</li>`).join("");
  const loop = STUDY_LOOP.map(([title, copy]) => `<li><strong>${escape(title)}.</strong> ${escape(copy)}</li>`).join("");
  const routes = TRACKS.map(track => ({ ...track, stages: focusStages(track.key) }));
  const firstProjectWeek = CORE.length + Math.max(...routes.map(route => route.stages.length)) + 1;
  const coreRows = CORE.map((stage, index) =>
    `<tr><th scope="row">${index + 1}</th><td colspan="${routes.length}">${stageLink(stage.slug)}</td></tr>`).join("");
  const routeRows = Array.from({ length: firstProjectWeek - CORE.length - 1 }, (_, week) => {
    const cells = routes.map(({ stages, project }) => {
      if (stages[week]) return `<td>${stageLink(stages[week].slug)}</td>`;
      return `<td>${week === stages.length ? link("Start the project", `projects.html#${project}`) : "Project"}</td>`;
    }).join("");
    return `<tr><th scope="row">${CORE.length + week + 1}</th>${cells}</tr>`;
  }).join("");
  const headings = routes.map(({ title }) => `<th scope="col">${escape(title)}</th>`).join("");
  return `${subnav(COURSE_NAV, "study-plan.html", "Curriculum")}
    ${pageTop("Study Plan", "Check that you are ready, choose a route, and follow the same short routine every week.")}
    <section class="callout" id="ready" aria-labelledby="ready-title">
      <h2 class="small-title" id="ready-title">Are you ready to start?</h2>
      <p>You should be able to do these four things without help. If one is hard, spend a few days on the linked chapters first.</p>
      <ul class="plain-list">${readiness}</ul>
    </section>
    <section class="block" id="routine" aria-labelledby="routine-title">
      <h2 class="section-title" id="routine-title">How to study a stage</h2>
      <ol class="plain-list">${loop}</ol>
      <p>The routine relies on self-testing and on spreading study over time. A ${link("review of ten study techniques", "https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html")} rated those two highest and rereading among the lowest.</p>
      <p class="actions">${link("Open the labs →", "practice.html")}${link("Open the review cards →", "review.html")}</p>
    </section>
    <section class="block" id="weeks" aria-labelledby="weeks-title">
      <h2 class="section-title" id="weeks-title">Weekly plan</h2>
      <p>The plan covers one stage a week at about four to six hours: one session to read, one for the lab, one for exercises and further reading, and ten minutes of review cards on most days. Go slower whenever a lab does not pass yet.</p>
      <div class="table-scroll" tabindex="0" role="region" aria-labelledby="weeks-title"><table>
        <thead><tr><th scope="col">Week</th>${headings}</tr></thead>
        <tbody>${coreRows}${routeRows}
          <tr><th scope="row">${firstProjectWeek}–${firstProjectWeek + 1}</th><td colspan="${routes.length}">Finish your project and score it with the ${link("rubric", "projects.html#rubric")}</td></tr>
          <tr><th scope="row">After that</th><td colspan="${routes.length}">Start a second route, or the ${link("research capstone", "projects.html#capstone")}</td></tr>
        </tbody>
      </table></div>
    </section>
    <section class="block" id="log" aria-labelledby="log-title">
      <h2 class="section-title" id="log-title">Study log</h2>
      <p>Copy this into a file each week. Writing down what you got wrong shows you what to review.</p>
      ${codeBlock(STUDY_LOG.trimEnd(), "Copy template")}
    </section>`;
}

const pages = [
  ["index.html", TITLE, "A practical AI course for developers, covering agents, models, and GPUs.", renderHome, "", true],
  ["learning.html", "Learning Path", `Follow ${STAGES.length} stages in practical AI engineering.`, renderLearning, "learning.html", false],
  ["specializations.html", "Specializations", "Choose a route through the AI Engineering Roadmap.", renderSpecializations, "learning.html", false],
  ["study-plan.html", "Study Plan", "Check your readiness, choose a route, and follow a weekly study routine.", renderStudyPlan, "learning.html", false],
  ["practice.html", "Labs", "Practice every stage with a small Python lab and automatic checks.", renderPractice, "practice.html", false],
  ["review.html", "Review Cards", "Review the course from memory with spaced repetition.", renderReview, "practice.html", false],
  ["glossary.html", "Glossary", "Plain-language definitions of AI engineering terms.", renderGlossary, "practice.html", false],
  ["projects.html", "Projects", "Optional portfolio projects and an AI research capstone.", renderProjects, "projects.html", false],
  ["library.html", "Source Catalog", "Find first-party AI documentation, papers, and courses.", renderLibrary, "library.html", false],
  ["branches.html", "Branch Map", "Explore six practical branches of AI engineering.", renderBranches, "library.html", false],
  ["in-action.html", "AI Systems in Action", "Explore examples of practical AI systems.", renderShowcases, "library.html", false],
  ["tool-guides.html", "Coding Agent Guides", "Walk through Codex and Claude Code workflows.", renderGuides, "library.html", false],
] as const;

for (const [filename, title, description, render, primary, home] of pages) {
  writeFileSync(new URL(filename, root), page(title, description, render(), primary, home), "utf8");
}
