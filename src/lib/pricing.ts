export type PlanPrice = {
  name: string
  perSeat?: number
  flat?: number
}

export const PRICING: Record<string, PlanPrice[]> = {
  Cursor: [
    { name: 'Hobby', perSeat: 0 },
    { name: 'Pro', perSeat: 20 },
    { name: 'Business', perSeat: 40 },
    { name: 'Enterprise', flat: 1000 }
  ],
  'GitHub Copilot': [
    { name: 'Individual', perSeat: 10 },
    { name: 'Business', perSeat: 19 },
    { name: 'Enterprise', flat: 500 }
  ],
  Claude: [
    { name: 'Free', perSeat: 0 },
    { name: 'Pro', perSeat: 20 },
    { name: 'Max', perSeat: 100 },
    { name: 'Team', perSeat: 40 },
    { name: 'Enterprise', flat: 1000 }
  ],
  'ChatGPT': [
    { name: 'Plus', perSeat: 20 },
    { name: 'Team', perSeat: 30 },
    { name: 'Enterprise', flat: 1500 }
  ],
  'Anthropic API': [
    { name: 'API', perSeat: 0.02 }
  ],
  'OpenAI API': [
    { name: 'API', perSeat: 0.02 }
  ],
  Gemini: [
    { name: 'Pro', perSeat: 20 },
    { name: 'Ultra', perSeat: 100 },
    { name: 'API', perSeat: 0.03 }
  ],
  Windsurf: [
    { name: 'v0', perSeat: 5 }
  ]
}
