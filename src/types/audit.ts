export type Tool = 'Cursor' | 'GitHub Copilot' | 'Claude' | 'ChatGPT' | 'Anthropic API' | 'OpenAI API' | 'Gemini' | 'Windsurf'

export type UseCase = 'coding' | 'writing' | 'data' | 'research' | 'mixed'

export interface ToolInput {
  id: string
  name: Tool
  plan: string
  monthlySpend: number
  seats: number
  usagePattern?: 'light' | 'medium' | 'heavy'
}

export interface AuditResult {
  id: string
  timestamp: string
  teamSize: number
  useCase: UseCase
  tools: ToolInput[]
  recommendations: Recommendation[]
  totalMonthlySavings: number
  totalAnnualSavings: number
  healthScore: number
  benchmark: BenchmarkData
  summary: string
}

export interface Recommendation {
  toolName: string
  currentSpend: number
  currentPlan: string
  action: 'downgrade' | 'switch' | 'consolidate' | 'keep' | 'optimize'
  recommendation: string
  reasoning: string
  potentialSavings: number
  alternativeTool?: string
  alternativePlan?: string
}

export interface BenchmarkData {
  industryAvgPerDeveloper: number
  userAvgPerDeveloper: number
  percentileBucket: 'top_10' | 'top_25' | 'above_average' | 'average' | 'below_average'
  healthStatus: 'efficient' | 'neutral' | 'overspending'
}

export interface AuditFormState {
  step: 'team' | 'tools' | 'usecase' | 'results'
  teamSize: number
  useCase: UseCase
  tools: ToolInput[]
}
