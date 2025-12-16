'use client'

import React, { useState, useCallback } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card'
import {
  Button
} from '@/components/ui/button'
import {
  Input
} from '@/components/ui/input'
import {
  Textarea
} from '@/components/ui/textarea'
import {
  RadioGroup,
  RadioGroupItem
} from '@/components/ui/radio-group'
import {
  Label
} from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible'
import {
  Separator
} from '@/components/ui/separator'
import { ChevronDown, Copy, Download, RotateCcw, Zap, Brain, Database } from 'lucide-react'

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
      agents: { quantity: number; unit_price?: number; subtotal: number }
      sessions: { quantity: number; unit_price?: number; subtotal: number }
      knowledge_bases: { quantity: number; unit_price?: number; subtotal: number }
      tools: { quantity: number; unit_price?: number; subtotal: number }
      rai: { quantity: number; unit_price?: number; subtotal: number }
    }
    retrieval: {
      kb_queries: { quantity: number; unit_price?: number; subtotal: number }
      memory_ops: { quantity: number; unit_price?: number; subtotal: number }
    }
    models: {
      input_tokens: { quantity: number; rate?: number; subtotal: number }
      output_tokens: { quantity: number; rate?: number; subtotal: number }
    }
    total_monthly: number
    cost_per_query: number
  }
  tier_comparison?: {
    'cost-optimized': number
    balanced: number
    performance: number
  }
}

const EXAMPLE_PROMPTS = [
  'Customer support chatbot with product docs KB',
  'Sales assistant with CRM integration',
  'HR onboarding bot with document processing',
  'Technical support agent with knowledge base and ticketing',
  'Lead qualification bot with salesforce integration'
]

