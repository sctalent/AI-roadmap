// Editorial content for the AI Engineering Roadmap.

export type TrackKey = "use" | "build" | "models" | "gpu";
export type BranchKey = TrackKey | "data" | "eval";

export interface Stage {
  slug: string;
  title: string;
  description: string;
  tracks: readonly TrackKey[];
  minutes: number;
  flow: readonly string[];
  lessons: readonly (readonly [title: string, copy: string])[];
  check: readonly [question: string, answer: string];
  study: string;
  sources: readonly string[];
}

interface Track {
  key: TrackKey;
  title: string;
  numbers: string;
  note: string;
  project: string;
}

interface Branch {
  slug: BranchKey;
  title: string;
  note: string;
  stage: string;
}

interface Source {
  key: string;
  branch: BranchKey;
  title: string;
  publisher: string;
  kind: string;
  url: string;
  note: string;
}

interface Project {
  slug: string;
  category: string;
  title: string;
  note: string;
  prereq: string;
  stage: string;
  evidence: string;
}

interface Showcase {
  category: string;
  title: string;
  note: string;
  source: string;
  stage: string;
}

export const STAGES: readonly Stage[] = [
  {
    slug: "architecture",
    title: "Whole AI system",
    description: "Follow a request through a model, its tools, and the application around it.",
    tracks: ["use", "build", "models", "gpu"],
    minutes: 5,
    flow: ["User request", "Application", "Context & tools", "Model runtime", "Output & evaluation"],
    lessons: [
      ["What the model does", "A language model assigns probabilities to possible next tokens. A runtime converts input text to token IDs, runs the model and samples an output token repeatedly. Model weights encode learned patterns. Messages, retrieved documents, and tool results are input for a particular request."],
      ["What the application does", "The application assembles the request, manages state, and decides which actions are available. For a handbook assistant, a model can draft an answer, while the application retrieves documents and checks that any cited page was actually provided. A validator can reject an answer or request clarification."],
      ["Where the system can fail", "An answer can be bad because search missed a relevant passage, because the passage was outdated, or because generation misread it. Instrument the boundaries between retrieval, generation, and validation so each failure can be traced to the right component. Track user-visible quality alongside cost and latency."],
    ],
    check: [
      "The assistant never saw the policy it should have cited. Which component should you inspect first?",
      "Inspect retrieval and context assembly. A generation change by itself cannot restore a document that was never included.",
    ],
    study: "google-llms",
    sources: ["llm-course", "evals"],
  },
  {
    slug: "inference",
    title: "Python, APIs & local inference",
    description: "Understand messages, token limits, streaming, and structured outputs.",
    tracks: ["use", "build", "models", "gpu"],
    minutes: 6,
    flow: ["Messages", "Tokenizer", "Inference runtime", "Output parser"],
    lessons: [
      ["Local and hosted execution", "With a local runtime, the model runs on your own CPU or accelerator and you control the artifact and runtime. A hosted service abstracts most of that machinery behind an API. Both still have resource limits. A predictable integration records the model identifier, timeout, and configured output limit."],
      ["Tokens and streaming", "Tokenizers split text into model-specific units, so a word count gives only a rough size. Input tokens include instructions and conversation history. A streaming client receives output in pieces and can display progress while generation continues. Total elapsed time includes the initial wait and the remaining generation time."],
      ["Validate structured output", "Give structured fields stable names and check types, values, and required fields at the application boundary. A syntactically valid response can still contain an incorrect quantity or an ID the application has never seen. Treat timeouts, parse failures, and explicit refusals as different outcomes."],
    ],
    check: [
      "A response parses as JSON, but it contains an unknown handbook page ID. What check is missing?",
      "A semantic check against the allowed document IDs. Successful JSON parsing establishes syntax only.",
    ],
    study: "claude-platform",
    sources: ["llamacpp", "structured"],
  },
  {
    slug: "data-evaluation",
    title: "Data & evaluation",
    description: "Build a baseline and measure the failures you actually care about.",
    tracks: ["use", "build", "models", "gpu"],
    minutes: 7,
    flow: ["Task definition", "Versioned examples", "Baseline", "Held-out comparison"],
    lessons: [
      ["Define the test before tuning", "Write down the user task and its observable success criteria. A handbook answer might need a correct claim, a supporting citation, and a clear statement when a policy is absent. Include examples for each criterion so reviewers apply the same rubric."],
      ["Control the data", "Track sources, permissions, and versions. Separate examples used to develop the system from the final held-out set. Keep related items together when splitting. Near-duplicate tickets across splits can make performance look higher than it will be on new work."],
      ["Measure and diagnose", "Start with a simple baseline. Test deterministic requirements such as valid IDs with code, and score subjective requirements with a written rubric. Report per-category results and representative failures along with averages. Compare versions using the same inputs and settings."],
    ],
    check: [
      "You revise the prompt every time you see a failure in the test set. What has changed?",
      "That set has become development data. Use a separate untouched set for the final estimate.",
    ],
    study: "claude-evals-course",
    sources: ["stanford-data", "evals", "datasets"],
  },
  {
    slug: "prompting",
    title: "Prompt engineering",
    description: "Turn a task into clear instructions and measurable output requirements.",
    tracks: ["use", "build"],
    minutes: 5,
    flow: ["Task", "Constraints & examples", "Output contract", "Evaluation"],
    lessons: [
      ["Specify the task and audience", "State the job, the intended reader, and which input to use. For example, ask for a two-sentence answer for a new employee based on the provided handbook passages. Say what the response should do when evidence is missing."],
      ["Use examples to remove ambiguity", "A representative example shows the level of detail and format you expect. Include a difficult case, such as a question whose answer is absent. Keep examples consistent with the written requirements and separate them clearly from the material to analyze."],
      ["Change one variable", "Save a reference prompt and its settings. Compare it with a revision on the same set of questions. If you also switch models and temperature, the experiment no longer identifies which change affected the result."],
    ],
    check: [
      "The JSON format improves, but factual accuracy drops. How should you report this?",
      "Report the two metrics separately and inspect the errors. Better formatting and better accuracy are different outcomes.",
    ],
    study: "anthropic-prompt-course",
    sources: ["nvidia-prompt-course", "claude-prompting", "evals"],
  },
  {
    slug: "context",
    title: "Context engineering",
    description: "Choose what the system sees and how that context changes over time.",
    tracks: ["use", "build"],
    minutes: 6,
    flow: ["Instructions", "Task facts", "Selected evidence", "Current request"],
    lessons: [
      ["Assemble the right context", "Context engineering covers the instructions, files, retrieved passages, state, and history sent to a model. A good workspace brief points to the exact behavior and tests involved. A good application retrieves passages from the correct version of a handbook."],
      ["Manage limited space", "Longer inputs increase the work the runtime must do. Prioritize instructions, evidence, and the latest decisions. Keep durable facts in a versioned source and use summaries for transient discussion. Preserve source identifiers so a summary can be checked."],
      ["Separate instructions from data", "Retrieved files are evidence. The application still controls permissions and tool availability even when text in a file resembles an instruction. Before expanding context, identify which missing fact or behavior the change is meant to fix."],
    ],
    check: [
      "A shorter context improves latency but loses the correct policy in some cases. What should you measure?",
      "Measure how often retrieval and context assembly include supporting evidence, alongside answer accuracy and latency.",
    ],
    study: "claude-context-module",
    sources: ["anthropic-context-engineering", "claude-context", "agents-md", "rag-paper"],
  },
  {
    slug: "coding-agents",
    title: "Coding agents",
    description: "Use Codex and Claude Code with a reviewable development workflow.",
    tracks: ["use"],
    minutes: 8,
    flow: ["Issue & acceptance criteria", "Workspace context", "Agent change", "Diff & checks"],
    lessons: [
      ["Give the agent a bounded issue", "Work in a branch and turn the request into acceptance criteria. For a handbook site, a suitable issue is sorting search results consistently when scores tie. Include the relevant files, supported behavior, and test command. Keep unrelated refactors out of the issue."],
      ["Use Codex or Claude Code", "Start your chosen tool in the repository. Give it the same issue and ask it to identify relevant files before editing. Provide repository instructions using AGENTS.md for Codex or CLAUDE.md for Claude Code. Consult the current vendor guides for setup and tool permissions."],
      ["Review the result", "Read the diff yourself and check it against the acceptance criteria. Run the existing tests and exercise the tie case. Keep a record of what you supplied, what changed, and which checks you ran. An agent's summary can help you find changes, but the diff and test output are the evidence."],
    ],
    check: [
      "The agent reports that all tests pass, but there is no command output. What do you verify?",
      "Run the relevant checks yourself and inspect their exit status and coverage of the requested behavior.",
    ],
    study: "claude-code-course",
    sources: ["codex-cli", "agents-md", "claude-code", "claude-memory"],
  },
  {
    slug: "pretraining",
    title: "LLMs & pretraining",
    description: "See how token sequences, attention, and training loss fit together.",
    tracks: ["models"],
    minutes: 8,
    flow: ["Corpus", "Tokenizer", "Next-token targets", "Optimization", "Checkpoint"],
    lessons: [
      ["Learn from shifted sequences", "In next-token training, inputs and targets are offset by one position. If the sequence is 'the door opens', earlier tokens are used to predict 'door' and then 'opens'. Cross-entropy penalizes low probability assigned to the observed next token."],
      ["Attention and model capacity", "Causal attention lets a position use information from earlier positions. Layers transform those representations before the model produces next-token scores. A bigram baseline uses only the last token and illustrates the same prediction target with far less capacity."],
      ["Watch training and validation together", "An optimizer changes weights to reduce training loss. Validation loss gives a separate view of generalization to held-out sequences. Record the data split, tokenizer, learning rate, checkpoint, and random seed when interpreting a learning curve."],
    ],
    check: [
      "Training loss falls while validation loss rises. What is a plausible explanation?",
      "The system may be overfitting. Check that the split is sound, then compare earlier checkpoints or adjust capacity or regularization.",
    ],
    study: "stanford-cs336",
    sources: ["attention", "llm-course", "pytorch"],
  },
  {
    slug: "fine-tuning",
    title: "Fine-tuning",
    description: "Adapt a pretrained model while checking what it gains and loses.",
    tracks: ["models"],
    minutes: 7,
    flow: ["Base model", "Task examples", "Adapter training", "Held-out comparison"],
    lessons: [
      ["Choose an adaptation target", "Fine-tuning optimizes a model on additional examples. It can teach a repeated format or task behavior when examples represent the intended workload. Retrieval is useful when the main need is fresh, attributable evidence. Define the desired behavior and compare it with a prompt-only baseline."],
      ["Understand low-rank adapters", "LoRA represents an update to a weight matrix as a product of two smaller matrices. In common adapter training, the base weights stay fixed and the smaller matrices are trained. Rank affects adapter capacity and parameter count. Memory still depends on the loaded base model, activations, and optimizer state."],
      ["Check for regressions", "Compare the base model and adapter with identical prompts and generation settings. Include general examples the adapter should leave intact as well as examples of the target task. Track dataset versions and model identifiers so later experiments can reuse the comparison."],
    ],
    check: [
      "Your adapter improves the intended answer format but worsens unrelated tasks. What belongs in the report?",
      "Show both results and explain which workload the adapter is suitable for. Report the split, baseline, and evaluation settings.",
    ],
    study: "hf-sft-module",
    sources: ["lora", "peft", "evals"],
  },
  {
    slug: "gpus",
    title: "GPUs & CUDA",
    description: "Understand parallel execution, memory budgets, and inference performance.",
    tracks: ["gpu", "models"],
    minutes: 8,
    flow: ["CPU request", "GPU memory", "Prefill", "Decode", "Measured response"],
    lessons: [
      ["Know what occupies memory", "Model weights, runtime buffers, and cached attention keys and values all consume memory during inference. A first estimate for weights is parameter count multiplied by bytes per parameter, such as about 14 GB in decimal units for 7 billion FP16 parameters. That estimate excludes the cache, runtime overhead, and extra processes."],
      ["Separate prefill and decode", "Prefill processes the prompt and prepares state needed for generation. Decode advances one output token per active sequence per step. Batching can increase total output throughput while a busier queue increases individual wait time. Compare time to first token, output throughput, and measured peak memory separately."],
      ["Read a recorded benchmark", "In the linked RTX 5080 Laptop GPU run, concurrency rose from 1 to 8. Reported output throughput rose from 115.4 to 749.7 tokens per second, while p99 time to first token rose from 111.5 to 313.3 milliseconds. Inspect the model and workload before applying those numbers elsewhere. The published table does not supply peak memory, so a memory conclusion needs another measurement."],
    ],
    check: [
      "Why might you reject a configuration with the best token throughput?",
      "It can exceed a tail-latency target or a memory budget. Optimize throughput within the constraints that the service actually has.",
    ],
    study: "nvidia-cuda-intro",
    sources: ["mit-efficient", "cuda", "vllm-bench", "recorded-gpu"],
  },
  {
    slug: "quantization",
    title: "Quantization & inference",
    description: "Compare model representations under matched conditions.",
    tracks: ["models", "gpu"],
    minutes: 6,
    flow: ["Original weights", "Quantized weights", "Same workload", "Quality & performance"],
    lessons: [
      ["What lower precision changes", "Quantization represents weights or other tensors using fewer bits. A group of values may share a scale used to map between integers and approximate real values. The amount of error depends on the representation and tensor values. Storage savings include metadata overhead and can differ from theoretical ratios."],
      ["Runtime support determines speed", "A smaller weight representation often reduces memory traffic. Actual latency depends on the hardware, supported kernels, conversion overhead, and workload. Keep model version and runtime fixed where possible, and distinguish weight-only quantization from changes to activations or the attention cache."],
      ["Test before choosing a variant", "Hold prompts, context length, generation settings, and output limits steady. Compare artifact size, loaded memory, time to first token, token throughput, and task quality. A quantized file that fits locally may be useful even when its throughput gain is small."],
    ],
    check: [
      "Why can a smaller model file still generate more slowly?",
      "The runtime may spend extra time unpacking or converting weights, or the hardware may lack an efficient kernel for that representation.",
    ],
    study: "mit-efficient",
    sources: ["nvidia-inference-guide", "llamacpp", "cuda", "vllm-bench"],
  },
  {
    slug: "rag",
    title: "Search & RAG",
    description: "Retrieve supporting material and connect it to the answer.",
    tracks: ["build"],
    minutes: 7,
    flow: ["Documents", "Chunks & index", "Retrieve", "Generate", "Validate citations"],
    lessons: [
      ["Index the source material", "Chunking determines how much context appears with a search hit. Keep heading, document ID, version, and permissions with each chunk. Start with keyword search to establish a baseline, then test vector or hybrid retrieval against questions with known evidence."],
      ["Generate from the result", "Pass a small group of relevant passages with stable IDs. Ask the model to cite the passages it relies on, and check that all returned citations refer to the supplied evidence. When nothing relevant is retrieved, allow the system to state that the answer is unknown."],
      ["Evaluate retrieval and answers separately", "Retrieval recall checks whether supporting material made it into the candidates. Answer evaluation checks the final claim and its grounding. If evidence is present but misunderstood, changing the index may have little effect. Review failures at both boundaries."],
    ],
    check: [
      "The correct passage is retrieved, but the answer claims the opposite. Where do you focus first?",
      "Inspect context assembly and generation. Verify that the passage reached the model and was paired with its correct source identifier.",
    ],
    study: "stanford-cs276",
    sources: ["rag-paper", "datasets", "evals"],
  },
  {
    slug: "agents",
    title: "Workflows & agentic AI",
    description: "Decide when a model should choose the next action.",
    tracks: ["build"],
    minutes: 8,
    flow: ["Goal", "Choose allowed tool", "Validate & execute", "Observe", "Stop or return"],
    lessons: [
      ["Start with a fixed workflow", "A handbook assistant can always retrieve, draft, and check citations in that order. This baseline is easy to inspect and measure. A bounded agent can add value when it must choose between several read-only sources or ask for missing details based on the result."],
      ["Define the tool boundary", "Give each tool a typed input and a small set of capabilities. Validate arguments and enforce permissions in code. Store tool results and decisions needed to reproduce a run. Ask for explicit approval before a workflow commits external side effects."],
      ["Stop and measure", "Set an iteration limit, a wall-clock budget, and a clear completion condition. Handle unavailable tools and empty results explicitly. Compare the agent and baseline with the same cases. Measure quality, tool calls, time, and how each recovers from failure."],
    ],
    check: [
      "An agent repeatedly queries the same source with the same input. What controls should end the loop?",
      "Use a step or time budget plus a stop condition for repeated actions or lack of progress. Record the reason when returning to the user.",
    ],
    study: "hf-agents-course",
    sources: ["berkeley-agents", "building-agents", "langgraph", "mcp"],
  },
  {
    slug: "frameworks",
    title: "Tools & frameworks",
    description: "Understand the roles of model APIs, orchestration, and MCP.",
    tracks: ["use", "build"],
    minutes: 6,
    flow: ["Application state", "Orchestrator", "Model adapter", "Tool connector"],
    lessons: [
      ["Identify the layer you need", "A model SDK sends requests and returns model outputs. An orchestration framework can manage steps, state, persistence, or pauses for approval. MCP standardizes how applications discover and call compatible capabilities. Application code still owns task rules and permissions."],
      ["Compare implementations at the same boundary", "Use a retrieval-and-answer workflow with one read-only tool. In plain Python, every data transition is explicit. In a graph framework, represent retrieval, generation, and validation as named nodes with state between them. Compare what you gain in testability and recovery against the extra dependency."],
      ["Keep vendor features replaceable", "Document the model version, package version, and expected tool schema in the integration notes. Keep a plain data contract for the parts you own. Version-specific setup belongs with the vendor guide rather than the core concept lesson."],
    ],
    check: [
      "Does adding MCP decide whether the application should approve an action?",
      "No. MCP connects the application to a capability. The application enforces approval, access, and task rules.",
    ],
    study: "claude-mcp-course",
    sources: ["langgraph", "mcp", "codex-cli", "claude-code"],
  },
  {
    slug: "reliability",
    title: "Deployment & reliability",
    description: "Operate an AI service with tests, observability, and a rollback path.",
    tracks: ["build", "gpu"],
    minutes: 8,
    flow: ["Version artifacts", "Evaluate", "Release", "Observe", "Rollback if needed"],
    lessons: [
      ["Release a versioned system", "Version the prompt, model, retrieval index, and application together so a working baseline can be reconstructed. Put timeouts at external boundaries and describe the response for unavailable dependencies. Exercise errors such as a timed-out model and absent evidence before exposing the service."],
      ["Monitor the user outcome", "Track errors, model and retrieval latency, token usage, tool calls, and quality on sampled responses. Separate server timing from client-visible time to first token. Capture enough metadata to diagnose failures while keeping sensitive request data out of routine logs."],
      ["Set a release gate", "Run held-out evaluations and compare with the current version. When the evidence supports release, start with a small share of requests and monitor signals against a written threshold. Keep the prior artifacts available and document how to restore them."],
    ],
    check: [
      "The new release has unchanged average latency but worse p99. What should guide the rollout?",
      "Use the service's latency target and investigate which requests got slower. The average can hide a regression for the slowest requests.",
    ],
    study: "google-production-ml",
    sources: ["claude-evals-course", "evals", "vllm-bench", "production"],
  },
];

