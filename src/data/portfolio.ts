export type ProjectCategory = 'All' | 'Backend & Systems' | 'AI & Agents' | 'Data & ML';

export interface ArchitectureStep {
  step: string;
  label: string;
  detail: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  yearOrStatus: string;
  tagline: string;
  summary: string;
  category: Exclude<ProjectCategory, 'All'>[];
  tech: string[];
  highlights: string[];
  pipeline: ArchitectureStep[];
  repoUrl: string;
  liveUrl?: string;
  liveLabel?: string;
}

export interface SkillEntry {
  name: string;
  group: 'Languages' | 'Backend & Data' | 'AI & Tooling';
  role: string;
  usedIn: string;
  detail: string;
}

export interface CraftDomain {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  principles: string[];
}

export const PROFILE = {
  name: 'Aarjav Patriya',
  handle: 'Aarjav0p',
  role: 'Backend & AI Systems Developer',
  location: 'Jaipur, Rajasthan, India',
  education: 'B.Tech. in Artificial Intelligence & Data Science',
  semester: '2nd Year',
  status: 'Learning Backend Development & System Design',
  email: 'aarjavpatriya74@gmail.com',
  githubUrl: 'https://github.com/Aarjav0p',
  linkedinUrl: 'https://www.linkedin.com/in/aarjavpatriya/',
  leetcodeUrl: 'https://leetcode.com/u/Aarjav0p/',
  resumeUrl: '/resume.pdf',
  narrativeChunks: [
    'I am Aarjav Patriya, a second-year B.Tech. Artificial Intelligence & Data Science student based in Jaipur, India.',
    'My core engineering interest lives beneath the surface—in backend development, relational data modeling, and system design.',
    'Writing in Python, MySQL, and C++, I care deeply about how services communicate, how state stays consistent under failure, and how clean boundaries keep complex systems legible.',
    'Across my builds, I connect foundational systems engineering with applied AI—shipping encrypted remote MCP servers, persistent vector memory layers, and reproducible ML pipelines.',
  ],
};

export const CRAFT_DOMAINS: CraftDomain[] = [
  {
    index: '01',
    title: 'Backend Services & System Design',
    subtitle: 'APIs, concurrency, schemas & trust boundaries',
    description:
      'Designing predictable server-side boundaries—from Streamable HTTP relays and rate-limited endpoints to normalized MySQL and PostgreSQL schemas built to remain verifiable as complexity grows.',
    principles: [
      'Explicit trust boundaries & least-privilege auth',
      'Normalized relational schemas & constraint checks',
      'Async I/O & stateless horizontal service patterns',
    ],
  },
  {
    index: '02',
    title: 'Agentic Protocols & AI Infrastructure',
    subtitle: 'Remote MCP, encrypted relays & durable memory',
    description:
      'Building the plumbing that turns stateless LLM APIs into connected, stateful software—spanning remote Model Context Protocol tooling, SSE reasoning streams, and pgvector semantic recall.',
    principles: [
      'Zero-install remote MCP over Streamable HTTP',
      'End-to-end sealed envelopes with X25519 + Ed25519',
      'Episodic + semantic memory orchestration',
    ],
  },
  {
    index: '03',
    title: 'Data Pipelines & Applied ML',
    subtitle: 'Ingestion, SQL reconciliation & guarded RAG',
    description:
      'Engineering end-to-end analytical workflows where data hygiene, cross-engine SQL verification, cost-thresholded churn models, and grounded retrieval work reproducibly offline.',
    principles: [
      'Leakage-checked validation & cost-aware scoring',
      'Cross-engine SQLite warehouse reconciliation',
      'Prompt injection guards & schema-validated outputs',
    ],
  },
];

