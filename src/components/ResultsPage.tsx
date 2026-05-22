import { motion } from 'framer-motion'
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { AuditResult, Recommendation } from '../types/audit'
import { Share2, Download } from 'lucide-react'

interface ResultsPageProps {
  result: AuditResult
  onShare: () => void
  onExportPDF: () => void
}

export function ResultsPage({ result, onShare, onExportPDF }: ResultsPageProps) {
  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getHealthBg = (score: number) => {
    if (score >= 80) return 'bg-green-50 border-green-200'
    if (score >= 60) return 'bg-yellow-50 border-yellow-200'
    return 'bg-red-50 border-red-200'
  }

  const benchmarkRatio = Math.round(
    (result.benchmark.userAvgPerDeveloper /
      result.benchmark.industryAvgPerDeveloper) *
      100
  )

  const chartData = result.recommendations.map((r) => ({
    name: r.toolName,
    current: r.currentSpend,
    recommended: r.currentSpend - r.potentialSavings,
  }))

  const savingsData = [
    {
      name: 'Potential Savings',
      value: result.totalMonthlySavings,
      color: '#10b981',
    },
    {
      name: 'Current Spend',
      value:
        result.recommendations.reduce((sum, r) => sum + r.currentSpend, 0) -
        result.totalMonthlySavings,
      color: '#6b7280',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-6 rounded-xl border-2 ${getHealthBg(result.healthScore)}`}
      >
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Your AI Spend Health</h1>
            <p className="text-slate-600">
              Analyzed {result.tools.length} tools across {result.teamSize}{' '}
              people
            </p>
          </div>
          <div className="text-right">
            <div className={`text-5xl font-bold ${getHealthColor(result.healthScore)}`}>
              {result.healthScore}
            </div>
            <div className="text-sm text-slate-600 mt-1">/100</div>
          </div>
        </div>

        {/* Status badge */}
        <div className="flex gap-2 mb-4">
          {result.benchmark.healthStatus === 'efficient' && (
            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
              ✓ Efficient spending
            </span>
          )}
          {result.benchmark.healthStatus === 'neutral' && (
            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
              ⚠ Neutral spending
            </span>
          )}
          {result.benchmark.healthStatus === 'overspending' && (
            <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
              ! Overspending detected
            </span>
          )}
        </div>
      </motion.div>

      {/* Savings Hero */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-3 gap-4"
      >
        <div className="p-4 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
          <div className="text-sm text-slate-600 mb-1">Monthly Savings</div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-3xl font-bold text-green-600"
          >
            ${result.totalMonthlySavings}
          </motion.div>
        </div>

        <div className="p-4 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
          <div className="text-sm text-slate-600 mb-1">Annual Savings</div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-3xl font-bold text-blue-600"
          >
            ${result.totalAnnualSavings}
          </motion.div>
        </div>

        <div className="p-4 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200">
          <div className="text-sm text-slate-600 mb-1">Vs. Industry Avg</div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className={`text-3xl font-bold ${
              benchmarkRatio > 100 ? 'text-red-600' : 'text-green-600'
            }`}
          >
            {benchmarkRatio}%
          </motion.div>
          <div className="text-xs text-slate-500 mt-1">
            {benchmarkRatio > 100 ? 'Above' : 'Below'} average
          </div>
        </div>
      </motion.div>

      {/* Benchmark Comparison */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="p-6 rounded-lg border border-slate-200 bg-white"
      >
        <h3 className="font-semibold text-lg mb-4">Spending vs. Industry</h3>
        <div className="flex items-end gap-6">
          <div className="flex-1">
            <div className="h-48 flex items-end gap-4">
              <div className="flex-1 space-y-2">
                <div
                  className="bg-blue-600 rounded-t-lg mx-auto w-12"
                  style={{
                    height: `${(result.benchmark.userAvgPerDeveloper / Math.max(result.benchmark.industryAvgPerDeveloper, result.benchmark.userAvgPerDeveloper)) * 100}px`,
                  }}
                />
                <div className="text-center text-sm font-medium">You</div>
                <div className="text-center text-xs text-slate-600">
                  ${result.benchmark.userAvgPerDeveloper}/dev
                </div>
              </div>
              <div className="flex-1 space-y-2">
                <div
                  className="bg-slate-300 rounded-t-lg mx-auto w-12"
                  style={{
                    height: `${(result.benchmark.industryAvgPerDeveloper / Math.max(result.benchmark.industryAvgPerDeveloper, result.benchmark.userAvgPerDeveloper)) * 100}px`,
                  }}
                />
                <div className="text-center text-sm font-medium">Industry</div>
                <div className="text-center text-xs text-slate-600">
                  ${result.benchmark.industryAvgPerDeveloper}/dev
                </div>
              </div>
            </div>
          </div>

          <div className="text-sm text-slate-600 space-y-2">
            {result.benchmark.percentileBucket === 'top_10' && (
              <div className="text-green-600 font-medium">🏆 Top 10% efficient</div>
            )}
            {result.benchmark.percentileBucket === 'top_25' && (
              <div className="text-green-600 font-medium">✓ Top 25% efficient</div>
            )}
            {result.benchmark.percentileBucket === 'above_average' && (
              <div className="text-blue-600 font-medium">Above average</div>
            )}
            {result.benchmark.percentileBucket === 'average' && (
              <div className="text-yellow-600 font-medium">In line with peers</div>
            )}
            {result.benchmark.percentileBucket === 'below_average' && (
              <div className="text-red-600 font-medium">Below average</div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Recommendations */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="space-y-4"
      >
        <h3 className="text-lg font-semibold">Recommendations</h3>
        {result.recommendations.map((rec, i) => (
          <RecommendationCard key={rec.toolName} rec={rec} delay={0.5 + i * 0.1} />
        ))}
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="flex gap-3 pt-4"
      >
        <button
          onClick={onShare}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-slate-300 font-medium hover:bg-slate-50 transition"
        >
          <Share2 size={18} /> Share Report
        </button>
        <button
          onClick={onExportPDF}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
        >
          <Download size={18} /> Export PDF
        </button>
      </motion.div>
    </div>
  )
}

function RecommendationCard({
  rec,
  delay,
}: {
  rec: Recommendation
  delay: number
}) {
  const actionColor = {
    downgrade: 'border-green-200 bg-green-50',
    switch: 'border-blue-200 bg-blue-50',
    consolidate: 'border-purple-200 bg-purple-50',
    optimize: 'border-yellow-200 bg-yellow-50',
    keep: 'border-slate-200 bg-slate-50',
  }

  const actionBadge = {
    downgrade: '💰',
    switch: '🔄',
    consolidate: '📦',
    optimize: '⚡',
    keep: '✓',
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className={`p-4 rounded-lg border-2 ${actionColor[rec.action]}`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{actionBadge[rec.action]}</span>
          <div>
            <div className="font-semibold">{rec.toolName}</div>
            <div className="text-xs text-slate-600">
              {rec.currentPlan} • ${rec.currentSpend}/mo
            </div>
          </div>
        </div>
        {rec.potentialSavings > 0 && (
          <div className="text-right">
            <div className="font-semibold text-green-600">
              Save ${rec.potentialSavings}/mo
            </div>
            <div className="text-xs text-slate-600">
              ${rec.potentialSavings * 12}/year
            </div>
          </div>
        )}
      </div>

      <div className="text-sm space-y-1">
        <div className="font-medium">{rec.recommendation}</div>
        <div className="text-slate-700">{rec.reasoning}</div>
      </div>
    </motion.div>
  )
}