export const TRACKS: readonly Track[] = [
  {
    key: "use",
    title: "Use AI Agents",
    numbers: "04–06",
    note: "Write task briefs, manage repository context, and verify coding-agent work.",
    project: "agent-use",
  },
  {
    key: "build",
    title: "Build Agentic AI",
    numbers: "11–14",
    note: "Build retrieval and bounded tool workflows, then compare with a fixed baseline.",
    project: "agent-build",
  },
  {
    key: "models",
    title: "Model Engineering",
    numbers: "07–08, 10",
    note: "Trace the path from pretraining through fine-tuning and quantization.",
    project: "model-comparison",
  },
  {
    key: "gpu",
    title: "GPU & Inference Engineering",
    numbers: "09–10, 14",
    note: "Read GPU memory and latency evidence and choose an inference configuration.",
    project: "gpu-profile",
  },
];

export const BRANCHES: readonly Branch[] = [
  {
    slug: "use",
    title: "AI Use",
    note: "Prompt engineering, context selection, coding agents, and review.",
    stage: "prompting",
  },
  {
    slug: "build",
    title: "AI Applications & Agents",
    note: "Structured output, retrieval, tool use, and workflow orchestration.",
    stage: "rag",
  },
  {
    slug: "models",
    title: "Models",
    note: "Tokenization, pretraining, fine-tuning, quantization, and inference.",
    stage: "pretraining",
  },
  {
    slug: "data",
    title: "Data",
    note: "Collection, documentation, provenance, splits, and indexing.",
    stage: "data-evaluation",
  },
  {
    slug: "gpu",
    title: "GPUs & Infrastructure",
    note: "CUDA, memory, profiling, capacity, and model serving.",
    stage: "gpus",
  },
  {
    slug: "eval",
    title: "Evaluation & Safety",
    note: "Quality measurement, permission boundaries, and release reliability.",
    stage: "reliability",
  },
];

