"""Render the static GitHub Pages site from the editorial content."""

from html import escape
from pathlib import Path
from urllib.parse import urlencode

from content import BRANCHES, EXAMPLES, PROJECTS, SHOWCASES, SOURCES, STAGES, TRACKS


ROOT = Path(__file__).resolve().parents[1]
TITLE = "AI Engineering Roadmap"
SOURCE_BY_KEY = {source.key: source for source in SOURCES}
STAGE_BY_SLUG = {stage.slug: (number, stage) for number, stage in enumerate(STAGES, 1)}
NAVIGATION = (
    ("Learning Path", "learning.html"),
    ("Projects", "projects.html"),
    ("Library", "library.html"),
)
COURSE_NAV = (
    ("Learning Path", "learning.html"),
    ("Specializations", "specializations.html"),
)
LIBRARY_NAV = (
    ("Source Catalog", "library.html"),
    ("Branch Map", "branches.html"),
    ("AI Systems in Action", "in-action.html"),
    ("Coding Agent Guides", "tool-guides.html"),
)


def link(label, href, classes="", current=False):
    style = f' class="{escape(classes)}"' if classes else ""
    active = ' aria-current="page"' if current else ""
    return f'<a href="{escape(href)}"{style}{active}>{escape(label)}</a>'


def nav_links(entries, active):
    return "".join(link(label, href, current=href == active) for label, href in entries)


def subnav(entries, active, name):
    return f'<nav class="subnav" aria-label="{escape(name)}">{nav_links(entries, active)}</nav>'


def stage_link(slug, label=None):
    number, stage = STAGE_BY_SLUG[slug]
    return link(label or f"{number:02d} · {stage.title}", f"learning.html#{slug}")


def catalog_link(label, branch):
    return link(label, f"library.html?{urlencode({'branch': branch})}#catalog")


def external(key, label=None):
    source = SOURCE_BY_KEY[key]
    return link(label or source.title, source.url)


def page(title, description, body, primary="", home=False):
    heading = title if home else f"{title} | {TITLE}"
    page_class = "home wrap" if home else "page wrap"
    return f"""<!doctype html>
<html lang="en" id="top">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="{escape(description)}">
  <meta name="theme-color" content="#f7f6f0">
  <title>{escape(heading)}</title>
  <link rel="icon" href="assets/mark.png" type="image/png">
  <link rel="stylesheet" href="assets/fonts.css">
  <link rel="stylesheet" href="assets/site.css">
  <script src="assets/site.js" defer></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="./"{' aria-current="page"' if home else ''}>
        <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span>{TITLE}</span>
      </a>
      <button class="menu-toggle" type="button" aria-controls="main-nav" aria-expanded="false" hidden>Menu</button>
      <nav class="main-nav" id="main-nav" aria-label="Main navigation">{nav_links(NAVIGATION, primary)}</nav>
    </div>
  </header>
  <main class="{page_class}" id="main">
{body}
  </main>
  <footer class="wrap footer">
    <span>AI Engineering Roadmap</span>
    <a href="#top">Back to top ↑</a>
  </footer>
</body>
</html>
"""


def page_top(title, description, actions=""):
    action_html = f'\n      <div class="actions">{actions}</div>' if actions else ""
    return f"""<div class="page-top">
      <h1>{escape(title)}</h1>
      <p>{escape(description)}</p>{action_html}
    </div>"""


def render_home():
    strips = (
        ("04–06", "Use AI Agents", "use", "prompting"),
        ("07–08 · 10", "Model Engineering", "models", "pretraining"),
        ("09–10 · 14", "GPUs & Inference", "gpu", "gpus"),
        ("11–14", "Build Agentic AI", "build", "rag"),
    )
    strip_html = "".join(
        f'<a href="learning.html?track={track}#{slug}"><small>Stages {numbers}</small><strong>{escape(label)} ↗</strong></a>'
        for numbers, label, track, slug in strips
    )
    return """<section class="hero" aria-labelledby="home-title">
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
    <nav class="path-strip" aria-label="Topic shortcuts">""" + strip_html + """</nav>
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
          <div class="card-end"><a href="branches.html">Open the branch map →</a></div>
        </article>
      </div>
    </section>"""


