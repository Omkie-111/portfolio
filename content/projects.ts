import { projectSchema } from "./schema.ts";
import { z } from "zod";

/**
 * Project index, newest first.
 *
 * Every entry traces to a line on the resume. The old portfolio's BioPrid,
 * TuneMentor and Image Reducer entries are gone — they appear on no current
 * resume, and the resume is authoritative. (If that work should be shown, it
 * belongs on the resume first; then it can be added back here.)
 *
 * `caseStudy: true` requires `content/case-studies/<slug>.mdx` to exist.
 * `scripts/check-content.ts` enforces that in both directions.
 */
export const projects = z.array(projectSchema).parse([
  {
    slug: "ai-conversation-simulator",
    title: "AI Conversation Simulator",
    org: "Knowmax",
    period: "05/2026 — 07/2026",
    start: "2026-05",
    blurb:
      "Live voice role-plays for contact-centre agent training, with a two-tier grading engine that scores policy adherence deterministically before an LLM judges conversation quality.",
    stack: [
      "Python",
      "Azure OpenAI",
      "Whisper",
      "LLM-as-judge",
      "VLM",
      "WebSockets",
      "Redis",
    ],
    metricIds: [],
    caseStudy: true,
    closedSource: true,
  },
  {
    slug: "vision-language-guides",
    title: "Vision-Language UI Guide Pipeline",
    org: "Knowmax",
    period: "2025 — 2026",
    start: "2025-11",
    blurb:
      "Finds UI elements in product screenshots with CLIP and OWL-ViT, then assembles them into step-by-step picture guides — cutting manual annotation by about 60%.",
    stack: ["CLIP", "OWL-ViT", "OpenCV", "Python", "InternVL"],
    metricIds: ["annotation-reduction"],
    caseStudy: false,
    closedSource: true,
  },
  {
    slug: "region-aware-content-pipelines",
    title: "Region-Aware Content Pipelines",
    org: "Knowmax",
    period: "2025 — 2026",
    start: "2025-10",
    blurb:
      "Multi-provider content generation on Azure OpenAI and Vertex AI for 20+ enterprise clients across the EU and Middle East, routing each request so data never leaves its region.",
    stack: ["Azure OpenAI", "Vertex AI", "Python", "FastAPI"],
    metricIds: ["enterprise-clients", "content-time"],
    caseStudy: false,
    closedSource: true,
  },
  {
    slug: "agentic-rag-retrieval",
    title: "Agentic RAG for Enterprise Knowledge",
    org: "Knowmax",
    period: "2025 — 2026",
    start: "2025-09",
    blurb:
      "Retrieval agents over client knowledge bases — query planning, Typesense retrieval, reranking, and grounded synthesis. In production for 10+ clients.",
    stack: ["LangChain", "Typesense", "Python", "Azure OpenAI"],
    metricIds: ["rag-clients"],
    caseStudy: false,
    closedSource: true,
  },
  {
    slug: "realtime-call-pipeline",
    title: "Real-Time Call Transcription & Analysis",
    org: "Darwix AI",
    period: "01/2025 — 08/2025",
    start: "2025-02",
    blurb:
      "Streaming transcription, analysis and RAG retrieval for 100K+ sales calls a month, held end to end under two seconds.",
    stack: [
      "Python",
      "TypeScript",
      "Whisper",
      "Redis",
      "Docker",
      "LangChain",
      "PostgreSQL",
    ],
    metricIds: ["calls-per-month", "pipeline-latency", "insight-accuracy"],
    caseStudy: true,
    closedSource: true,
  },
  {
    slug: "qlora-llama3-whisper",
    title: "QLoRA Fine-Tuning: Llama 3 + Whisper",
    org: "Darwix AI",
    period: "01/2025 — 08/2025",
    start: "2025-01",
    blurb:
      "4-bit QLoRA fine-tunes on A100s with an evaluation harness gating every release — about 18% more accurate, and small enough to serve both models in production.",
    stack: [
      "PyTorch",
      "QLoRA",
      "PEFT",
      "LLaMA Factory",
      "Hugging Face",
      "vLLM",
      "CUDA",
    ],
    metricIds: ["finetune-accuracy", "eval-iterations"],
    caseStudy: true,
    closedSource: true,
  },
  {
    slug: "outbound-calling-agent",
    title: "Outbound Calling Agent",
    org: "Darwix AI",
    period: "05/2025 — 08/2025",
    start: "2025-05",
    blurb:
      "A conversational agent that runs outbound customer calls end to end — LangChain orchestration, GPT-4o mini, RAG over PostgreSQL, Twilio for telephony.",
    stack: ["LangChain", "GPT-4o mini", "PostgreSQL", "Twilio", "Python"],
    metricIds: [],
    caseStudy: false,
    closedSource: true,
  },
  {
    slug: "ssp-backend",
    title: "Supply-Side Platform Backend",
    org: "Xeloop Media",
    period: "01/2024 — 12/2024",
    start: "2024-01",
    blurb:
      "Ad-tech SSP serving 100+ clients and 1,000+ concurrent users at near-100% uptime, about 90% faster than the system it replaced.",
    stack: ["Django", "FastAPI", "Celery", "Redis", "Docker", "Nginx"],
    metricIds: ["ssp-concurrency", "deploy-time"],
    caseStudy: false,
    closedSource: true,
  },
]);

/** Projects with a full written case study, in index order. */
export const caseStudyProjects = projects.filter((p) => p.caseStudy);

/** Front-page selection. */
export const featuredProjects = projects.slice(0, 4);

export function projectBySlug(slug: string) {
  return projects.find((p) => p.slug === slug);
}
