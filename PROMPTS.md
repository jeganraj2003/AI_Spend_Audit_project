# LLM Prompts

Primary prompt (Anthropic / LLM):

"Write a ~100-word personalized summary for a startup that uses the following AI tools and monthly spends: {{TOOL_SUMMARY}}. Highlight the top 1–2 concrete areas they can save money, and a single suggested next step (e.g., downgrade plan, switch to alternative, or contact Credex). Keep tone helpful and concise."

Rationale: keep prompt focused on actionable savings and one next-step CTA.

Fallback template (no LLM):

"We analyzed your stack and estimated potential savings of ${{TOTAL}}/mo. Review individual recommendations on the results page and consider reaching out to Credex for high-savings cases."
