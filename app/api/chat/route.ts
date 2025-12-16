import { NextRequest, NextResponse } from 'next/server'

interface CalculatorRequest {
  problemStatement: string
  sessions: number
  queriesPerSession: number
  tokensPerQuery: number
  modelPreference: 'cost-optimized' | 'balanced' | 'performance'
}

interface CostItem {
  quantity: number
  unit_price?: number
  rate?: number
  subtotal: number
}

interface CalculatorResponse {
  architecture: {
    agents: Array<{ name: string; type: string; model: string }>
    knowledge_bases: Array<{ name: string; size: string }>
    tools: Array<{ name: string; type: string }>
    sessions: number
    memory: boolean
    rai: boolean
  }
  costs: {
    creation: {
      agents: CostItem
      sessions: CostItem
      knowledge_bases: CostItem
      tools: CostItem
      rai: CostItem
    }
    retrieval: {
      kb_queries: CostItem
      memory_ops: CostItem
    }
    models: {
      input_tokens: CostItem
      output_tokens: CostItem
    }
    total_monthly: number
    cost_per_query: number
  }
  tier_comparison: {
    'cost-optimized': number
    balanced: number
    performance: number
  }
}

function analyzeAndCalculate(req: CalculatorRequest): CalculatorResponse {
  const { problemStatement, sessions, queriesPerSession, tokensPerQuery, modelPreference } = req
  const lowerStatement = problemStatement.toLowerCase()

  // Infer architecture from problem statement
  const agents: Array<{ name: string; type: string; model: string }> = []
  const knowledge_bases: Array<{ name: string; size: string }> = []
  const tools: Array<{ name: string; type: string }> = []

  // Determine model based on preference
  const modelMap = {
    'cost-optimized': 'GPT-4o Mini',
    'balanced': 'GPT-4o',
    'performance': 'GPT-4 Turbo'
  }
  const selectedModel = modelMap[modelPreference]

  // Infer agents based on keywords
  if (lowerStatement.includes('support') || lowerStatement.includes('customer')) {
    agents.push({ name: 'Support Manager', type: 'manager', model: selectedModel })
    agents.push({ name: 'Query Handler', type: 'sub-agent', model: modelMap['cost-optimized'] })
  }
  if (lowerStatement.includes('sales') || lowerStatement.includes('crm')) {
    agents.push({ name: 'Sales Assistant', type: 'manager', model: selectedModel })
    if (lowerStatement.includes('lead')) {
      agents.push({ name: 'Lead Qualifier', type: 'sub-agent', model: modelMap['cost-optimized'] })
    }
  }
  if (lowerStatement.includes('hr') || lowerStatement.includes('onboarding')) {
    agents.push({ name: 'HR Assistant', type: 'manager', model: selectedModel })
    agents.push({ name: 'Document Processor', type: 'sub-agent', model: modelMap['cost-optimized'] })
  }
  if (lowerStatement.includes('chatbot') || lowerStatement.includes('bot')) {
    if (agents.length === 0) {
      agents.push({ name: 'Conversational Agent', type: 'manager', model: selectedModel })
    }
  }

  // Default agent if none inferred
  if (agents.length === 0) {
    agents.push({ name: 'Primary Agent', type: 'manager', model: selectedModel })
  }

  // Infer knowledge bases
  if (lowerStatement.includes('docs') || lowerStatement.includes('documentation') || lowerStatement.includes('product')) {
    knowledge_bases.push({ name: 'Product Documentation', size: 'medium' })
  }
  if (lowerStatement.includes('faq') || lowerStatement.includes('knowledge')) {
    knowledge_bases.push({ name: 'FAQ Knowledge Base', size: 'small' })
  }
  if (lowerStatement.includes('policy') || lowerStatement.includes('policies')) {
    knowledge_bases.push({ name: 'Policy Documents', size: 'medium' })
  }

  // Infer tools
  if (lowerStatement.includes('zendesk') || lowerStatement.includes('ticket')) {
    tools.push({ name: 'Zendesk', type: 'integration' })
  }
  if (lowerStatement.includes('salesforce') || lowerStatement.includes('crm')) {
    tools.push({ name: 'Salesforce', type: 'integration' })
  }
  if (lowerStatement.includes('slack')) {
    tools.push({ name: 'Slack', type: 'integration' })
  }
  if (lowerStatement.includes('email')) {
    tools.push({ name: 'Email', type: 'integration' })
  }
  if (lowerStatement.includes('calendar') || lowerStatement.includes('schedule')) {
    tools.push({ name: 'Calendar', type: 'integration' })
  }

  // Calculate costs
  const totalQueries = sessions * queriesPerSession
  const totalInputTokens = totalQueries * tokensPerQuery
  const totalOutputTokens = Math.floor(totalInputTokens * 0.5) // Assume 50% output ratio

  // Token pricing per 1M tokens
  const tokenPricing = {
    'cost-optimized': { input: 0.15, output: 0.60 },
    'balanced': { input: 0.50, output: 1.50 },
    'performance': { input: 1.00, output: 3.00 }
  }

  const pricing = tokenPricing[modelPreference]

  // Creation costs
  const agentCost = agents.length * 0.05
  const sessionCost = sessions * 0.05
  const kbCost = knowledge_bases.length * 1.00
  const toolCost = tools.length * 0.10
  const raiCost = 1.00

  // Retrieval costs
  const kbQueries = knowledge_bases.length > 0 ? totalQueries : 0
  const kbQueryCost = kbQueries * 0.05
  const memoryOps = sessions * queriesPerSession * 2 // Read and write
  const memoryCost = memoryOps * 0.005

  // Model costs
  const inputCost = (totalInputTokens / 1000000) * pricing.input
  const outputCost = (totalOutputTokens / 1000000) * pricing.output

  const totalMonthly = agentCost + sessionCost + kbCost + toolCost + raiCost +
                       kbQueryCost + memoryCost + inputCost + outputCost

  const costPerQuery = totalQueries > 0 ? totalMonthly / totalQueries : 0

  // Calculate tier comparison
  const tierComparison = {
    'cost-optimized': calculateTierTotal('cost-optimized', totalInputTokens, totalOutputTokens, agentCost + sessionCost + kbCost + toolCost + raiCost + kbQueryCost + memoryCost),
    'balanced': calculateTierTotal('balanced', totalInputTokens, totalOutputTokens, agentCost + sessionCost + kbCost + toolCost + raiCost + kbQueryCost + memoryCost),
    'performance': calculateTierTotal('performance', totalInputTokens, totalOutputTokens, agentCost + sessionCost + kbCost + toolCost + raiCost + kbQueryCost + memoryCost)
  }

  function calculateTierTotal(tier: 'cost-optimized' | 'balanced' | 'performance', inputTokens: number, outputTokens: number, baseCost: number): number {
    const tierPricing = tokenPricing[tier]
    const tierInputCost = (inputTokens / 1000000) * tierPricing.input
    const tierOutputCost = (outputTokens / 1000000) * tierPricing.output
    return baseCost + tierInputCost + tierOutputCost
  }

  return {
    architecture: {
      agents,
      knowledge_bases,
      tools,
      sessions,
      memory: true,
      rai: true
    },
    costs: {
      creation: {
        agents: { quantity: agents.length, unit_price: 0.05, subtotal: agentCost },
        sessions: { quantity: sessions, unit_price: 0.05, subtotal: sessionCost },
        knowledge_bases: { quantity: knowledge_bases.length, unit_price: 1.00, subtotal: kbCost },
        tools: { quantity: tools.length, unit_price: 0.10, subtotal: toolCost },
        rai: { quantity: 1, unit_price: 1.00, subtotal: raiCost }
      },
      retrieval: {
        kb_queries: { quantity: kbQueries, unit_price: 0.05, subtotal: kbQueryCost },
        memory_ops: { quantity: memoryOps, unit_price: 0.005, subtotal: memoryCost }
      },
      models: {
        input_tokens: { quantity: totalInputTokens, rate: pricing.input, subtotal: inputCost },
        output_tokens: { quantity: totalOutputTokens, rate: pricing.output, subtotal: outputCost }
      },
      total_monthly: totalMonthly,
      cost_per_query: costPerQuery
    },
    tier_comparison: tierComparison
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CalculatorRequest = await request.json()

    // Validate required fields
    if (!body.problemStatement || body.problemStatement.trim().length === 0) {
      return NextResponse.json(
        { error: 'Problem statement is required' },
        { status: 400 }
      )
    }

    // Set defaults
    const calculatorRequest: CalculatorRequest = {
      problemStatement: body.problemStatement,
      sessions: body.sessions || 500,
      queriesPerSession: body.queriesPerSession || 10,
      tokensPerQuery: body.tokensPerQuery || 500,
      modelPreference: body.modelPreference || 'balanced'
    }

    // Simulate processing delay for better UX
    await new Promise(resolve => setTimeout(resolve, 1500))

    const result = analyzeAndCalculate(calculatorRequest)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Calculator API error:', error)
    return NextResponse.json(
      { error: 'Failed to calculate credits' },
      { status: 500 }
    )
  }
}
