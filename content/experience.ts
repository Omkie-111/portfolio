import { roleSchema } from "./schema.ts";
import { z } from "zod";

/**
 * Roles, newest first.
 *
 * Titles and dates are copied from the resume verbatim — this is where the old
 * surfaces disagreed most (the same Darwix role was "AI Engineer" on the
 * resume, "Software Development Engineer (Artificial Intelligence)" on the
 * portfolio, and "Software Development Engineer" on GitHub). Bullets are
 * rewritten outcome-first but say nothing the resume doesn't.
 *
 * Two roles on the old portfolio — StudyAsan and Tex Pvt. Ltd. — are
 * intentionally absent: they are not on the authoritative resume.
 */
export const experience = z.array(roleSchema).parse([
  {
    company: "Knowmax",
    title: "AI/ML Engineer",
    location: "Gurugram, India",
    period: "08/2025 — Present",
    start: "2025-08",
    end: "present",
    bullets: [
      "Built the AI conversation simulator for agent training. The platform could only grade agents with static quizzes before; now they run live voice role-plays scored as they speak.",
      "Put together a vision-language pipeline (CLIP, OWL-ViT, OpenCV) that finds UI elements on screen and turns them into step-by-step picture guides. Manual annotation work dropped by about 60%.",
      "Shipped region-aware AI content pipelines on Azure OpenAI and Vertex AI for 20+ enterprise clients in the EU and Middle East, which meant getting data residency and compliance right per region. Content creation time fell roughly 40%.",
      "Deployed agentic RAG (LangChain, Typesense) for enterprise knowledge retrieval, now running for 10+ clients.",
    ],
    stack: [
      "Python",
      "Azure OpenAI",
      "Vertex AI",
      "LangChain",
      "Typesense",
      "CLIP",
      "OWL-ViT",
      "OpenCV",
    ],
  },
  {
    company: "Darwix AI",
    title: "AI Engineer",
    location: "Gurugram, India",
    period: "01/2025 — 08/2025",
    start: "2025-01",
    end: "2025-08",
    bullets: [
      "Fine-tuned Llama 3 and Whisper with QLoRA on A100s, using 4-bit quantization and mixed-precision training. Accuracy went up about 18%, and the memory footprint dropped enough to serve both in production.",
      "Built the real-time transcription and analysis pipeline (Python, TypeScript, Redis, Docker) that handles 100K+ sales calls a month, with a RAG layer on top, end to end in under two seconds.",
      "Set up an LLM evaluation framework (BLEU, ROUGE, semantic similarity) and ran it across 10+ fine-tuning iterations. Nothing regressed after deployment.",
      "Designed the human-in-the-loop feedback pipeline for win-call analysis, taking insight extraction accuracy up 25% over three months.",
    ],
    stack: [
      "Python",
      "TypeScript",
      "PyTorch",
      "QLoRA",
      "Llama 3",
      "Whisper",
      "Redis",
      "Docker",
      "LangChain",
    ],
  },
  {
    company: "Xeloop Media",
    title: "Software Development Engineer",
    location: "Lucknow, India",
    period: "01/2024 — 12/2024",
    start: "2024-01",
    end: "2024-12",
    bullets: [
      "Designed and scaled an SSP backend (Django, FastAPI, Celery, Redis, Docker, Nginx) for 100+ clients and 1,000+ concurrent users — about 90% faster than what it replaced, at near-100% uptime.",
      "Set up GitLab CI/CD pipelines with Docker containerization and got deployment time down from 2 hours to 15 minutes.",
    ],
    stack: [
      "Django",
      "FastAPI",
      "Celery",
      "Redis",
      "Docker",
      "Nginx",
      "PostgreSQL",
      "GitLab CI",
    ],
  },
]);

export const currentRole = experience[0];