def render_stage(number, stage):
    lessons = "".join(
        f'<section class="lesson" id="{stage.slug}-lesson-{index}">'
        f'<h3>{escape(title)}</h3><p>{escape(copy)}</p></section>'
        for index, (title, copy) in enumerate(stage.lessons, 1)
    )
    flow = '<span aria-hidden="true">→</span>'.join(f"<b>{escape(node)}</b>" for node in stage.flow)
    sources = " · ".join(external(key) for key in stage.sources)
    question, answer = stage.check
    example_title, example_copy = EXAMPLES[stage.slug]
    previous = link("← Previous stage", f"#{STAGES[number - 2].slug}") if number > 1 else ""
    following = link("Next stage →", f"#{STAGES[number].slug}") if number < len(STAGES) else link("Explore projects →", "projects.html")
    tool_guides = f"\n        <p>{link('Open the coding agent guides →', 'tool-guides.html')}</p>" if stage.slug == "coding-agents" else ""
    open_attr = " open" if number == 1 else ""
    return f"""<details class="stage" id="{stage.slug}" data-tracks="{stage.tracks}"{open_attr}>
      <summary>
        <span class="stage-number">{number:02d}</span>
        <span><strong>{escape(stage.title)}</strong><small>{escape(stage.description)} · {stage.minutes} min read</small></span>
      </summary>
      <div class="stage-body">
        <div class="stage-flow" role="group" aria-label="Concept sequence">{flow}</div>
        {lessons}
        <section class="callout example" id="{stage.slug}-example">
          <h4>{escape(example_title)}</h4><p>{escape(example_copy)}</p>
        </section>
        <details class="self-check">
          <summary>{escape(question)}</summary>
          <p>{escape(answer)}</p>
        </details>{tool_guides}
        <p><strong>Further reading</strong> · {sources}</p>
        <div class="stage-foot">
          <label hidden><input type="checkbox"> Mark stage complete</label>
          <nav class="actions" aria-label="Stage {number} navigation">{previous}{following}</nav>
        </div>
      </div>
    </details>"""


def render_learning():
    index = "".join(
        f'<a href="#{stage.slug}" data-stage-link="{stage.slug}"><span>{number:02d}</span>{escape(stage.title)}</a>'
        for number, stage in enumerate(STAGES, 1)
    )
    filter_options = (("all", "All stages"), *((key, title) for key, title, *_ in TRACKS))
    filters = "".join(
        f'<button type="button" data-track-filter="{key}" aria-pressed="false">{escape(title)}</button>'
        for key, title in filter_options
    )
    return f"""{subnav(COURSE_NAV, 'learning.html', 'Curriculum')}
    {page_top('Learning Path', 'Start with the whole system. Follow the stages in order or filter by the part of AI you want to understand.')}
    <div class="course">
      <aside class="stage-aside" aria-label="Stage index">
        <h2>Learning stages</h2>
        <div class="progress-box" hidden>
          <progress id="stage-progress" max="{len(STAGES)}" value="0" aria-label="Overall course progress"></progress>
          <span id="progress-text" role="status"></span>
        </div>
        <nav aria-label="Learning stages">{index}</nav>
      </aside>
      <div>
        <section class="callout" aria-label="Prerequisites">
          <h3>Before you start</h3>
          <p>Read the course with basic Python and Git. Hardware examples include recorded GPU results so you can follow the performance discussions on any computer.</p>
        </section>
        <div class="filters" id="stage-filters" role="group" aria-label="Filter by specialization" hidden>{filters}</div>
        <p class="meta neutral" id="stage-count" role="status" hidden></p>
        <p class="mobile-progress progress-box" id="mobile-progress" role="status" hidden></p>
        <div class="stages block">
          {''.join(render_stage(number, stage) for number, stage in enumerate(STAGES, 1))}
        </div>
      </div>
    </div>"""


