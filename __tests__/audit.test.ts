import { auditTools } from '../src/lib/audit-engine'
import { ToolInput } from '../src/types/audit'

describe('audit engine', () => {
  test('returns health score and benchmark data', () => {
    const tools: ToolInput[] = [
      {
        id: '1',
        name: 'Cursor',
        plan: 'Pro',
        monthlySpend: 100,
        seats: 5,
      },
    ]
    const result = auditTools(5, 'coding', tools)
    expect(result.healthScore).toBeGreaterThan(0)
    expect(result.benchmark.industryAvgPerDeveloper).toBeGreaterThan(0)
  })

  test('detects tool overlap and recommends consolidation', () => {
    const tools: ToolInput[] = [
      {
        id: '1',
        name: 'Claude',
        plan: 'Pro',
        monthlySpend: 100,
        seats: 5,
      },
      {
        id: '2',
        name: 'ChatGPT',
        plan: 'Team',
        monthlySpend: 150,
        seats: 5,
      },
    ]
    const result = auditTools(5, 'coding', tools)
    const consolidateRec = result.recommendations.find((r) => r.action === 'consolidate')
    expect(consolidateRec).toBeDefined()
  })

  test('identifies downgrade opportunities', () => {
    const tools: ToolInput[] = [
      {
        id: '1',
        name: 'GitHub Copilot',
        plan: 'Enterprise',
        monthlySpend: 500,
        seats: 2,
      },
    ]
    const result = auditTools(2, 'coding', tools)
    const downgradeRec = result.recommendations.find((r) => r.action === 'downgrade')
    expect(downgradeRec?.potentialSavings).toBeGreaterThan(0)
  })

  test('calculates aggregate savings correctly', () => {
    const tools: ToolInput[] = [
      {
        id: '1',
        name: 'Cursor',
        plan: 'Business',
        monthlySpend: 200,
        seats: 5,
      },
      {
        id: '2',
        name: 'ChatGPT',
        plan: 'Team',
        monthlySpend: 150,
        seats: 5,
      },
    ]
    const result = auditTools(5, 'mixed', tools)
    expect(result.totalMonthlySavings).toBeGreaterThanOrEqual(0)
    expect(result.totalAnnualSavings).toBe(result.totalMonthlySavings * 12)
  })

  test('handles zero tools case', () => {
    const result = auditTools(1, 'coding', [])
    expect(result.recommendations.length).toBe(0)
    expect(result.totalMonthlySavings).toBe(0)
  })

  test('provides defensible reasoning for each recommendation', () => {
    const tools: ToolInput[] = [
      {
        id: '1',
        name: 'Claude',
        plan: 'Max',
        monthlySpend: 500,
        seats: 10,
      },
    ]
    const result = auditTools(10, 'research', tools)
    result.recommendations.forEach((rec) => {
      expect(rec.reasoning).toBeTruthy()
      expect(rec.reasoning.length).toBeGreaterThan(20)
    })
  })
})
