import { useEffect, useState } from 'react'
import Head from 'next/head'
import { MultiStepForm } from '../src/components/MultiStepForm'
import { ToolInput, UseCase } from '../src/types/audit'
import { auditTools } from '../src/lib/audit-engine'
import { useRouter } from 'next/router'

export default function Home() {
  const router = useRouter()
  const [tools, setTools] = useState<ToolInput[]>([])
  const [teamSize, setTeamSize] = useState<number>(5)
  const [useCase, setUseCase] = useState<UseCase>('coding')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const rawTools = localStorage.getItem('audit:tools')
      const rawTeamSize = localStorage.getItem('audit:teamSize')
      const rawUseCase = localStorage.getItem('audit:useCase')
      if (rawTools) setTools(JSON.parse(rawTools))
      if (rawTeamSize) setTeamSize(Number(rawTeamSize))
      if (rawUseCase) setUseCase(rawUseCase as UseCase)
    } catch {
      // silent fail
    }
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) localStorage.setItem('audit:tools', JSON.stringify(tools))
  }, [tools, loaded])

  useEffect(() => {
    if (loaded) localStorage.setItem('audit:teamSize', String(teamSize))
  }, [teamSize, loaded])

  useEffect(() => {
    if (loaded) localStorage.setItem('audit:useCase', useCase)
  }, [useCase, loaded])

  const handleAudit = async (teamSize: number, useCase: UseCase, tools: ToolInput[]) => {
    const auditData = auditTools(teamSize, useCase, tools)
    const result = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      teamSize,
      useCase,
      tools,
      ...auditData,
      summary: '', // Will be generated server-side or in results page
    }

    localStorage.setItem('audit:latest', JSON.stringify(result))
    router.push(`/audit/${result.id}`)
  }

  if (!loaded) return null

  return (
    <>
      <Head>
        <title>AI Spend Audit — Find your AI overspend</title>
        <meta name="description" content="One-minute audit of your AI tool spending" />
      </Head>

      <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight mb-3">
              AI Spend Audit
            </h1>
            <p className="text-xl text-slate-600">
              Find hidden savings in your AI tool spending in 2 minutes
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8">
            <MultiStepForm
              onSubmit={handleAudit}
              initialTeamSize={teamSize}
              initialTools={tools}
            />
          </div>

          <div className="text-center mt-8 text-sm text-slate-600">
            ✓ No credit card required · ✓ Results are private · ✓ 100% free
          </div>
        </div>
      </main>
    </>
  )
}
