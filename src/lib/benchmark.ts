// Industry benchmarks for AI spend per developer
export const BENCHMARKS = {
  avgSpendPerDeveloperPerMonth: 42, // $42/dev/month industry average
  byCompanySize: {
    '1-5': 65, // Early stage: higher per-person spend
    '6-20': 48,
    '21-50': 38,
    '50-200': 35,
    '200+': 28,
  },
  byUseCase: {
    coding: 52,
    writing: 35,
    data: 45,
    research: 48,
    mixed: 42,
  },
}

export function getBenchmark(teamSize: number, useCase: string): number {
  let sizeMultiplier = 1
  if (teamSize <= 5) sizeMultiplier = 1.55
  else if (teamSize <= 20) sizeMultiplier = 1.14
  else if (teamSize <= 50) sizeMultiplier = 0.9
  else if (teamSize <= 200) sizeMultiplier = 0.83
  else sizeMultiplier = 0.67

  const baseAvg = BENCHMARKS.avgSpendPerDeveloperPerMonth
  return Math.round(baseAvg * sizeMultiplier)
}

export function healthStatus(userPerDevPerMonth: number, benchmarkPerDevPerMonth: number) {
  const ratio = userPerDevPerMonth / benchmarkPerDevPerMonth
  if (ratio <= 0.8) return 'efficient'
  if (ratio <= 1.2) return 'neutral'
  return 'overspending'
}

export function healthPercentile(userPerDevPerMonth: number, benchmarkPerDevPerMonth: number): 'top_10' | 'top_25' | 'above_average' | 'average' | 'below_average' {
  const ratio = userPerDevPerMonth / benchmarkPerDevPerMonth
  if (ratio <= 0.7) return 'top_10'
  if (ratio <= 0.85) return 'top_25'
  if (ratio <= 1.0) return 'above_average'
  if (ratio <= 1.3) return 'average'
  return 'below_average'
}