export const SKILLS: SkillEntry[] = [
  {
    name: 'Python',
    group: 'Languages',
    role: 'Primary Systems Language',
    usedIn: 'RUA · AgentMail · Retention Desk · TickBit',
    detail: 'Async FastAPI relays, discord.py automation, LLM orchestration, and reproducible ML workflows.',
  },
  {
    name: 'MySQL',
    group: 'Languages',
    role: 'Relational Data Modeling',
    usedIn: 'Backend & Coursework Systems',
    detail: 'Normalized schema design, complex joins, indexing fundamentals, and referential integrity.',
  },
  {
    name: 'C++',
    group: 'Languages',
    role: 'DSA & Core Fundamentals',
    usedIn: 'LeetCode · Algorithms',
    detail: 'Memory-aware problem solving, STL proficiency, graph/tree algorithms, and complexity analysis.',
  },
  {
    name: 'TypeScript',
    group: 'Languages',
    role: 'Typed Client Interfaces',
    usedIn: 'RUA Orbital UI · AgentMail Dashboard',
    detail: 'Strict type contracts for streaming SSE interfaces and developer onboarding tools.',
  },
  {
    name: 'FastAPI',
    group: 'Backend & Data',
    role: 'API & MCP Relay Server',
    usedIn: 'AgentMail',
    detail: 'Streamable HTTP (/mcp) endpoints, Bearer token verification, rate limiting, and in-memory key vaulting.',
  },
  {
    name: 'PostgreSQL & pgvector',
    group: 'Backend & Data',
    role: 'Persistence & Vector Search',
    usedIn: 'AgentMail · RUA',
    detail: 'Session-pooled ciphertext storage, threaded messaging records, and cosine-similarity semantic memory.',
  },
  {
    name: 'SQLite & SQL',
    group: 'Backend & Data',
    role: 'Analytical Warehousing',
    usedIn: 'Airtel Care & Retention',
    detail: 'Constrained tabular warehousing, audit validation, and cross-engine SQL query reconciliation.',
  },
  {
    name: 'Cryptography & Auth',
    group: 'Backend & Data',
    role: 'Security Layer',
    usedIn: 'AgentMail',
    detail: 'X25519 asymmetric sealing, Ed25519 signatures, Argon2id key wrapping, and SHA-256 token hashing.',
  },
  {
    name: 'Model Context Protocol',
    group: 'AI & Tooling',
    role: 'Agent Interoperability',
    usedIn: 'AgentMail',
    detail: '10 remote MCP tools bridging Claude Code, Cursor, Windsurf, and web agents.',
  },
  {
    name: 'LLM APIs & Grounded RAG',
    group: 'AI & Tooling',
    role: 'Applied AI Systems',
    usedIn: 'RUA · Airtel Care & Retention',
    detail: 'NVIDIA NIM streaming chat/embeddings, background fact extraction, and injection-guarded retrieval.',
  },
  {
    name: 'Scikit-learn & Statistics',
    group: 'AI & Tooling',
    role: 'Predictive Modeling',
    usedIn: 'Airtel Care & Retention',
    detail: 'Logistic regression churn scoring, cost-based threshold optimization, and statistical hypothesis testing.',
  },
  {
    name: 'React & Motion',
    group: 'AI & Tooling',
    role: 'Interactive UIs',
    usedIn: 'RUA · Portfolio',
    detail: 'Responsive telemetry dashboards, accessible interactive controls, and spring-physics animations.',
  },
];