export default function CreditCalculator() {
  const [problemStatement, setProblemStatement] = useState('')
  const [sessions, setSessions] = useState(500)
  const [queriesPerSession, setQueriesPerSession] = useState(10)
  const [tokensPerQuery, setTokensPerQuery] = useState(500)
  const [modelPreference, setModelPreference] = useState<'cost-optimized' | 'balanced' | 'performance'>('balanced')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<CalculatorResponse | null>(null)
  const [assumptions, setAssumptions] = useState(false)

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(value)
  }

  const handleCalculate = useCallback(async () => {
    if (!problemStatement.trim()) {
      alert('Please enter a problem statement')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemStatement,
          sessions,
          queriesPerSession,
          tokensPerQuery,
          modelPreference
        })
      })

      if (!response.ok) {
        throw new Error('Failed to calculate')
      }

      const data = await response.json()
      setResult(data)
    } catch (error) {
      console.error('Calculation error:', error)
      alert('Error calculating credits. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [problemStatement, sessions, queriesPerSession, tokensPerQuery, modelPreference])

  const handleReset = () => {
    setProblemStatement('')
    setSessions(500)
    setQueriesPerSession(10)
    setTokensPerQuery(500)
    setModelPreference('balanced')
    setResult(null)
    setAssumptions(false)
  }

  const handleExportPDF = () => {
    if (!result) return
    const text = generateSummaryText()
    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text))
    element.setAttribute('download', 'credit-calculator-summary.txt')
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const handleCopySummary = () => {
    const text = generateSummaryText()
    navigator.clipboard.writeText(text)
    alert('Summary copied to clipboard!')
  }

  const generateSummaryText = () => {
    if (!result) return ''
    return `Lyzr Credit Calculator Summary
================================
Problem: ${problemStatement}
Model Preference: ${modelPreference}
Sessions: ${sessions}
Queries per Session: ${queriesPerSession}
Tokens per Query: ${tokensPerQuery}

Monthly Cost Estimate: ${formatCurrency(result.costs.total_monthly)}
Cost per Query: ${formatCurrency(result.costs.cost_per_query)}

Agents: ${result.architecture.agents.length}
Knowledge Bases: ${result.architecture.knowledge_bases.length}
Integrations: ${result.architecture.tools.length}
`
  }

  const modelPricingHints = {
    'cost-optimized': 'Best for simple tasks, fastest response time, lowest cost',
    'balanced': 'Optimal balance of cost and performance, recommended',
    'performance': 'Highest accuracy, best for complex tasks, higher cost'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1f36] to-[#2a2f46]">
      {/* Header */}
      <div className="border-b border-blue-900/30 bg-[#1a1f36]/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#4f6ef7] to-blue-600 flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Lyzr Credit Calculator</h1>
              <p className="text-blue-300/70 text-sm">Estimate your AI application infrastructure costs</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-[40%_60%] gap-6 lg:grid-cols-1">
          {/* Left Panel - Input Section */}
          <div className="space-y-6">
            {/* Problem Statement Card */}
            <Card className="border-blue-900/30 bg-white/95 shadow-lg">
              <CardHeader>
                <CardTitle className="text-[#1a1f36]">Problem Statement</CardTitle>
                <CardDescription>Describe your app idea or use case</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Describe your app idea..."
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value.slice(0, 2000))}
                  className="min-h-[140px] border-blue-900/20 text-[#1a1f36] placeholder:text-gray-400"
                />
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Character count</span>
                  <span className={`font-medium ${problemStatement.length >= 2000 ? 'text-red-500' : 'text-blue-600'}`}>
                    {problemStatement.length}/2000
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Example Prompts */}
            <Card className="border-blue-900/30 bg-white/95 shadow-lg">
              <CardHeader>
                <CardTitle className="text-[#1a1f36] text-base">Example Ideas</CardTitle>
              </CardHeader>
              <CardContent>
                <Select onValueChange={(value) => setProblemStatement(value)}>
                  <SelectTrigger className="border-blue-900/20">
                    <SelectValue placeholder="Select an example..." />
                  </SelectTrigger>
                  <SelectContent>
                    {EXAMPLE_PROMPTS.map((prompt) => (
                      <SelectItem key={prompt} value={prompt}>
                        {prompt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Usage Parameters Card */}
            <Card className="border-blue-900/30 bg-white/95 shadow-lg">
              <CardHeader>
                <CardTitle className="text-[#1a1f36]">Usage Parameters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Sessions */}
                <div>
                  <Label className="text-[#1a1f36] font-medium block mb-3">
                    Expected Monthly Sessions
                  </Label>
                  <div className="flex gap-4 items-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSessions(Math.max(1, sessions - 10))}
                      className="border-blue-900/20"
                    >
                      -
                    </Button>
                    <Input
                      type="number"
                      value={sessions}
                      onChange={(e) => setSessions(Math.max(1, parseInt(e.target.value) || 1))}
                      className="flex-1 border-blue-900/20 text-center text-[#1a1f36]"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSessions(sessions + 10)}
                      className="border-blue-900/20"
                    >
                      +
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Queries per Session */}
                <div>
                  <Label className="text-[#1a1f36] font-medium block mb-3">
                    Queries per Session
                  </Label>
                  <div className="flex gap-4 items-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQueriesPerSession(Math.max(1, queriesPerSession - 1))}
                      className="border-blue-900/20"
                    >
                      -
                    </Button>
                    <Input
                      type="number"
                      value={queriesPerSession}
                      onChange={(e) => setQueriesPerSession(Math.max(1, parseInt(e.target.value) || 1))}
                      className="flex-1 border-blue-900/20 text-center text-[#1a1f36]"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQueriesPerSession(queriesPerSession + 1)}
                      className="border-blue-900/20"
                    >
                      +
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Tokens per Query */}
                <div>
                  <Label className="text-[#1a1f36] font-medium block mb-3">
                    Average Tokens per Query
                  </Label>
                  <div className="flex gap-4 items-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setTokensPerQuery(Math.max(100, tokensPerQuery - 100))}
                      className="border-blue-900/20"
                    >
                      -
                    </Button>
                    <Input
                      type="number"
                      value={tokensPerQuery}
                      onChange={(e) => setTokensPerQuery(Math.max(100, parseInt(e.target.value) || 100))}
                      className="flex-1 border-blue-900/20 text-center text-[#1a1f36]"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setTokensPerQuery(tokensPerQuery + 100)}
                      className="border-blue-900/20"
                    >
                      +
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Model Preference Card */}
            <Card className="border-blue-900/30 bg-white/95 shadow-lg">
              <CardHeader>
                <CardTitle className="text-[#1a1f36]">Model Preference</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <RadioGroup value={modelPreference} onValueChange={(value: any) => setModelPreference(value)}>
                  {(['cost-optimized', 'balanced', 'performance'] as const).map((pref) => (
                    <div key={pref} className="flex items-start gap-3 p-3 rounded-lg hover:bg-blue-50/50 transition-colors">
                      <RadioGroupItem value={pref} id={pref} className="mt-1" />
                      <div className="flex-1 cursor-pointer">
                        <Label
                          htmlFor={pref}
                          className="font-medium text-[#1a1f36] capitalize cursor-pointer block"
                        >
                          {pref.replace('-', ' ')}
                        </Label>
                        <p className="text-sm text-gray-600 mt-1">
                          {modelPricingHints[pref]}
                        </p>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Calculate Button */}
            <Button
              onClick={handleCalculate}
              disabled={loading}
              className="w-full h-12 bg-gradient-to-r from-[#4f6ef7] to-blue-600 text-white text-base font-semibold hover:from-[#4564dd] hover:to-blue-700 transition-all shadow-lg"
            >
              {loading ? 'Designing architecture...' : 'Calculate Credits'}
            </Button>
          </div>

          {/* Right Panel - Results Section */}
          <div className="space-y-6">
            {result ? (
              <>
                {/* Architecture Visualization */}
                <Card className="border-blue-900/30 bg-white/95 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-[#1a1f36]">Architecture Overview</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      {/* Agents */}
                      <div className="p-4 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200">
                        <div className="flex items-center gap-2 mb-2">
                          <Brain className="w-5 h-5 text-[#4f6ef7]" />
                          <span className="font-medium text-[#1a1f36]">Agents</span>
                        </div>
                        <div className="text-2xl font-bold text-[#4f6ef7]">
                          {result.architecture.agents.length}
                        </div>
                        <div className="text-xs text-gray-600 mt-2 space-y-1">
                          {result.architecture.agents.slice(0, 2).map((agent, i) => (
                            <div key={i} className="truncate">{agent.name}</div>
                          ))}
                          {result.architecture.agents.length > 2 && (
                            <div className="text-gray-500">+{result.architecture.agents.length - 2} more</div>
                          )}
                        </div>
                      </div>

                      {/* Knowledge Bases */}
                      <div className="p-4 rounded-lg bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200">
                        <div className="flex items-center gap-2 mb-2">
                          <Database className="w-5 h-5 text-emerald-600" />
                          <span className="font-medium text-[#1a1f36]">Knowledge Bases</span>
                        </div>
                        <div className="text-2xl font-bold text-emerald-600">
                          {result.architecture.knowledge_bases.length}
                        </div>
                        <div className="text-xs text-gray-600 mt-2 space-y-1">
                          {result.architecture.knowledge_bases.slice(0, 2).map((kb, i) => (
                            <div key={i} className="truncate">{kb.name}</div>
                          ))}
                          {result.architecture.knowledge_bases.length > 2 && (
                            <div className="text-gray-500">+{result.architecture.knowledge_bases.length - 2} more</div>
                          )}
                        </div>
                      </div>

                      {/* Tools */}
                      <div className="p-4 rounded-lg bg-gradient-to-br from-amber-50 to-amber-100/50 border border-amber-200">
                        <div className="flex items-center gap-2 mb-2">
                          <Zap className="w-5 h-5 text-amber-600" />
                          <span className="font-medium text-[#1a1f36]">Integrations</span>
                        </div>
                        <div className="text-2xl font-bold text-amber-600">
                          {result.architecture.tools.length}
                        </div>
                        <div className="text-xs text-gray-600 mt-2 space-y-1">
                          {result.architecture.tools.slice(0, 2).map((tool, i) => (
                            <div key={i} className="truncate">{tool.name}</div>
                          ))}
                          {result.architecture.tools.length > 2 && (
                            <div className="text-gray-500">+{result.architecture.tools.length - 2} more</div>
                          )}
                        </div>
                      </div>

                      {/* Sessions */}
                      <div className="p-4 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100/50 border border-purple-200">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="w-5 h-5 flex items-center justify-center text-purple-600 font-bold">∞</span>
                          <span className="font-medium text-[#1a1f36]">Sessions</span>
                        </div>
                        <div className="text-2xl font-bold text-purple-600">
                          {formatNumber(result.architecture.sessions)}
                        </div>
                        <div className="text-xs text-gray-600 mt-2">Monthly</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Cost Breakdown Table */}
                <Card className="border-blue-900/30 bg-white/95 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-[#1a1f36]">Cost Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader className="bg-gradient-to-r from-blue-50 to-blue-50/50">
                          <TableRow className="border-blue-200">
                            <TableHead className="text-[#1a1f36] font-semibold">Item</TableHead>
                            <TableHead className="text-right text-[#1a1f36] font-semibold">Quantity</TableHead>
                            <TableHead className="text-right text-[#1a1f36] font-semibold">Unit Price</TableHead>
                            <TableHead className="text-right text-[#1a1f36] font-semibold">Subtotal</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {/* Creation Costs */}
                          <TableRow className="bg-blue-50/30 font-semibold">
                            <TableCell colSpan={4} className="text-[#1a1f36] py-3">
                              Creation Costs
                            </TableCell>
                          </TableRow>
                          <TableRow className="border-blue-100 hover:bg-blue-50/50">
                            <TableCell className="text-gray-700">Agents</TableCell>
                            <TableCell className="text-right text-gray-700">{result.costs.creation.agents.quantity}</TableCell>
                            <TableCell className="text-right text-gray-700">
                              {formatCurrency(result.costs.creation.agents.unit_price ?? 0)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-[#4f6ef7]">
                              {formatCurrency(result.costs.creation.agents.subtotal)}
                            </TableCell>
                          </TableRow>
                          <TableRow className="border-blue-100 hover:bg-blue-50/50">
                            <TableCell className="text-gray-700">Sessions Setup</TableCell>
                            <TableCell className="text-right text-gray-700">{result.costs.creation.sessions.quantity}</TableCell>
                            <TableCell className="text-right text-gray-700">
                              {formatCurrency(result.costs.creation.sessions.unit_price ?? 0)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-[#4f6ef7]">
                              {formatCurrency(result.costs.creation.sessions.subtotal)}
                            </TableCell>
                          </TableRow>
                          <TableRow className="border-blue-100 hover:bg-blue-50/50">
                            <TableCell className="text-gray-700">Knowledge Bases</TableCell>
                            <TableCell className="text-right text-gray-700">{result.costs.creation.knowledge_bases.quantity}</TableCell>
                            <TableCell className="text-right text-gray-700">
                              {formatCurrency(result.costs.creation.knowledge_bases.unit_price ?? 0)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-[#4f6ef7]">
                              {formatCurrency(result.costs.creation.knowledge_bases.subtotal)}
                            </TableCell>
                          </TableRow>
                          <TableRow className="border-blue-100 hover:bg-blue-50/50">
                            <TableCell className="text-gray-700">Integrations</TableCell>
                            <TableCell className="text-right text-gray-700">{result.costs.creation.tools.quantity}</TableCell>
                            <TableCell className="text-right text-gray-700">
                              {formatCurrency(result.costs.creation.tools.unit_price ?? 0)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-[#4f6ef7]">
                              {formatCurrency(result.costs.creation.tools.subtotal)}
                            </TableCell>
                          </TableRow>
                          <TableRow className="border-blue-100 hover:bg-blue-50/50">
                            <TableCell className="text-gray-700">RAI Features</TableCell>
                            <TableCell className="text-right text-gray-700">{result.costs.creation.rai.quantity}</TableCell>
                            <TableCell className="text-right text-gray-700">
                              {formatCurrency(result.costs.creation.rai.unit_price ?? 0)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-[#4f6ef7]">
                              {formatCurrency(result.costs.creation.rai.subtotal)}
                            </TableCell>
                          </TableRow>

                          {/* Retrieval Costs */}
                          <TableRow className="bg-blue-50/30 font-semibold">
                            <TableCell colSpan={4} className="text-[#1a1f36] py-3">
                              Retrieval Costs
                            </TableCell>
                          </TableRow>
                          <TableRow className="border-blue-100 hover:bg-blue-50/50">
                            <TableCell className="text-gray-700">KB Queries</TableCell>
                            <TableCell className="text-right text-gray-700">{formatNumber(result.costs.retrieval.kb_queries.quantity)}</TableCell>
                            <TableCell className="text-right text-gray-700">
                              {formatCurrency(result.costs.retrieval.kb_queries.unit_price ?? 0)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-[#4f6ef7]">
                              {formatCurrency(result.costs.retrieval.kb_queries.subtotal)}
                            </TableCell>
                          </TableRow>
                          <TableRow className="border-blue-100 hover:bg-blue-50/50">
                            <TableCell className="text-gray-700">Memory Operations</TableCell>
                            <TableCell className="text-right text-gray-700">{formatNumber(result.costs.retrieval.memory_ops.quantity)}</TableCell>
                            <TableCell className="text-right text-gray-700">
                              {formatCurrency(result.costs.retrieval.memory_ops.unit_price ?? 0)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-[#4f6ef7]">
                              {formatCurrency(result.costs.retrieval.memory_ops.subtotal)}
                            </TableCell>
                          </TableRow>

                          {/* Model Costs */}
                          <TableRow className="bg-blue-50/30 font-semibold">
                            <TableCell colSpan={4} className="text-[#1a1f36] py-3">
                              Model Costs
                            </TableCell>
                          </TableRow>
                          <TableRow className="border-blue-100 hover:bg-blue-50/50">
                            <TableCell className="text-gray-700">Input Tokens (per 1M)</TableCell>
                            <TableCell className="text-right text-gray-700">{formatNumber(result.costs.models.input_tokens.quantity)}</TableCell>
                            <TableCell className="text-right text-gray-700">
                              {formatCurrency(result.costs.models.input_tokens.rate ?? 0)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-[#4f6ef7]">
                              {formatCurrency(result.costs.models.input_tokens.subtotal)}
                            </TableCell>
                          </TableRow>
                          <TableRow className="border-blue-100 hover:bg-blue-50/50">
                            <TableCell className="text-gray-700">Output Tokens (per 1M)</TableCell>
                            <TableCell className="text-right text-gray-700">{formatNumber(result.costs.models.output_tokens.quantity)}</TableCell>
                            <TableCell className="text-right text-gray-700">
                              {formatCurrency(result.costs.models.output_tokens.rate ?? 0)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-[#4f6ef7]">
                              {formatCurrency(result.costs.models.output_tokens.subtotal)}
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>

                {/* Summary Card */}
                <Card className="border-blue-900/30 bg-gradient-to-br from-white/95 to-blue-50/50 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-[#1a1f36]">Cost Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-gradient-to-br from-[#4f6ef7]/10 to-blue-200/10 border border-blue-200">
                        <div className="text-sm text-gray-600 mb-2">Monthly Estimate</div>
                        <div className="text-3xl font-bold text-[#4f6ef7]">
                          {formatCurrency(result.costs.total_monthly)}
                        </div>
                      </div>
                      <div className="p-4 rounded-lg bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200">
                        <div className="text-sm text-gray-600 mb-2">Cost per Query</div>
                        <div className="text-3xl font-bold text-emerald-600">
                          {formatCurrency(result.costs.cost_per_query)}
                        </div>
                      </div>
                    </div>

                    {/* Tier Comparison */}
                    {result.tier_comparison && (
                      <div className="mt-6 pt-6 border-t border-blue-200">
                        <h4 className="font-semibold text-[#1a1f36] mb-4 flex items-center gap-2">
                          <span>Model Tier Comparison</span>
                        </h4>
                        <div className="grid grid-cols-3 gap-3">
                          {(['cost-optimized', 'balanced', 'performance'] as const).map((tier) => (
                            <div
                              key={tier}
                              className={`p-3 rounded-lg border-2 transition-all ${
                                modelPreference === tier
                                  ? 'border-[#4f6ef7] bg-blue-50'
                                  : 'border-gray-200 bg-white'
                              }`}
                            >
                              <div className="text-xs font-medium text-gray-600 mb-1 capitalize">
                                {tier.replace('-', ' ')}
                              </div>
                              <div className={`text-lg font-bold ${
                                modelPreference === tier
                                  ? 'text-[#4f6ef7]'
                                  : 'text-gray-700'
                              }`}>
                                {formatCurrency(result.tier_comparison[tier])}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Assumptions Panel */}
                <Card className="border-blue-900/30 bg-white/95 shadow-lg">
                  <CardHeader className="pb-3">
                    <Collapsible open={assumptions} onOpenChange={setAssumptions}>
                      <CollapsibleTrigger className="flex items-center justify-between w-full hover:opacity-75 transition-opacity">
                        <CardTitle className="text-[#1a1f36]">Assumptions & Details</CardTitle>
                        <ChevronDown
                          className={`w-5 h-5 text-gray-600 transition-transform duration-200 ${
                            assumptions ? 'transform rotate-180' : ''
                          }`}
                        />
                      </CollapsibleTrigger>
                      <CollapsibleContent className="pt-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Problem Statement:</span>
                            <p className="font-medium text-[#1a1f36] mt-1 line-clamp-2">
                              {problemStatement}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-600">Model Preference:</span>
                            <p className="font-medium text-[#1a1f36] mt-1 capitalize">
                              {modelPreference.replace('-', ' ')}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-600">Monthly Sessions:</span>
                            <p className="font-medium text-[#1a1f36] mt-1">
                              {formatNumber(sessions)}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-600">Queries per Session:</span>
                            <p className="font-medium text-[#1a1f36] mt-1">
                              {formatNumber(queriesPerSession)}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-600">Total Monthly Queries:</span>
                            <p className="font-medium text-[#1a1f36] mt-1">
                              {formatNumber(sessions * queriesPerSession)}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-600">Average Tokens/Query:</span>
                            <p className="font-medium text-[#1a1f36] mt-1">
                              {formatNumber(tokensPerQuery)}
                            </p>
                          </div>
                        </div>

                        <Separator />

                        <div>
                          <h4 className="font-semibold text-[#1a1f36] mb-3">Inferred Architecture</h4>
                          <div className="space-y-3">
                            <div>
                              <span className="text-sm font-medium text-gray-600">Agents ({result.architecture.agents.length})</span>
                              <div className="flex flex-wrap gap-2 mt-2">
                                {result.architecture.agents.map((agent, i) => (
                                  <span
                                    key={i}
                                    className="px-2 py-1 rounded bg-blue-100 text-blue-800 text-xs font-medium"
                                  >
                                    {agent.name}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {result.architecture.knowledge_bases.length > 0 && (
                              <div>
                                <span className="text-sm font-medium text-gray-600">Knowledge Bases ({result.architecture.knowledge_bases.length})</span>
                                <div className="flex flex-wrap gap-2 mt-2">
                                  {result.architecture.knowledge_bases.map((kb, i) => (
                                    <span
                                      key={i}
                                      className="px-2 py-1 rounded bg-emerald-100 text-emerald-800 text-xs font-medium"
                                    >
                                      {kb.name}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {result.architecture.tools.length > 0 && (
                              <div>
                                <span className="text-sm font-medium text-gray-600">Integrations ({result.architecture.tools.length})</span>
                                <div className="flex flex-wrap gap-2 mt-2">
                                  {result.architecture.tools.map((tool, i) => (
                                    <span
                                      key={i}
                                      className="px-2 py-1 rounded bg-amber-100 text-amber-800 text-xs font-medium"
                                    >
                                      {tool.name}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </CardHeader>
                </Card>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    className="flex-1 border-blue-900/30 text-[#1a1f36] hover:bg-blue-50"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                  <Button
                    onClick={handleExportPDF}
                    variant="outline"
                    className="flex-1 border-blue-900/30 text-[#1a1f36] hover:bg-blue-50"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                  <Button
                    onClick={handleCopySummary}
                    variant="outline"
                    className="flex-1 border-blue-900/30 text-[#1a1f36] hover:bg-blue-50"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Summary
                  </Button>
                </div>
              </>
            ) : (
              <Card className="border-blue-900/30 bg-gradient-to-br from-white/95 to-blue-50/50 shadow-lg h-full flex items-center justify-center min-h-[400px]">
                <CardContent className="text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                    <Zap className="w-8 h-8 text-[#4f6ef7]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#1a1f36] mb-2">
                      Ready to Calculate?
                    </h3>
                    <p className="text-gray-600 text-sm">
                      Fill in your details on the left and click
                      <br />
                      "Calculate Credits" to see your cost estimate.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