export const SOURCES: readonly Source[] = [
  {
    key: "codex-cli",
    branch: "use",
    title: "Codex CLI",
    publisher: "OpenAI",
    kind: "Docs",
    url: "https://learn.chatgpt.com/docs/codex/cli",
    note: "Start a coding session in your repository and check current usage guidance.",
  },
  {
    key: "agents-md",
    branch: "use",
    title: "Repository instructions with AGENTS.md",
    publisher: "OpenAI",
    kind: "Docs",
    url: "https://learn.chatgpt.com/docs/agent-configuration/agents-md",
    note: "Document conventions and test commands for repository work.",
  },
  {
    key: "claude-code",
    branch: "use",
    title: "Claude Code quickstart",
    publisher: "Anthropic",
    kind: "Docs",
    url: "https://code.claude.com/docs/en/quickstart",
    note: "Open a project, understand the available operations, and review proposed changes.",
  },
  {
    key: "claude-memory",
    branch: "use",
    title: "Claude Code instructions and memories",
    publisher: "Anthropic",
    kind: "Docs",
    url: "https://code.claude.com/docs/en/memory",
    note: "See where project instructions live and how they enter a session.",
  },
  {
    key: "claude-context",
    branch: "use",
    title: "Claude Code context window",
    publisher: "Anthropic",
    kind: "Docs",
    url: "https://code.claude.com/docs/en/context-window",
    note: "Understand the context used by a coding session.",
  },
  {
    key: "claude-prompting",
    branch: "use",
    title: "Prompting best practices",
    publisher: "Anthropic",
    kind: "Guide",
    url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices",
    note: "Review task instructions, examples, formatting, and context.",
  },
  {
    key: "structured",
    branch: "build",
    title: "Structured outputs",
    publisher: "OpenAI",
    kind: "Docs",
    url: "https://developers.openai.com/api/docs/guides/structured-outputs",
    note: "Define machine-readable outputs and handle cases outside the output schema.",
  },
  {
    key: "rag-paper",
    branch: "build",
    title: "Retrieval-augmented generation",
    publisher: "Research",
    kind: "Paper",
    url: "https://arxiv.org/abs/2005.11401",
    note: "Read an early approach combining retrieval with generation.",
  },
  {
    key: "building-agents",
    branch: "build",
    title: "Building effective agents",
    publisher: "Anthropic",
    kind: "Guide",
    url: "https://www.anthropic.com/research/building-effective-agents",
    note: "See examples of common workflow and agent designs.",
  },
  {
    key: "langgraph",
    branch: "build",
    title: "LangGraph overview",
    publisher: "LangChain",
    kind: "Docs",
    url: "https://docs.langchain.com/oss/python/langgraph/overview",
    note: "Explore an orchestration framework with explicit state and execution steps.",
  },
  {
    key: "mcp",
    branch: "build",
    title: "Model Context Protocol",
    publisher: "MCP",
    kind: "Docs",
    url: "https://modelcontextprotocol.io/docs/getting-started/intro",
    note: "Understand how AI applications connect to tools and contextual resources.",
  },
  {
    key: "llm-course",
    branch: "models",
    title: "LLM Course",
    publisher: "Hugging Face",
    kind: "Course",
    url: "https://huggingface.co/learn/llm-course/chapter1/1",
    note: "Study tokenizers, transformers, datasets, and language model workflows.",
  },
  {
    key: "attention",
    branch: "models",
    title: "Attention Is All You Need",
    publisher: "Research",
    kind: "Paper",
    url: "https://arxiv.org/abs/1706.03762",
    note: "Read the original Transformer architecture paper.",
  },
  {
    key: "pytorch",
    branch: "models",
    title: "PyTorch tutorials",
    publisher: "PyTorch",
    kind: "Course",
    url: "https://docs.pytorch.org/tutorials/",
    note: "Learn tensors, optimization, and the mechanics of a training loop.",
  },
  {
    key: "lora",
    branch: "models",
    title: "LoRA",
    publisher: "Research",
    kind: "Paper",
    url: "https://arxiv.org/abs/2106.09685",
    note: "Read how low-rank updates adapt a pretrained model.",
  },
  {
    key: "peft",
    branch: "models",
    title: "PEFT documentation",
    publisher: "Hugging Face",
    kind: "Docs",
    url: "https://huggingface.co/docs/peft/index",
    note: "Review tooling for parameter-efficient fine-tuning.",
  },
  {
    key: "llamacpp",
    branch: "gpu",
    title: "llama.cpp",
    publisher: "llama.cpp",
    kind: "Repository",
    url: "https://github.com/ggml-org/llama.cpp",
    note: "Explore local runtimes, quantized model files, and inference backends.",
  },
  {
    key: "datasets",
    branch: "data",
    title: "Hugging Face Datasets",
    publisher: "Hugging Face",
    kind: "Docs",
    url: "https://huggingface.co/docs/datasets/index",
    note: "Review dataset loading, processing, and splits.",
  },
  {
    key: "dataset-cards",
    branch: "data",
    title: "Dataset cards",
    publisher: "Hugging Face",
    kind: "Guide",
    url: "https://huggingface.co/docs/hub/datasets-cards",
    note: "Record datasets' source, composition, intended use, and limits.",
  },
  {
    key: "cuda",
    branch: "gpu",
    title: "CUDA C++ Best Practices Guide",
    publisher: "NVIDIA",
    kind: "Docs",
    url: "https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/",
    note: "Understand GPU measurement, memory access, and parallel execution.",
  },
  {
    key: "vllm-bench",
    branch: "gpu",
    title: "vLLM Benchmark CLI",
    publisher: "vLLM",
    kind: "Docs",
    url: "https://docs.vllm.ai/en/stable/benchmarking/cli/",
    note: "Review serving benchmark workloads and metric definitions.",
  },
  {
    key: "recorded-gpu",
    branch: "gpu",
    title: "Recorded vLLM concurrency benchmark",
    publisher: "Hudson",
    kind: "Case study",
    url: "https://github.com/hx-hudson/vLLM-Inference-Benchmark/tree/55ee6f21a0d29fa3058736dc67bcfd11b48fd8da#concurrency-scaling",
    note: "Read measured concurrency, latency, and throughput for a fixed RTX 5080 Laptop GPU workload.",
  },
  {
    key: "evals",
    branch: "eval",
    title: "Evaluation best practices",
    publisher: "OpenAI",
    kind: "Guide",
    url: "https://developers.openai.com/api/docs/guides/evaluation-best-practices",
    note: "Design task-specific evaluation data and measure changes against a baseline.",
  },
  {
    key: "production",
    branch: "eval",
    title: "Rules of Machine Learning",
    publisher: "Google",
    kind: "Guide",
    url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
    note: "Read deployment guidance on data, monitoring, and iteration.",
  },
  {
    key: "google-llms",
    branch: "models",
    title: "Introduction to Large Language Models",
    publisher: "Google",
    kind: "Course",
    url: "https://developers.google.com/machine-learning/crash-course/llm",
    note: "Read this Crash Course module for a beginner-friendly account of tokens, Transformers, and how language models generate text.",
  },
  {
    key: "claude-platform",
    branch: "build",
    title: "Claude Platform 101",
    publisher: "Anthropic",
    kind: "Course",
    url: "https://academy.claude.com/courses/claude-platform-101",
    note: "Start with lessons 1–3 on API requests and model selection. The lessons are free to read, and live API calls use a metered account.",
  },
  {
    key: "claude-evals-course",
    branch: "eval",
    title: "Introduction to evals",
    publisher: "Anthropic",
    kind: "Course",
    url: "https://academy.claude.com/courses/introduction-to-evals",
    note: "Learn to turn real task examples into an evaluation set, choose how to grade responses, and compare models and prompts.",
  },
  {
    key: "stanford-data",
    branch: "data",
    title: "Stanford CS324 · Data",
    publisher: "Stanford University",
    kind: "Course",
    url: "https://stanford-cs324.github.io/winter2022/lectures/data/",
    note: "Read the lecture notes on corpus selection, filtering, and dataset documentation. Start with the documentation section if you are assembling an evaluation dataset.",
  },
  {
    key: "anthropic-prompt-course",
    branch: "use",
    title: "Interactive Prompt Engineering Tutorial",
    publisher: "Anthropic",
    kind: "Course",
    url: "https://github.com/anthropics/prompt-eng-interactive-tutorial",
    note: "Read the notebook examples on instructions, delimiters, and examples in order. Running API-backed cells is optional and may incur charges.",
  },
  {
    key: "nvidia-prompt-course",
    branch: "build",
    title: "Building LLM Applications With Prompt Engineering",
    publisher: "NVIDIA",
    kind: "Course",
    url: "https://github.com/NVDLI/llm-applications-with-prompt-engineering",
    note: "Free Deep Learning Institute notebooks showing prompt-driven applications, structured outputs, and tools. A runtime or hosted endpoint is needed to run the examples.",
  },
  {
    key: "claude-context-module",
    branch: "use",
    title: "Claude Platform 101 · Context management",
    publisher: "Anthropic",
    kind: "Course",
    url: "https://academy.claude.com/courses/claude-platform-101/context-management",
    note: "Jump to lesson 10 for written examples of how context builds up and how compaction and other management strategies change it.",
  },
  {
    key: "anthropic-context-engineering",
    branch: "use",
    title: "Effective context engineering for AI agents",
    publisher: "Anthropic",
    kind: "Guide",
    url: "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents",
    note: "Read the sections on context assembly and long-running work for concrete examples of just-in-time retrieval, compaction, and durable notes.",
  },
  {
    key: "claude-code-course",
    branch: "use",
    title: "Claude Code in action",
    publisher: "Anthropic",
    kind: "Course",
    url: "https://academy.claude.com/courses/claude-code-in-action",
    note: "Follow the written lessons on scoping changes, steering longer sessions, and verifying results. Using Claude Code yourself depends on your account access.",
  },
  {
    key: "stanford-cs336",
    branch: "models",
    title: "Stanford CS336 · Language Modeling from Scratch",
    publisher: "Stanford University",
    kind: "Course",
    url: "https://cs336.stanford.edu/#schedule",
    note: "Start with the public course materials on tokenization, resource accounting, and architectures. Advanced assignments may need GPU compute.",
  },
  {
    key: "hf-sft-module",
    branch: "models",
    title: "LLM Course · Supervised Fine-Tuning",
    publisher: "Hugging Face",
    kind: "Course",
    url: "https://huggingface.co/learn/llm-course/chapter11/1",
    note: "Follow the written chapter on training datasets, chat templates, supervised fine-tuning, and parameter-efficient adaptation.",
  },
  {
    key: "nvidia-cuda-intro",
    branch: "gpu",
    title: "An Even Easier Introduction to CUDA",
    publisher: "NVIDIA",
    kind: "Guide",
    url: "https://developer.nvidia.com/blog/even-easier-introduction-cuda/",
    note: "Trace a small CUDA C++ kernel through threads, blocks, and memory, then read the written profiling examples. Running them requires CUDA-capable hardware.",
  },
  {
    key: "mit-efficient",
    branch: "gpu",
    title: "MIT 6.5940 · TinyML and Efficient Deep Learning Computing",
    publisher: "MIT",
    kind: "Course",
    url: "https://hanlab.mit.edu/courses/2024-fall-65940",
    note: "Use the free slide decks for lectures 5 and 6 on quantization, then the lectures on LLM inference and acceleration. The slides support self-study.",
  },
  {
    key: "nvidia-inference-guide",
    branch: "gpu",
    title: "Mastering LLM Techniques · Inference Optimization",
    publisher: "NVIDIA",
    kind: "Guide",
    url: "https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/",
    note: "Read the technical explanations of prefill, decode, KV-cache memory, batching, and quantization before interpreting benchmark results.",
  },
  {
    key: "stanford-cs276",
    branch: "build",
    title: "Stanford CS276 · Information Retrieval and Web Search",
    publisher: "Stanford University",
    kind: "Course",
    url: "https://web.stanford.edu/class/cs276/course_schedule.html",
    note: "Read the public PDFs on indexing, scoring, and retrieval evaluation. These search fundamentals carry over to RAG retrieval.",
  },
  {
    key: "hf-agents-course",
    branch: "build",
    title: "Hugging Face Agents Course",
    publisher: "Hugging Face",
    kind: "Course",
    url: "https://huggingface.co/learn/agents-course/unit1/introduction",
    note: "Start with the written lessons on tool definitions and the agent loop, then explore the framework and retrieval units.",
  },
  {
    key: "berkeley-agents",
    branch: "build",
    title: "UC Berkeley CS194/294-196 · Large Language Model Agents",
    publisher: "UC Berkeley",
    kind: "Course",
    url: "https://rdi.berkeley.edu/llm-agents/f24",
    note: "Use the public slide decks and readings on agent foundations, compound AI systems, and workflow design for an advanced treatment.",
  },
  {
    key: "claude-mcp-course",
    branch: "build",
    title: "Introduction to Model Context Protocol",
    publisher: "Anthropic",
    kind: "Course",
    url: "https://academy.claude.com/courses/introduction-to-model-context-protocol",
    note: "Study the written lessons on MCP clients, servers, tools, resources, and prompts to see where the protocol fits in an application.",
  },
  {
    key: "google-production-ml",
    branch: "eval",
    title: "Machine Learning Crash Course · Production ML systems",
    publisher: "Google",
    kind: "Course",
    url: "https://developers.google.com/machine-learning/crash-course/production-ml-systems",
    note: "Read the module on testing deployments, comparing inference strategies, and monitoring failures across the system.",
  },
];