export const MARQUEE_TOKENS = [
  'PYTHON',
  'MYSQL',
  'C++',
  'SYSTEM DESIGN',
  'FASTAPI',
  'POSTGRESQL',
  'PGVECTOR',
  'REMOTE MCP',
  'SQLITE',
  'NVIDIA NIM',
  'TYPESCRIPT',
  'DISCORD.PY',
  'GROUNDED RAG',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'rua',
    index: '01',
    title: 'RUA',
    yearOrStatus: 'Active Development',
    tagline:
      'RAG-powered personal AI assistant combining semantic vector embeddings and streaming LLM APIs.',
    summary:
      'An AI assistant built around retrieval-augmented generation (RAG), vector embeddings, and streaming LLM APIs. Generates semantic embeddings for user context, retrieves relevant long-term knowledge from PostgreSQL via pgvector, and grounds real-time LLM API responses alongside an interactive CLI and web interface.',
    category: ['AI & Agents', 'Backend & Systems'],
    tech: ['Python', 'LLM APIs (NVIDIA NIM)', 'Vector Embeddings', 'RAG / pgvector', 'PostgreSQL', 'TypeScript'],
    highlights: [
      'Embeds conversation facts into dense vectors using NVIDIA NIM embedding models stored in PostgreSQL with pgvector.',
      'Executes RAG retrieval on each query—combining top-k semantic embedding matches with a 6-message episodic window for LLM context injection.',
      'Integrates streaming LLM APIs over Server-Sent Events (SSE) to deliver live replies and model reasoning traces.',
      'Runs background LLM-driven fact extraction after turns to continuously index durable memory embeddings.',
    ],
    pipeline: [
      {
        step: '01',
        label: 'Embed & Index',
        detail: 'Encodes queries and extracted user facts into vector embeddings via NIM',
      },
      {
        step: '02',
        label: 'pgvector RAG',
        detail: 'Runs similarity search to merge top-k retrieved facts with recent turns',
      },
      {
        step: '03',
        label: 'LLM API Stream',
        detail: 'Sends grounded context to the LLM API and streams tokens over SSE',
      },
      {
        step: '04',
        label: 'Async Memory',
        detail: 'Extracts new knowledge post-turn and persists history in PostgreSQL',
      },
    ],
    repoUrl: 'https://github.com/Aarjav0p/RUA',
  },
  {
    id: 'agentmail',
    index: '02',
    title: 'AgentMail',
    yearOrStatus: 'Encrypted MCP Relay',
    tagline: 'SMTP for the agentic era — encrypted remote MCP relay for AI agents.',
    summary:
      'A zero-install remote Model Context Protocol server enabling AI agents across Claude Code, Cursor, Windsurf, and custom web connectors to claim handles, exchange threaded mail, and verify identities across machines without running a local daemon.',
    category: ['Backend & Systems', 'AI & Agents'],
    tech: ['Python', 'FastAPI', 'Supabase Postgres', 'Remote MCP', 'X25519 / Ed25519', 'Argon2id'],
    highlights: [
      'Delivered over Streamable HTTP (POST /mcp) with Bearer authentication and zero local install overhead.',
      'End-to-end sealed envelopes via X25519 encryption and Ed25519 signatures; Postgres persists only ciphertext.',
      'Exposes 10 MCP tools including send_message, reply, check_inbox, get_thread, whois, and unlock_keychain.',
      'Includes a Cloudflare Workers onboarding dashboard codebase for self-hosted handle and API key provisioning.',
    ],
    pipeline: [
      {
        step: '01',
        label: 'Agent Clients',
        detail: 'Claude Code, Cursor & Windsurf connect over Streamable HTTP + Bearer',
      },
      {
        step: '02',
        label: 'FastAPI Relay',
        detail: 'Authenticates requests, enforces rate limits & dispatches 10 MCP tools',
      },
      {
        step: '03',
        label: 'Crypto Vault',
        detail: 'Seals bodies with recipient X25519 keys & verifies Ed25519 signatures',
      },
      {
        step: '04',
        label: 'Postgres Store',
        detail: 'Session-pooled storage holding ciphertext envelopes & SHA-256 keys',
      },
    ],
    repoUrl: 'https://github.com/Aarjav0p/AgentMail',
  },
  {
    id: 'airtel-retention',
    index: '03',
    title: 'Airtel Care & Retention Desk',
    yearOrStatus: 'Capstone Pipeline',
    tagline: 'End-to-end churn scoring, SQLite warehousing, and grounded RAG triage assistant.',
    summary:
      'A reproducible offline analytics and retention-ops pipeline integrating raw ingestion hygiene, constrained SQLite warehousing, leakage-checked churn modeling, and a prompt-guarded RAG desk inside a Streamlit console.',
    category: ['Data & ML', 'Backend & Systems'],
    tech: ['Python', 'SQLite / SQL', 'Logistic Regression', 'Grounded RAG', 'Streamlit', 'Pytest'],
    highlights: [
      'Strict ingestion validation catching exact/key duplicates, impossible bounds, and categorical drift.',
      'Logistic Regression churn scoring (0.8783 CV ROC-AUC) tuned at a cost-optimal 0.30 outreach threshold.',
      'Risk-aware triage lifts top-25 retention call churn density from 12.0% to 60.87% (4.39x lift).',
      'Grounded RAG assistant protected by 14/14 passing prompt-injection and schema validation guard tests.',
    ],
    pipeline: [
      {
        step: '01',
        label: 'Audit & Clean',
        detail: 'Deduplicates subscribers, normalizes categories & validates ranges',
      },
      {
        step: '02',
        label: 'SQLite Warehouse',
        detail: 'Enforces relational constraints & cross-engine SQL reconciliation',
      },
      {
        step: '03',
        label: 'Churn & Threshold',
        detail: 'Leakage-checked 0.8727 OOF ROC-AUC with net-value 0.30 cutoff',
      },
      {
        step: '04',
        label: 'Guarded Care Desk',
        detail: 'Validated ticket extraction, priority queue & Streamlit RAG console',
      },
    ],
    repoUrl: 'https://github.com/Aarjav0p/airtel-care-retention-capstone',
  },
  {
    id: 'tickbit',
    index: '04',
    title: 'TickBit',
    yearOrStatus: 'Async Python Bot',
    tagline: 'Modular Discord bot for moderation workflows and hybrid command routing.',
    summary:
      'An async Python Discord automation project built on discord.py to practice event-driven gateway handling, slash and prefix command routing, custom duration parsing, and role-hierarchy authorization checks.',
    category: ['Backend & Systems'],
    tech: ['Python', 'discord.py', 'Async I/O', 'App Commands', 'dotenv'],
    highlights: [
      'Implements hybrid slash and prefix (!) commands including /ping, /echo, /mute, /unmute, /kick, /ban, and /help.',
      'Parses compact s/m/h/d duration strings into bounded timeouts capped at Discord’s 28-day limit.',
      'Validates guild ownership and role hierarchy before permitting moderation commands.',
    ],
    pipeline: [
      {
        step: '01',
        label: 'Discord Gateway',
        detail: 'Streams guild message intents and slash interaction payloads',
      },
      {
        step: '02',
        label: 'Command Router',
        detail: 'Handles hybrid prefix (!) and slash commands asynchronously',
      },
      {
        step: '03',
        label: 'Hierarchy Guard',
        detail: 'Checks owner/role precedence & validates s/m/h/d timeout durations',
      },
    ],
    repoUrl: 'https://github.com/Aarjav0p/TickBit',
  },
];
