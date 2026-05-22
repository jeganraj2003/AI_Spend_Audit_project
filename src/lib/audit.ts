import { PRICING } from './pricing'

export type ToolInput = {
  id: string
  name: string
  plan: string
  monthlySpend: number
  seats: number
}

export type ToolResult = {
  toolName: string
  currentSpend: number
  recommendation: string
  savings: number
  reason: string
}

export type AuditResult = {
  teamSize: number
  toolResults: ToolResult[]
  totalMonthlySavings: number
  totalAnnualSavings: number
}

function bestPlanFor(toolName: string, seats: number) {
  const plans = PRICING[toolName] || []
  // choose cheapest per-seat (or flat if lower)
  let bestCost = Infinity
  let bestPlan: any = null
  for (const p of plans) {
    const cost = p.flat != null ? p.flat : (p.perSeat || 0) * seats
    if (cost < bestCost) {
      bestCost = cost
      bestPlan = p
    }
  }
  return { bestPlan, bestCost }
}

export function auditInput({ teamSize, tools }: { teamSize: number; tools: ToolInput[] }): AuditResult {
  const toolResults: ToolResult[] = tools.map(t => {
    const { bestPlan, bestCost } = bestPlanFor(t.name, t.seats)
    const current = t.monthlySpend
    const savings = Math.max(0, Math.round((current - bestCost) * 100) / 100)
    let recommendation = 'Keep current plan'
    if (savings > 0) recommendation = `Switch to ${bestPlan.name}`
    const reason = savings > 0 ? `Recommended ${bestPlan.name} estimated at $${bestCost}/mo` : 'Current plan fits usage'
    return {
      toolName: t.name,
      currentSpend: current,
      recommendation,
      savings,
      reason
    }
  })

  const totalMonthlySavings = toolResults.reduce((s, r) => s + r.savings, 0)
  const totalAnnualSavings = Math.round(totalMonthlySavings * 12 * 100) / 100
  return { teamSize, toolResults, totalMonthlySavings, totalAnnualSavings }
}

export { ToolInput }