export const PROJECTS: readonly Project[] = [
  {
    slug: "handbook",
    category: "Core project",
    title: "Handbook assistant",
    note: "Turn a small collection of policies into a question-answering service that cites its evidence.",
    prereq: "Stage 11 · Search & RAG",
    stage: "rag",
    evidence: "A sample of answerable and unanswerable questions, retrieved passage IDs, supported-answer rate, and two failure examples.",
  },
  {
    slug: "agent-use",
    category: "Specialization project",
    title: "Review an AI-generated patch",
    note: "Run the same contained issue with two context briefs or two coding agents. Record the instructions, changes, and checks.",
    prereq: "Stage 06 · Coding agents",
    stage: "coding-agents",
    evidence: "A task brief, two comparable runs, reviewed diffs, test outcomes, and a note on where human review mattered.",
  },
  {
    slug: "agent-build",
    category: "Specialization project",
    title: "Fixed workflow versus agent",
    note: "Compare an always-retrieve assistant with a bounded assistant that can choose among read-only sources.",
    prereq: "Stage 12 · Workflows & agentic AI",
    stage: "agents",
    evidence: "Matched cases, task success, tool counts, time, and a failure breakdown.",
  },
  {
    slug: "model-comparison",
    category: "Specialization project",
    title: "Compare model variants",
    note: "Compare a base model, a tuned variant, and a quantized variant under the same test and runtime settings where supported.",
    prereq: "Stage 10 · Quantization & inference",
    stage: "quantization",
    evidence: "A configuration table, task scores, artifact sizes, latency, and documented runtime differences.",
  },
  {
    slug: "gpu-profile",
    category: "Specialization project",
    title: "Choose a serving configuration",
    note: "Choose the best observed output throughput under a p99 time-to-first-token budget of 1,000 ms. Use a repeatable live run or the recorded vLLM concurrency benchmark.",
    prereq: "Stage 09 · GPUs & CUDA",
    stage: "gpus",
    evidence: "A table of candidate settings, the highest-throughput setting that meets the budget, and any unmeasured constraints such as peak GPU memory.",
  },
];

