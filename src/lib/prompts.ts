import { Recommendation, UseCase } from '../types/audit'

export const generateAuditSummaryPrompt = (
  teamSize: number,
  useCase: UseCase,
  recommendations: Recommendation[],
  totalSavings: number,
  healthScore: number
): string => {
  const topRecommendations = recommendations
    .filter((r) => r.potentialSavings > 0)
    .sort((a, b) => b.potentialSavings - a.potentialSavings)
    .slice(0, 3)

  const toolsSummary = recommendations
    .map((r) => `${r.toolName} (${r.currentPlan}, $${r.currentSpend}/mo)`)
    .join(', ')

  return `You are a financial advisor for software teams. Analyze this AI tool spending audit and provide a compelling, personalized summary.

Team Profile:
- Team size: ${teamSize} people
- Primary use case: ${useCase}
- Current tools: ${toolsSummary}
- Total monthly spend: $${recommendations.reduce((s, r) => s + r.currentSpend, 0)}/mo
- Potential annual savings: $${totalSavings * 12}/year
- Health score: ${healthScore}/100

Top recommendations:
${topRecommendations.map((r) => `- ${r.recommendation} (Save $${r.potentialSavings}/mo)`).join('\n')}

Write a ~100-word personalized summary that:
1. Highlights the #1 most impactful change they can make
2. Explains the financial impact in concrete terms
3. Addresses the specific use case (${useCase})
4. Suggests one immediate next step
5. Uses a professional but friendly tone

Format: Just the summary paragraph, no bullet points or headers.`
}

export const fallbackSummary = (
  teamSize: number,
  totalSavings: number,
  healthScore: number
): string => {
  if (totalSavings === 0) {
    return `Your ${teamSize}-person team is spending efficiently on AI tools. Your current stack is well-optimized for your use case. Continue monitoring costs quarterly as tooling evolves.`
  }

  if (totalSavings > 500) {
    return `Your team has significant optimization opportunities worth approximately $${totalSavings * 12}/year. We've identified overlapping tools and suboptimal plans. Review the specific recommendations above and consider consolidating your AI infrastructure—reach out to Credex to explore credits that could capture even more savings.`
  }

  return `Your ${teamSize}-person team can optimize AI spend by approximately $${totalSavings * 12}/year through plan changes and tool consolidation. See detailed recommendations below.`
}
