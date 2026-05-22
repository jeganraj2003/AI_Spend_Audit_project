import {
  ToolInput,
  Recommendation,
  AuditResult,
  UseCase,
  BenchmarkData,
} from '../types/audit'
import { PRICING_CATALOG, bestPlanFor } from './pricing-catalog'
import { getBenchmark, healthStatus, healthPercentile } from './benchmark'

// Defensible audit logic based on financial principles

export function auditTools(
  teamSize: number,
  useCase: UseCase,
  tools: ToolInput[]
): {
  recommendations: Recommendation[]
  totalMonthlySavings: number
  totalAnnualSavings: number
  healthScore: number
  benchmark: BenchmarkData
} {
  // Step 1: Identify tool overlap (consolidation opportunities)
  const hasLLMOverlap = tools.filter((t) => isGeneralLLM(t.name)).length > 1
  const hasAPIOverlap = tools.filter((t) => isAPIBilling(t.name)).length > 1

  // Step 2: Evaluate each tool
  const recommendations: Recommendation[] = tools.map((tool) => {
    const currentSpend = tool.monthlySpend
    const currentSeats = tool.seats

    // Find best plan for this tool
    const { plan: bestPlan, cost: bestCost } = bestPlanFor(tool.name, currentSeats)

    // Calculate base savings (downgrade within tool)
    let baseSavings = Math.max(0, currentSpend - bestCost)
    let action: Recommendation['action'] = 'keep'
    let recommendation = `${tool.name} ${tool.plan} is optimized for your team size.`
    let reasoning = `For ${currentSeats} seats, ${bestPlan} at $${bestCost}/month is most cost-effective.`

    // Rule 1: Detect plan-size mismatch
    if (baseSavings > 0) {
      action = 'downgrade'
      recommendation = `Downgrade ${tool.name} from ${tool.plan} to ${bestPlan}.`
      reasoning = `Current spend: $${currentSpend}/mo. Recommended: $${bestCost}/mo. ${bestPlan} provides equivalent functionality.`
    }

    // Rule 2: Small team using enterprise/team plans
    if (currentSeats <= 2 && isTeamPlan(tool.name, tool.plan)) {
      const altPlan = getSingleUserPlan(tool.name)
      if (altPlan) {
        const altCost = PRICING_CATALOG[tool.name]?.find((p) => p.name === altPlan)
        if (altCost && (altCost.perSeat ?? 0) * currentSeats < currentSpend) {
          action = 'downgrade'
          recommendation = `For a ${currentSeats}-person team, ${tool.name} ${altPlan} is more efficient than ${tool.plan}.`
          reasoning = `Team/Enterprise plans have overhead for small teams. ${altPlan} at $${(altCost.perSeat ?? 0) * currentSeats}/mo is adequate.`
          baseSavings = Math.max(0, currentSpend - (altCost.perSeat ?? 0) * currentSeats)
        }
      }
    }

    // Rule 3: LLM overlap consolidation
    if (hasLLMOverlap && isGeneralLLM(tool.name)) {
      const primary = identifyPrimaryLLM(tools, useCase)
      if (tool.name !== primary) {
        action = 'consolidate'
        recommendation = `Consolidate to ${primary} as primary LLM.`
        reasoning = `Detected overlap: your team uses multiple general-purpose LLMs (${getGeneralLLMs(tools).join(', ')}). This represents tool duplication. Consolidating to ${primary} for your ${useCase} use case could eliminate $${currentSpend}/mo in redundant spend without capability loss.`
        baseSavings = currentSpend
      }
    }

    // Rule 4: API billing check
    if (isAPIBilling(tool.name)) {
      if (hasAPIOverlap) {
        action = 'consolidate'
        recommendation = `Consolidate API billing to single provider.`
        reasoning = `You have multiple API billing methods (${getAPITools(tools).join(', ')}). Consolidating to a single provider may simplify billing and cost tracking.`
        baseSavings = currentSpend * 0.1 // 10% savings from consolidation
      } else {
        action = 'keep'
        recommendation = `API billing is flexible and often optimal for variable workloads.`
        reasoning = `Pay-as-you-go pricing matches your usage pattern.`
      }
    }

    // Rule 5: Heavy usage optimization
    if (tool.usagePattern === 'heavy') {
      const maxPlan = getMaxPlan(tool.name)
      if (
        maxPlan &&
        maxPlan.perSeat &&
        maxPlan.perSeat * currentSeats < currentSpend
      ) {
        action = 'optimize'
        recommendation = `Upgrade to ${maxPlan.name} for better value at heavy usage.`
        reasoning = `For heavy usage, ${maxPlan.name} offers better pricing and capabilities.`
        baseSavings = 0
      }
    }

    return {
      toolName: tool.name,
      currentSpend,
      currentPlan: tool.plan,
      action,
      recommendation,
      reasoning,
      potentialSavings: baseSavings,
    }
  })

  // Step 3: Calculate aggregate metrics
  const totalMonthlySavings = Math.round(
    recommendations.reduce((sum, r) => sum + r.potentialSavings, 0)
  )
  const totalAnnualSavings = Math.round(totalMonthlySavings * 12)

  // Step 4: Health score
  const currentMonthlySpend = tools.reduce((sum, t) => sum + t.monthlySpend, 0)
  const benchmark = getBenchmark(teamSize, useCase)
  const userAvgPerDeveloper = Math.round(currentMonthlySpend / teamSize)
  const healthScore = calculateHealthScore(
    userAvgPerDeveloper,
    benchmark,
    totalMonthlySavings
  )

  const benchmarkData: BenchmarkData = {
    industryAvgPerDeveloper: benchmark,
    userAvgPerDeveloper,
    percentileBucket: healthPercentile(userAvgPerDeveloper, benchmark),
    healthStatus: healthStatus(userAvgPerDeveloper, benchmark),
  }

  return {
    recommendations,
    totalMonthlySavings,
    totalAnnualSavings,
    healthScore,
    benchmark: benchmarkData,
  }
}