export const SHOWCASES: readonly Showcase[] = [
  {
    category: "Coding agent",
    title: "Codex in a repository",
    note: "Follow an issue from task brief through a proposed change and command output. Compare the agent's description with the actual diff.",
    source: "codex-cli",
    stage: "coding-agents",
  },
  {
    category: "Search and evidence",
    title: "Retrieval-augmented generation",
    note: "Trace what gets indexed, what gets retrieved, and which evidence makes it into the response.",
    source: "rag-paper",
    stage: "rag",
  },
  {
    category: "GPU serving",
    title: "vLLM under concurrent load",
    note: "Read the recorded RTX 5080 Laptop GPU benchmark. Compare the fastest configuration by throughput with the best choice under a tail-latency budget.",
    source: "recorded-gpu",
    stage: "gpus",
  },
  {
    category: "Orchestration",
    title: "Stateful agent workflows",
    note: "Identify which work belongs to model calls, which belongs to tools, and where the application resumes after an interruption.",
    source: "langgraph",
    stage: "agents",
  },
];

export const EXAMPLES: Readonly<Record<string, readonly [title: string, copy: string]>> = {
  "architecture": [
    "One request through the system",
    "An employee asks, “Can I carry leave into next year?” Search returns two policy passages, the runtime receives both and generates a response, and the application verifies the linked page IDs. An outdated answer can come from the index, a missing effective date in the passage, or a generation error. Seeing which passages reached the model makes those explanations distinguishable.",
  ],
  "inference": [
    "A response contract",
    "A handbook response might have three fields: answer, status, and source_ids. Require status to be answered or unsupported. An answered response needs at least one source ID that appeared in the request, while unsupported can return an empty list. Validate these conditions before rendering links.",
  ],
  "data-evaluation": [
    "An evaluation that separates failures",
    "Take 40 questions drawn from the actual support workload. Mark the relevant page for answerable questions and deliberately include questions the handbook cannot answer. Report citation validity and grounded answers on the answerable subset, and appropriate abstention on the unanswerable subset. Each number answers a different question about how the assistant behaves.",
  ],
  "prompting": [
    "A prompt with a checkable result",
    "“Answer the employee's question using the passages below. In two sentences or fewer, state the policy and cite the source ID for each factual claim. If the passages do not specify a rule, say that the provided handbook does not answer the question.” The response is now checkable for concision, evidence, and abstention.",
  ],
  "context": [
    "What to include in a coding request",
    "For a sorting bug, provide the sort function, its caller, the failing input, and the existing ordering rule. Adding the whole build log may use context space without resolving the ambiguity. If ties should keep original order, state that explicitly and keep the tie example even if you need to shorten the rest.",
  ],
  "coding-agents": [
    "A reviewable issue",
    "“When two handbook search results share a score, preserve their original order. Keep the public function signature. Add or update a test with two equal scores and a third distinct score.” Review whether the diff tests the tie, still sorts distinct scores, and avoids changing unrelated files.",
  ],
  "pretraining": [
    "Why the loss changes",
    "On a particular training token, raising the model's assigned probability for the observed answer from 0.1 to 0.5 reduces its cross-entropy contribution from about 2.30 to 0.69 nats. The reported training loss averages contributions over many tokens, so a lower average is compatible with mistakes on individual examples.",
  ],
  "fine-tuning": [
    "Count the adapter weights",
    "A square 1,024 by 1,024 matrix has 1,048,576 entries. A rank-8 update can be factored into matrices of size 1,024 by 8 and 8 by 1,024, with 16,384 trainable entries in total. This count describes one matrix update and leaves the original matrix loaded.",
  ],
  "gpus": [
    "Make the latency-metric choice explicit",
    "An interactive assistant with a p99 first-token target of 1,000 ms should compare every reported p99 with that threshold before ranking throughput. Concurrency 32 meets the target in the recorded run at 996.2 ms, but its margin is only 3.8 ms. A rollout decision would need repeated runs and a memory measurement.",
  ],
  "quantization": [
    "Estimate file size before measuring runtime",
    "One billion weights need about 2 GB at 16 bits per weight and 0.5 GB at 4 bits per weight, using decimal units and ignoring scales and metadata. Compare that estimate with the artifact on disk. Then measure resident memory and latency separately because the serving process holds more than its weights.",
  ],
  "rag": [
    "Two scores for the same question",
    "Suppose the known evidence is page H-17. Your three retrieved chunks include H-17, but the model cites H-05 for an unsupported claim. Retrieval found the right evidence, while answer grounding failed. Both results belong in the evaluation.",
  ],
  "agents": [
    "Give the agent two clear ways to finish",
    "A handbook router can call search_policy or lookup_glossary. It finishes with an answer and valid citations when it finds evidence, or returns a clarification when evidence is insufficient. A three-call budget prevents repeated retries from turning one unanswered question into an open-ended task.",
  ],
  "frameworks": [
    "Use the same tool contract in both versions",
    "Define search_policy with a query string and a bounded result count. Return document IDs and text. A direct Python implementation can import the function, and an MCP integration can expose an equivalent tool to a client. Keep the evaluation and allowed document set fixed while comparing them.",
  ],
  "reliability": [
    "A release gate with a recovery path",
    "Imagine a candidate that improves the held-out answer score but doubles p99 latency under the same test traffic. Keep the prior configuration available, inspect retrieval and model timing separately, and check the agreed latency threshold before increasing exposure.",
  ],
};
