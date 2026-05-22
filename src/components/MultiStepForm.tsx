import { motion } from 'framer-motion'
import { useState } from 'react'
import { ToolInput, UseCase } from '../types/audit'

interface MultiStepFormProps {
  onSubmit: (teamSize: number, useCase: UseCase, tools: ToolInput[]) => void
  initialTeamSize?: number
  initialTools?: ToolInput[]
}

export function MultiStepForm({
  onSubmit,
  initialTeamSize = 5,
  initialTools = [],
}: MultiStepFormProps) {
  const [step, setStep] = useState<'team' | 'usecase' | 'tools'>('team')
  const [teamSize, setTeamSize] = useState(initialTeamSize)
  const [useCase, setUseCase] = useState<UseCase>('coding')
  const [tools, setTools] = useState<ToolInput[]>(initialTools)

  const addTool = () => {
    const newTool: ToolInput = {
      id: Date.now().toString(),
      name: 'Cursor',
      plan: 'Pro',
      monthlySpend: 20,
      seats: 1,
    }
    setTools([...tools, newTool])
  }

  const updateTool = (id: string, patch: Partial<ToolInput>) => {
    setTools(tools.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }

  const removeTool = (id: string) => {
    setTools(tools.filter((t) => t.id !== id))
  }

  const handleSubmit = () => {
    if (tools.length === 0) {
      alert('Add at least one tool')
      return
    }
    onSubmit(teamSize, useCase, tools)
  }

  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="flex gap-2">
        {['team', 'usecase', 'tools'].map((s, i) => (
          <div
            key={s}
            className={`h-1 flex-1 rounded transition ${
              step === s ? 'bg-blue-600' : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
      >
        {step === 'team' && (
          <TeamStep teamSize={teamSize} onChangeTeamSize={setTeamSize} />
        )}

        {step === 'usecase' && (
          <UseCaseStep useCase={useCase} onChangeUseCase={setUseCase} />
        )}

        {step === 'tools' && (
          <ToolsStep
            tools={tools}
            onAddTool={addTool}
            onUpdateTool={updateTool}
            onRemoveTool={removeTool}
          />
        )}
      </motion.div>

      <div className="flex gap-2 pt-4">
        <button
          onClick={() => {
            const steps: ('team' | 'usecase' | 'tools')[] = [
              'team',
              'usecase',
              'tools',
            ]
            const currentIdx = steps.indexOf(step)
            if (currentIdx > 0) setStep(steps[currentIdx - 1])
          }}
          disabled={step === 'team'}
          className="px-4 py-2 text-slate-600 disabled:opacity-50"
        >
          Back
        </button>

        {step === 'tools' ? (
          <button
            onClick={handleSubmit}
            className="ml-auto px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
          >
            Run Audit
          </button>
        ) : (
          <button
            onClick={() => {
              const steps: ('team' | 'usecase' | 'tools')[] = [
                'team',
                'usecase',
                'tools',
              ]
              const currentIdx = steps.indexOf(step)
              if (currentIdx < steps.length - 1) setStep(steps[currentIdx + 1])
            }}
            className="ml-auto px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
          >
            Next
          </button>
        )}
      </div>
    </div>
  )
}

function TeamStep({
  teamSize,
  onChangeTeamSize,
}: {
  teamSize: number
  onChangeTeamSize: (size: number) => void
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">How big is your team?</h2>
      <p className="text-slate-600">
        We'll benchmark your spend against similar-sized teams
      </p>

      <div className="space-y-2">
        <input
          type="number"
          min="1"
          max="10000"
          value={teamSize}
          onChange={(e) => onChangeTeamSize(Math.max(1, Number(e.target.value)))}
          className="w-full p-3 border rounded-lg text-lg"
        />
        <div className="text-sm text-slate-500 flex gap-1 flex-wrap">
          {[1, 5, 10, 20, 50, 100].map((size) => (
            <button
              key={size}
              onClick={() => onChangeTeamSize(size)}
              className={`px-3 py-1 rounded border text-sm transition ${
                teamSize === size
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 bg-blue-50 rounded-lg text-sm text-slate-700">
        Teams of {teamSize} average ~${Math.round(42 * (teamSize <= 5 ? 1.55 : 1))}/dev/month
        on AI tools
      </div>
    </div>
  )
}

function UseCaseStep({
  useCase,
  onChangeUseCase,
}: {
  useCase: UseCase
  onChangeUseCase: (uc: UseCase) => void
}) {
  const options: { value: UseCase; label: string; description: string }[] = [
    { value: 'coding', label: '💻 Coding', description: 'Primary use: code generation' },
    { value: 'writing', label: '✍️ Writing', description: 'Content & copywriting' },
    { value: 'data', label: '📊 Data & Analytics', description: 'Data analysis & SQL' },
    { value: 'research', label: '🔬 Research', description: 'Deep research & analysis' },
    { value: 'mixed', label: '🎯 Mixed', description: 'Multiple use cases' },
  ]

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">What's your primary use case?</h2>
      <p className="text-slate-600">
        This helps us recommend the best tools for your workflow
      </p>

      <div className="space-y-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChangeUseCase(opt.value)}
            className={`w-full text-left p-3 rounded-lg border-2 transition ${
              useCase === opt.value
                ? 'border-blue-600 bg-blue-50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="font-medium">{opt.label}</div>
            <div className="text-sm text-slate-600">{opt.description}</div>
          </button>
        ))}
      </div>
    </div>
  )
}

function ToolsStep({
  tools,
  onAddTool,
  onUpdateTool,
  onRemoveTool,
}: {
  tools: ToolInput[]
  onAddTool: () => void
  onUpdateTool: (id: string, patch: Partial<ToolInput>) => void
  onRemoveTool: (id: string) => void
}) {
  const TOOL_NAMES = [
    'Cursor',
    'GitHub Copilot',
    'Claude',
    'ChatGPT',
    'Anthropic API',
    'OpenAI API',
    'Gemini',
    'Windsurf',
  ]

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Add your AI tools</h2>
      <p className="text-slate-600">
        Enter each tool, plan, monthly spend, and number of seats
      </p>

      <div className="space-y-3">
        {tools.map((tool) => (
          <div
            key={tool.id}
            className="p-3 border rounded-lg space-y-2 bg-slate-50"
          >
            <div className="flex gap-2">
              <select
                value={tool.name}
                onChange={(e) =>
                  onUpdateTool(tool.id, { name: e.target.value as any })
                }
                className="flex-1 p-2 border rounded"
              >
                {TOOL_NAMES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <button
                onClick={() => onRemoveTool(tool.id)}
                className="px-3 py-2 text-red-600 hover:bg-red-50 rounded"
              >
                Remove
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Plan (Pro, Team...)"
                value={tool.plan}
                onChange={(e) => onUpdateTool(tool.id, { plan: e.target.value })}
                className="p-2 border rounded text-sm"
              />
              <input
                type="number"
                placeholder="Monthly spend ($)"
                value={tool.monthlySpend}
                onChange={(e) =>
                  onUpdateTool(tool.id, { monthlySpend: Number(e.target.value) })
                }
                className="p-2 border rounded text-sm"
              />
              <input
                type="number"
                placeholder="Seats"
                value={tool.seats}
                onChange={(e) =>
                  onUpdateTool(tool.id, { seats: Number(e.target.value) })
                }
                className="p-2 border rounded text-sm"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onAddTool}
        className="w-full py-2 border-2 border-dashed border-slate-300 rounded-lg text-slate-600 hover:border-slate-400 transition"
      >
        + Add another tool
      </button>
    </div>
  )
}
