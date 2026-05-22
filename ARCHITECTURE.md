```mermaid
flowchart TD
  A[Visitor] --> B[Landing page]
  B --> C[Input form]
  C --> D[Audit engine (client-side)]
  D --> E[Results page]
  E --> F[Lead capture API]
  F --> G[Persist leads (Supabase or local JSON)]
```

Data flow: user input persisted to localStorage → audit engine computes recommendations → result saved to localStorage and optionally sent to backend via `/api/lead`.

Chosen stack: Next.js + TypeScript for fast deployability and clear routing. Tailwind for rapid UI.

If scaling to 10k audits/day: move audit engine to a serverless function or background job, store inputs in a durable DB (Supabase/Postgres), add caching, rate-limits, and a worker pool for LLM summary generation.
