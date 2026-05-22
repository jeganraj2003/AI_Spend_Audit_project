import type { NextApiRequest, NextApiResponse } from 'next'
import fs from 'fs'
import path from 'path'

type Body = { email?: string; company?: string }

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const body = req.body as Body
  if (!body?.email) return res.status(400).json({ error: 'email required' })

  // If SUPABASE_URL + SUPABASE_KEY provided, you would persist there.
  // For the scaffold, we persist to a local file (dev only) and log.
  try {
    const dataDir = path.join(process.cwd(), 'data')
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir)
    const file = path.join(dataDir, 'leads.json')
    const current = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []
    current.push({ email: body.email, company: body.company || null, date: new Date().toISOString() })
    fs.writeFileSync(file, JSON.stringify(current, null, 2))
    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'failed to save' })
  }
}
