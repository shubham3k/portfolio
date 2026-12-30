export const PROFILE = {
  name: "Shubham Kushwaha",
  handle: "shubham.kushwaha",
  role: "AI Engineer · Agentic Systems & Voice AI",
  availability: "Open to AI Engineering roles",
  email: "shubhamkushwaha2536@gmail.com",
  phone: "+91 95198 30503",
  // TODO: Replace with your exact profile URL
  github: "https://github.com/shubham3k",
  linkedin: "https://linkedin.com/in/",
  headline:
    "I build production AI systems — agentic applications, real-time voice agents, and RAG pipelines.",
  subheadline:
    "Bilingual voice agents, RAG chatbots, multi-modal retrieval, and GenAI automation — engineered to be fast, reliable, and actually shipped.",
  metrics: [
    { value: "200K+", label: "embeddings indexed" },
    { value: "<500ms", label: "RAG query latency" },
    { value: "89%", label: "semantic cache hit" },
    { value: "50+", label: "workflows automated" },
  ],
};

export type ProjectCategory = "Voice AI" | "RAG & Agents" | "MCP & SIEM" | "Automation";

export interface CaseStudy {
  id: string;
  fig: string;
  title: string;
  category: ProjectCategory;
  context: string;
  period: string;
  /** One-line result or scope shown next to the title. */
  proof: string;
  summary: string;
  /** Compact architecture flow rendered inline on the card. */
  pipeline: string[];
  problem: string;
  approach: string[];
  outcomes: { label: string; value: string }[];
  stack: string[];
  caveat?: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "digipanda-voice-ai",
    fig: "01",
    title: "Bilingual Voice Agents",
    category: "Voice AI",
    context: "digiPanda Consulting",
    period: "2026",
    proof: "EN + HI · live calls",
    summary:
      "Production English/Hindi voice agents handling lead qualification, objection handling, and human handoffs for real-estate and insurance clients.",
    pipeline: ["WebRTC", "VAD + STT", "LLM agent", "CRM tools", "TTS"],
    problem:
      "Callers switch between English and Hindi mid-sentence, interrupt, and expect instant answers — while downstream CRM APIs lag or fail mid-call.",
    approach: [
      "Streaming LiveKit pipeline over WebRTC: VAD and turn detection → STT → LLM → TTS.",
      "Barge-in handling that flushes active TTS playback the moment the caller speaks.",
      "Mid-call function tools read and write lead state in CRM APIs with structured outputs and fallback paths.",
      "Transcript monitoring loop to spot failure modes and tighten prompts and routing.",
    ],
    outcomes: [
      { value: "EN / HI", label: "Bilingual calls" },
      { value: "WebRTC", label: "Streaming transport" },
      { value: "50+", label: "Workflows shipped" },
      { value: "E2E", label: "System ownership" },
    ],
    stack: ["LiveKit Agents", "WebRTC", "Whisper", "ElevenLabs", "Python", "REST APIs"],
  },
  {
    id: "personal-life-os",
    fig: "02",
    title: "Personal Life OS",
    category: "RAG & Agents",
    context: "Independent",
    period: "2026",
    proof: "92% accuracy · <500ms",
    summary:
      "Multi-modal RAG over notes, screenshots, and voice memos, with hybrid retrieval, a 4-provider LLM fallback chain, and persistent agent memory.",
    pipeline: ["Text · OCR · Audio", "Hybrid retrieval", "4-LLM fallback", "Agent + memory"],
    problem:
      "Personal knowledge spans notes, screenshots, and voice memos in different formats — and single-provider LLM wrappers fail silently on rate limits.",
    approach: [
      "Unified ingestion normalizing text, OCR images, and Whisper transcripts into typed chunks.",
      "Hybrid retrieval — dense HNSW on ChromaDB and pgvector plus lexical matching — across 200K+ embeddings.",
      "Fallback chain Groq → Cerebras → Gemini → Ollama behind circuit breakers, retries, and Pydantic validation.",
      "Semantic cache (89% hit rate) and a pgvector-backed memory layer for multi-step agent tasks.",
    ],
    outcomes: [
      { value: "92%", label: "Retrieval accuracy" },
      { value: "<500ms", label: "Query latency" },
      { value: "89%", label: "Cache hit rate" },
      { value: "200K+", label: "Indexed corpus" },
    ],
    stack: ["Python", "FastAPI", "LangChain", "ChromaDB", "pgvector", "Whisper", "AWS EC2"],
    caveat:
      "Ollama runs as a zero-cost local backstop when every cloud provider trips.",
  },
  {
    id: "seceon-mcp-siem",
    fig: "03",
    title: "MCP Server & SIEM Pipeline",
    category: "MCP & SIEM",
    context: "Seceon Inc.",
    period: "2025 – 2026",
    proof: "MCP · live telemetry",
    summary:
      "MCP server integrations and Python log-normalization pipelines that let LLM agents query live firewall and network security data.",
    pipeline: ["Firewall logs", "Python / REST", "Normalized JSON", "MCP tools", "LLM agent"],
    problem:
      "Firewall and network-device logs arrive in inconsistent schemas at high volume, making direct LLM reasoning over them brittle.",
    approach: [
      "Implemented MCP server endpoints and tool schemas exposing live SIEM data safely to LLM agents.",
      "Built Python/REST ingestion normalizing heterogeneous firewall and device logs into AI-ready JSON.",
      "Contributed to high-volume event-stream services supporting AI-based classification.",
    ],
    outcomes: [
      { value: "MCP", label: "Tool protocol" },
      { value: "SIEM", label: "Security domain" },
      { value: "Live", label: "Event streams" },
      { value: "JSON", label: "AI-ready schema" },
    ],
    stack: ["MCP", "Python", "FastAPI", "REST", "Structured Outputs", "Event Streams"],
  },
  {
    id: "n8n-agency-suite",
    fig: "04",
    title: "Agency Automation Suite",
    category: "Automation",
    context: "Production deployment",
    period: "2026",
    proof: "~60s strategy brief",
    summary:
      "Containerized GenAI workflows behind Nginx and HTTPS on AWS EC2, automating client onboarding, captions, and weekly campaign reports.",
    pipeline: ["Webhook intake", "n8n workflow", "Gemini API", "Brief / report"],
    problem:
      "Creative agency teams spent hours each week on manual intake extraction, brief drafting, and reporting across spreadsheets and chat threads.",
    approach: [
      "Self-hosted n8n orchestrated with Docker, reverse-proxied through Nginx with TLS on AWS EC2.",
      "Onboarding workflow turning intake forms into a structured strategy brief in ~60 seconds via Gemini.",
      "Automated caption generation and weekly campaign performance digests.",
    ],
    outcomes: [
      { value: "~60s", label: "Strategy brief" },
      { value: "3", label: "HTTPS workflows" },
      { value: "Docker", label: "On AWS EC2" },
      { value: "Gemini", label: "LLM API" },
    ],
    stack: ["n8n", "Gemini API", "Docker", "Nginx", "AWS EC2", "Webhooks"],
  },
];

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  summary: string;
  highlights: string[];
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: "AI Automation Engineer · Agentic Systems & Voice AI",
    company: "digiPanda Consulting Pvt. Ltd.",
    period: "Mar – Nov 2026",
    summary: "Owned production voice agents and automation systems end to end.",
    highlights: [
      "Built bilingual (EN/HI) voice agents on LiveKit: streaming WebRTC → STT → LLM → TTS with VAD, turn detection, and natural barge-in.",
      "Shipped mid-call CRM tools and API integrations with structured outputs, response validation, and fallback paths.",
      "Shipped 50+ multi-step workflows across n8n, Make.com, and Zapier, replacing manual handoffs.",
    ],
  },
  {
    role: "Software Engineer Intern · AI Platform & MCP Server",
    company: "Seceon Inc.",
    period: "Aug 2025 – Jan 2026",
    summary: "Brought live security telemetry into LLM agents.",
    highlights: [
      "Built MCP server integrations and tool-calling pipelines for live SIEM queries.",
      "Normalized high-volume firewall and network-device logs into structured, AI-ready JSON with Python and REST services.",
      "Supported event-stream backends used for AI-based classification.",
    ],
  },
];