// Helper functions

function isGeneralLLM(toolName: string): boolean {
  return ['Claude', 'ChatGPT', 'Gemini'].includes(toolName)
}

function isAPIBilling(toolName: string): boolean {
  return ['Anthropic API', 'OpenAI API'].includes(toolName)
}

function isTeamPlan(toolName: string, planName: string): boolean {
  return ['Team', 'Business', 'Enterprise'].includes(planName)
}

function getSingleUserPlan(toolName: string): string | null {
  const singleUserPlans: Record<string, string> = {
    Claude: 'Pro',
    ChatGPT: 'Plus',
    'GitHub Copilot': 'Individual',
    Cursor: 'Pro',
    Gemini: 'Pro',
  }
  return singleUserPlans[toolName] || null
}

function getGeneralLLMs(tools: ToolInput[]): string[] {
  return tools.filter((t) => isGeneralLLM(t.name)).map((t) => t.name)
}

function getAPITools(tools: ToolInput[]): string[] {
  return tools.filter((t) => isAPIBilling(t.name)).map((t) => t.name)
}

function identifyPrimaryLLM(tools: ToolInput[], useCase: UseCase): string {
  const llms = tools.filter((t) => isGeneralLLM(t.name))
  if (llms.length === 0) return 'Claude'

  // For coding use case, prefer Cursor/Claude
  if (useCase === 'coding') {
    if (llms.find((t) => t.name === 'Claude')) return 'Claude'
    if (llms.find((t) => t.name === 'ChatGPT')) return 'ChatGPT'
  }

  // For research, prefer Claude Max
  if (useCase === 'research') {
    if (llms.find((t) => t.name === 'Claude')) return 'Claude'
  }

  // Default to highest spend
  return llms.sort((a, b) => b.monthlySpend - a.monthlySpend)[0].name
}

function getMaxPlan(toolName: string): { name: string; perSeat?: number } | null {
  const plans = PRICING_CATALOG[toolName]
  if (!plans) return null
  return plans[plans.length - 1]
}

function calculateHealthScore(
  userPerDev: number,
  benchmarkPerDev: number,
  potentialSavings: number
): number {
  let score = 100

  // Ratio penalty
  const ratio = userPerDev / benchmarkPerDev
  if (ratio > 1.5) score -= 30
  else if (ratio > 1.2) score -= 20
  else if (ratio > 0.9) score -= 5

  // Savings opportunity penalty
  if (potentialSavings > 500) score -= 20
  else if (potentialSavings > 200) score -= 10

  return Math.max(20, Math.min(100, score))
}
