import { profileSchema } from "./schema.ts";

/**
 * The single source of truth for every fact about Om that appears anywhere —
 * the site, the /resume page, the OG images, the terminal, and the generated
 * GitHub profile README.
 *
 * Ground rule: the resume PDF is authoritative. If a number is not on the
 * resume it does not belong here. (The previous GitHub README claimed several
 * figures that appeared nowhere else — 90% STT accuracy, 35% perf improvement,
 * 10K concurrent users, 30% fewer production issues. Those are retired.)
 */
export const profile = profileSchema.parse({
  name: "Om Pachauli",
  role: "AI/ML Engineer",
  location: "Gurugram, India",
  email: "ompachauli007@gmail.com",
  phone: "+91 8887965397",

  tagline: "I build LLM systems that run in production — not just in notebooks.",

  summary:
    "AI/ML engineer with 2+ years shipping LLM systems that hold up under real load. I fine-tuned Llama 3 and Whisper with QLoRA on A100s, kept a real-time transcription pipeline under two seconds at 100K+ calls a month, and put agentic RAG in front of enterprise knowledge bases for clients across the EU and Middle East. Day to day the work is agent orchestration, evaluation, and inference optimization.",

  now: {
    company: "Knowmax",
    since: "August 2025",
    lines: [
      "Building the AI conversation simulator — agents used to be graded by static quizzes; now they run live voice role-plays scored as they speak.",
      "A vision-language pipeline that locates UI elements on screen and turns them into step-by-step picture guides.",
      "Region-aware content pipelines on Azure OpenAI and Vertex AI, with data residency handled per region.",
    ],
  },

  links: {
    github: "https://github.com/Omkie-111",
    linkedin: "https://linkedin.com/in/om-pachauli",
    // Update this after the first deploy of the rebuilt site.
    site: "https://portfolio-one-psi-88b9h6eelk.vercel.app",
    resume: "/om-pachauli-resume.pdf",
  },

  githubUser: "Omkie-111",

  /**
   * Every figure that appears in copy lives here once. `scripts/check-content.ts`
   * asserts that each project's `metricIds` resolves against this list.
   */
  metrics: [
    {
      id: "calls-per-month",
      value: "100K+",
      unit: "calls / month",
      label: "sales calls through the real-time transcription and analysis pipeline",
      source: "Darwix AI",
    },
    {
      id: "pipeline-latency",
      value: "<2s",
      unit: "end to end",
      label: "transcription, analysis and RAG retrieval, start to finish",
      source: "Darwix AI",
    },
    {
      id: "finetune-accuracy",
      value: "+18%",
      unit: "accuracy",
      label: "on Llama 3 and Whisper after QLoRA fine-tuning",
      source: "Darwix AI",
    },
    {
      id: "insight-accuracy",
      value: "+25%",
      unit: "extraction accuracy",
      label: "win-call insight extraction, over three months of human-in-the-loop feedback",
      source: "Darwix AI",
    },
    {
      id: "eval-iterations",
      value: "10+",
      unit: "fine-tuning iterations",
      label: "run through the evaluation framework with nothing regressing after deployment",
      source: "Darwix AI",
    },
    {
      id: "annotation-reduction",
      value: "−60%",
      unit: "manual annotation",
      label: "once the vision-language guide pipeline shipped",
      source: "Knowmax",
    },
    {
      id: "content-time",
      value: "−40%",
      unit: "content creation time",
      label: "across region-aware AI content pipelines",
      source: "Knowmax",
    },
    {
      id: "enterprise-clients",
      value: "20+",
      unit: "enterprise clients",
      label: "in the EU and Middle East, each with its own data-residency rules",
      source: "Knowmax",
    },
    {
      id: "rag-clients",
      value: "10+",
      unit: "clients",
      label: "running agentic RAG for enterprise knowledge retrieval",
      source: "Knowmax",
    },
    {
      id: "ssp-concurrency",
      value: "1,000+",
      unit: "concurrent users",
      label: "on the SSP backend, serving 100+ clients at near-100% uptime",
      source: "Xeloop Media",
    },
    {
      id: "deploy-time",
      value: "2h → 15m",
      unit: "deploy time",
      label: "after moving to GitLab CI/CD with Docker containerization",
      source: "Xeloop Media",
    },
  ],

  /**
   * Grouped capabilities with an honest depth tag.
   *
   * This replaces the old portfolio's percentage bars (`Python 90%`,
   * `TensorFlow 85%`) — invented numbers that reviewers read as a red flag, and
   * which implied TensorFlow parity on a résumé built around PyTorch and
   * Hugging Face. "Built / used / familiar" is defensible in an interview.
   */
  capabilities: [
    {
      index: "01",
      title: "Languages & backend",
      items: [
        { name: "Python", depth: "built" },
        { name: "TypeScript", depth: "built" },
        { name: "FastAPI", depth: "built" },
        { name: "Django", depth: "built" },
        { name: "Celery", depth: "built" },
        { name: "SQLAlchemy", depth: "built" },
        { name: "NestJS", depth: "used" },
      ],
    },
    {
      index: "02",
      title: "LLM systems & agents",
      items: [
        { name: "Agent orchestration", depth: "built" },
        { name: "RAG — embedding, chunking, reranking", depth: "built" },
        { name: "LangChain", depth: "built" },
        { name: "LLM-as-judge evaluation", depth: "built" },
        { name: "Conversation flow design", depth: "built" },
        { name: "LangFuse", depth: "used" },
      ],
    },
    {
      index: "03",
      title: "Training & inference",
      items: [
        { name: "QLoRA / LoRA / PEFT", depth: "built" },
        { name: "4-bit quantization", depth: "built" },
        { name: "Mixed-precision training", depth: "built" },
        { name: "PyTorch", depth: "built" },
        { name: "Hugging Face Transformers", depth: "built" },
        { name: "LLaMA Factory", depth: "used" },
        { name: "vLLM", depth: "used" },
        { name: "CUDA", depth: "familiar" },
        { name: "TensorFlow", depth: "familiar" },
      ],
    },
    {
      index: "04",
      title: "Vision & speech",
      items: [
        { name: "CLIP", depth: "built" },
        { name: "OWL-ViT", depth: "built" },
        { name: "OpenCV", depth: "built" },
        { name: "Whisper", depth: "built" },
        { name: "Deepgram", depth: "used" },
        { name: "InternVL", depth: "used" },
        { name: "BERT", depth: "used" },
        { name: "wav2vec2", depth: "familiar" },
      ],
    },
    {
      index: "05",
      title: "Data & infrastructure",
      items: [
        { name: "PostgreSQL", depth: "built" },
        { name: "Redis", depth: "built" },
        { name: "Typesense", depth: "built" },
        { name: "Docker", depth: "built" },
        { name: "Nginx / Gunicorn", depth: "built" },
        { name: "AWS EC2", depth: "built" },
        { name: "Azure OpenAI", depth: "built" },
        { name: "Vertex AI", depth: "built" },
        { name: "CI/CD", depth: "built" },
        { name: "Qdrant", depth: "used" },
        { name: "ChromaDB", depth: "used" },
      ],
    },
  ],

  education: {
    degree: "B.Tech, Computer Science and Engineering",
    institution: "I.K. Gujral Punjab Technical University",
    location: "Jalandhar, India",
    period: "2020 — 2024",
  },
});

/** Look up a metric by id. Throws loudly rather than rendering a blank. */
export function metric(id: string) {
  const found = profile.metrics.find((m) => m.id === id);
  if (!found) {
    throw new Error(
      `Unknown metric id "${id}". Add it to profile.metrics in content/profile.ts.`,
    );
  }
  return found;
}
