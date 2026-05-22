import { useEffect, useState } from 'react'
import Head from 'next/head'
import { AuditResult } from '../../src/types/audit'
import { ResultsPage } from '../../src/components/ResultsPage'
import { useRouter } from 'next/router'

export default function AuditPage() {
  const router = useRouter()
  const [result, setResult] = useState<AuditResult | null>(null)
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('audit:latest')
      if (raw) setResult(JSON.parse(raw))
    } catch {
      setResult(null)
    }
  }, [])

  if (!result) {
    return (
      <main className="p-6">
        <p>No audit found. Go back and run one.</p>
      </main>
    )
  }

  const handleShare = () => {
    const url = `${window.location.origin}/audit/${result.id}`
    const text = `I just audited my AI tool spending and found potential savings of $${result.totalMonthlySavings}/mo! Check it out:`
    if (navigator.share) {
      navigator.share({ title: 'AI Spend Audit', text, url })
    } else {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(text + ' ' + url)}`,
        '_blank'
      )
    }
  }

  const handleExportPDF = async () => {
    // Placeholder for PDF export
    alert('PDF export coming soon')
  }

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      alert('Please enter your email')
      return
    }
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, company }),
      })
      if (res.ok) {
        setSubmitted(true)
      }
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <>
      <Head>
        <title>Audit Results — AI Spend Audit</title>
        <meta property="og:title" content={`Save $${result.totalMonthlySavings}/mo`} />
        <meta
          property="og:description"
          content={`Your AI spend audit revealed ${result.recommendations.length} optimization opportunities`}
        />
      </Head>

      <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <ResultsPage
            result={result}
            onShare={handleShare}
            onExportPDF={handleExportPDF}
          />

          <div className="mt-12 bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-bold mb-4">
              {submitted ? 'Report saved!' : 'Save your report'}
            </h2>

            {!submitted ? (
              <form onSubmit={handleSaveLead} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Company name (optional)
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Acme Inc."
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
                >
                  Save & Get Insights
                </button>

                <p className="text-xs text-slate-600 text-center">
                  We'll email you a detailed report and notify you of new optimization opportunities.
                </p>
              </form>
            ) : (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-center">
                <div className="text-green-600 font-medium mb-1">
                  ✓ Report saved!
                </div>
                <p className="text-sm text-slate-600">
                  Check your email for the detailed audit.
                </p>
              </div>
            )}
          </div>

          <div className="text-center mt-8 text-sm text-slate-600">
            <button onClick={() => router.push('/')} className="text-blue-600 hover:underline">
              Run another audit
            </button>
          </div>
        </div>
      </main>
    </>
  )
}