def render_specializations():
    starts = {"use": "prompting", "build": "rag", "models": "pretraining", "gpu": "gpus"}
    topics = "".join(
        f"""<article class="card">
        <p class="meta">Stages {numbers}</p>
        <h3>{escape(title)}</h3>
        <p>{escape(note)}</p>
        <div class="card-end actions">
          {link('Open stages →', f'learning.html?track={key}#{starts[key]}')}
          {link('Project brief', f'projects.html#{project}')}
          {catalog_link('Sources', key)}
        </div>
      </article>"""
        for key, title, numbers, note, project in TRACKS
    )
    return f"""{subnav(COURSE_NAV, 'specializations.html', 'Curriculum')}
    {page_top('Specializations', 'Read stages 01–03 first, then follow a route based on what you want to do with AI.')}
    <section class="grids two" aria-label="Specialization routes">{topics}</section>"""


def render_projects():
    projects = "".join(
        f"""<article class="card" id="{slug}">
        <p class="meta">{escape(category)}</p>
        <h3>{escape(title)}</h3>
        <p>{escape(note)}</p>
        <p><strong>Evidence</strong> · {escape(evidence)}</p>
        <div class="card-end actions">{stage_link(stage, prereq)}
        {external('recorded-gpu', 'Read the recorded GPU benchmark ↗') if slug == 'gpu-profile' else ''}</div>
      </article>"""
        for slug, category, title, note, prereq, stage, evidence in PROJECTS
    )
    return f"""{page_top('Projects', 'Optional portfolio projects for readers who want to turn a topic into a repeatable comparison.')}
    <nav class="subnav" aria-label="Project sections">
      <a href="#project-ideas">Project ideas</a><a href="#gpu-profile">GPU project</a><a href="#capstone">Research capstone</a><a href="#portfolio-examples">Portfolio examples</a>
    </nav>
    <section class="block" id="project-ideas" aria-labelledby="ideas-title">
      <h2 class="section-title" id="ideas-title">Project ideas</h2>
      <div class="project-list">{projects}</div>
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
        <article class="card"><h3>{external('recorded-gpu')}</h3><p>Look at how the report identifies its hardware, model, input and output lengths, and comparison workload.</p></article>
        <article class="card"><h3>{external('rag-paper')}</h3><p>Look at how the authors define baselines and compare retrieval plus generation across tasks.</p></article>
      </div>
    </section>"""


def option_group(name, label, options, placeholder):
    choices = "".join(f'<option value="{escape(key)}">{escape(text)}</option>' for key, text in options)
    return f'<label>{escape(label)}<select name="{name}"><option value="">{escape(placeholder)}</option>{choices}</select></label>'


def render_library():
    branch_names = {slug: title for slug, title, *_ in BRANCHES}
    publishers = sorted({source.publisher for source in SOURCES}, key=str.casefold)
    kinds = sorted({source.kind for source in SOURCES})
    results = "".join(
        f"""<article class="source-row" data-source data-branch="{source.branch}" data-publisher="{escape(source.publisher)}" data-kind="{source.kind}">
          <h3>{external(source.key)}</h3>
          <span class="meta">{escape(source.publisher)} · {source.kind}</span>
          <p>{escape(source.note)} <span class="meta neutral">{escape(branch_names[source.branch])}</span></p>
        </article>"""
        for source in SOURCES
    )
    return f"""{subnav(LIBRARY_NAV, 'library.html', 'Library pages')}
    {page_top('Source Catalog', 'Find first-party documentation, courses, papers, and engineering reports tied to the learning path.')}
    <div id="catalog">
      <form class="source-controls" id="source-filters" hidden>
        <label>Search<input type="search" name="query" placeholder="Try CUDA, Codex, or evaluation"></label>
        {option_group("branch", "Branch", branch_names.items(), "All branches")}
        {option_group("publisher", "Publisher", [(value, value) for value in publishers], "All publishers")}
        {option_group("kind", "Resource type", [(value, value) for value in kinds], "All resource types")}
      </form>
      <p class="meta neutral" id="source-count" role="status" hidden></p>
      <p id="source-empty" hidden>No sources match those filters.</p>
      <div class="references block">{results}</div>
    </div>"""