export interface Certification {
  name: string;
  issuer?: string;
}

export const EDUCATION = {
  degree: "B.Tech, Computer Science and Engineering",
  school: "Kashi Institute of Technology, Varanasi",
  period: "2022 – 2026",
  cgpa: "7.49",
  practice: "160+ LeetCode problems solved",
  certifications: [
    { name: "DevOps on Google Cloud", issuer: "KodeKloud" },
    { name: "GIS", issuer: "IIRS & ISRO" },
    { name: "McKinsey Forward Program" },
  ] as Certification[],
};

export interface SkillGroup {
  label: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    label: "Voice AI",
    items: ["LiveKit Agents", "WebRTC", "VAD / Turn Detection", "Barge-in Handling", "Whisper", "ElevenLabs"],
  },
  {
    label: "Agentic & LLM",
    items: ["OpenAI", "Anthropic", "Gemini", "MCP Servers", "LangGraph", "LangChain", "Pydantic"],
  },
  {
    label: "RAG & Data",
    items: ["ChromaDB", "pgvector", "HNSW Indexing", "Hybrid Search", "Semantic Caching", "PostgreSQL", "MongoDB"],
  },
  {
    label: "Backend",
    items: ["Python", "FastAPI", "asyncio", "Node.js", "TypeScript", "Circuit Breakers", "Rate Limiting"],
  },
  {
    label: "Cloud & Automation",
    items: ["AWS (EC2, S3)", "Docker", "Nginx", "GitHub Actions", "Linux", "n8n", "Make.com", "Zapier"],
  },
];
