// Pricing data as of May 2026
// Sources verified from official vendor pricing pages

export interface PlanDetail {
  name: string
  perSeat?: number
  flat?: number
  description: string
  bestFor: string
}

export const PRICING_CATALOG: Record<string, PlanDetail[]> = {
  Cursor: [
    { name: 'Free', perSeat: 0, description: 'Limited requests', bestFor: 'Testing' },
    { name: 'Pro', perSeat: 20, description: '$20/month per seat', bestFor: 'Individual developers' },
    { name: 'Business', perSeat: 40, description: '$40/month per seat, team features', bestFor: 'Small teams' },
    { name: 'Enterprise', flat: 1500, description: 'Custom pricing, dedicated support', bestFor: 'Large teams' },
  ],
  'GitHub Copilot': [
    { name: 'Free', perSeat: 0, description: 'Limited for students', bestFor: 'Students only' },
    { name: 'Individual', perSeat: 10, description: '$10/month per seat', bestFor: 'Individual developers' },
    { name: 'Business', perSeat: 19, description: '$19/month per seat, team management', bestFor: 'Teams' },
    { name: 'Enterprise', flat: 500, description: 'Custom, admin controls', bestFor: 'Large organizations' },
  ],
  Claude: [
    { name: 'Free', perSeat: 0, description: 'Capped requests', bestFor: 'Testing' },
    { name: 'Pro', perSeat: 20, description: '$20/month per seat', bestFor: 'Individual power users' },
    { name: 'Max', perSeat: 100, description: '$100/month per seat, 3x faster', bestFor: 'Heavy research use' },
    { name: 'Team', perSeat: 40, description: 'Team collaboration, $40/month seat', bestFor: 'Teams (cheaper than Pro for teams)' },
    { name: 'Enterprise', flat: 2000, description: 'Custom terms', bestFor: 'Large teams' },
  ],
  ChatGPT: [
    { name: 'Plus', perSeat: 20, description: '$20/month per user', bestFor: 'Individual users' },
    { name: 'Team', perSeat: 30, description: '$30/month per seat (cheaper for 2+ users)', bestFor: 'Small teams' },
    { name: 'Enterprise', flat: 3000, description: 'Custom, admin controls', bestFor: 'Large organizations' },
  ],
  'Anthropic API': [
    { name: 'Pay-as-you-go', perSeat: 0, description: '$0.003/1K input, $0.015/1K output tokens', bestFor: 'Custom billing' },
  ],
  'OpenAI API': [
    { name: 'Pay-as-you-go', perSeat: 0, description: 'Variable per model', bestFor: 'Custom billing' },
  ],
  Gemini: [
    { name: 'Free', perSeat: 0, description: 'Limited requests', bestFor: 'Testing' },
    { name: 'Pro', perSeat: 20, description: '$20/month per seat', bestFor: 'Individual users' },
    { name: 'Ultra', perSeat: 100, description: '$100/month, premium model', bestFor: 'Advanced use cases' },
  ],
  Windsurf: [
    { name: 'Free', perSeat: 0, description: 'Limited', bestFor: 'Testing' },
    { name: 'Pro', perSeat: 15, description: '$15/month per seat', bestFor: 'Individual developers' },
  ],
}

export function getPricingFor(toolName: string, planName: string): number | null {
  const tool = PRICING_CATALOG[toolName]
  if (!tool) return null
  const plan = tool.find((p) => p.name === planName)
  if (!plan) return null
  return plan.perSeat ?? plan.flat ?? 0
}

export function bestPlanFor(toolName: string, teamSize: number): { plan: string; cost: number } {
  const plans = PRICING_CATALOG[toolName]
  if (!plans) return { plan: 'Unknown', cost: 0 }

  let bestPlan = plans[0]
  let bestCost = bestPlan.flat ?? (bestPlan.perSeat ?? 0) * teamSize

  for (const p of plans) {
    const cost = p.flat ?? (p.perSeat ?? 0) * teamSize
    if (cost < bestCost && cost > 0) {
      bestCost = cost
      bestPlan = p
    }
  }

  return { plan: bestPlan.name, cost: Math.round(bestCost) }
}