def render_branches():
    sections = "".join(
        f"""<article class="card" id="{slug}">
        <h3>{escape(title)}</h3>
        <p>{escape(note)}</p>
        <div class="card-end actions">
          {stage_link(stage, 'Start reading →')}
          {catalog_link('Browse sources', slug)}
        </div>
      </article>"""
        for slug, title, note, stage in BRANCHES
    )
    return f"""{subnav(LIBRARY_NAV, 'branches.html', 'Library pages')}
    {page_top('Branch Map', 'Explore six practical areas of AI. Each branch leads to a starting lesson and a focused group of references.')}
    <section class="grids" aria-label="AI branches">{sections}</section>"""


def render_showcases():
    sections = "".join(
        f"""<article class="card">
        <p class="meta">{escape(category)}</p>
        <h3>{escape(title)}</h3>
        <p>{escape(note)}</p>
        <div class="card-end actions">{external(source, 'Open the example ↗')}{stage_link(stage, 'Related stage')}</div>
      </article>"""
        for category, title, note, source, stage in SHOWCASES
    )
    return f"""{subnav(LIBRARY_NAV, 'in-action.html', 'Library pages')}
    {page_top('AI Systems in Action', 'Follow real tool workflows, research implementations, and measured serving results.')}
    <section class="grids two" aria-label="Examples">{sections}</section>"""


def render_guides():
    return f"""{subnav(LIBRARY_NAV, 'tool-guides.html', 'Library pages')}
    {page_top('Coding Agent Guides', 'Use the same review process for Codex and Claude Code. The vendor links cover installation and current command or permission behavior.')}
    <div class="grids two">
      <article class="card" id="codex">
        <h3>Codex</h3>
        <ol class="plain-list">
          <li>Open Codex for the repository using the official CLI guide.</li>
          <li>Record repository conventions and test commands in <code>AGENTS.md</code>.</li>
          <li>Describe the issue, allowed changes, and acceptance criteria. Review the proposed work with the diff and run the relevant checks.</li>
        </ol>
        <div class="card-end actions">{external('codex-cli')}{external('agents-md', 'AGENTS.md guide')}</div>
      </article>
      <article class="card" id="claude-code">
        <h3>Claude Code</h3>
        <ol class="plain-list">
          <li>Open Claude Code for the repository using the official quickstart.</li>
          <li>Put durable repository guidance in <code>CLAUDE.md</code>.</li>
          <li>Supply the same issue and acceptance criteria. Review file changes and independently confirm the tests.</li>
        </ol>
        <div class="card-end actions">{external('claude-code')}{external('claude-memory', 'Project instructions')}</div>
      </article>
    </div>
    <div class="callout block">
      <h3>Compare the workflow</h3>
      <p>Use a contained issue, a clean baseline, identical inputs, and the same tests. Capture the information the agent asked for and the changes you had to correct.</p>
      <p>{stage_link('coding-agents', 'Read the coding agents stage →')}</p>
    </div>"""


PAGES = (
    ("index.html", TITLE, "A practical AI course for developers, covering agents, models, and GPUs.", render_home, "", True),
    ("learning.html", "Learning Path", "Follow 14 stages in practical AI engineering.", render_learning, "learning.html", False),
    ("specializations.html", "Specializations", "Choose a route through the AI Engineering Roadmap.", render_specializations, "learning.html", False),
    ("projects.html", "Projects", "Optional portfolio projects and an AI research capstone.", render_projects, "projects.html", False),
    ("library.html", "Source Catalog", "Find first-party AI documentation, papers, and courses.", render_library, "library.html", False),
    ("branches.html", "Branch Map", "Explore six practical branches of AI engineering.", render_branches, "library.html", False),
    ("in-action.html", "AI Systems in Action", "Explore examples of practical AI systems.", render_showcases, "library.html", False),
    ("tool-guides.html", "Coding Agent Guides", "Walk through Codex and Claude Code workflows.", render_guides, "library.html", False),
)


def main():
    for filename, title, description, render, primary, home in PAGES:
        (ROOT / filename).write_text(page(title, description, render(), primary, home), encoding="utf-8")


if __name__ == "__main__":
    main()
