'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'
import { strategyApi } from '@/lib/api'
import {
  Target,
  TrendingUp,
  DollarSign,
  Megaphone,
  RefreshCw,
  Users,
  Zap,
  ArrowRight,
} from 'lucide-react'

// Mock data for initial display
const mockStrategy = {
  id: '1',
  name: 'Growth Marketing Strategy 2026',
  summary: 'A comprehensive multi-channel approach targeting mid-market B2B companies in the SaaS space.',
  icp: {
    company_size: '50-500 employees',
    industries: ['SaaS', 'FinTech', 'HealthTech'],
    job_titles: ['VP Marketing', 'Marketing Director', 'CMO'],
    locations: ['United States', 'United Kingdom'],
    pain_points: [
      'Difficulty scaling content production',
      'High customer acquisition costs',
      'Lack of qualified leads from outbound',
    ],
  },
  funnel_plan: [
    { stage: 'awareness', name: 'Brand Awareness', description: 'Targeted LinkedIn ads and content marketing' },
    { stage: 'consideration', name: 'Lead Nurturing', description: 'Email sequences and case studies' },
    { stage: 'conversion', name: 'Demo Conversion', description: 'Free trial and demo CTAs' },
    { stage: 'retention', name: 'Customer Success', description: 'Onboarding sequences and upsells' },
  ],
  channel_allocations: [
    { channel: 'LinkedIn Ads', budget_percentage: 35, expected_roas: '4.5x' },
    { channel: 'Google Ads', budget_percentage: 25, expected_roas: '3.8x' },
    { channel: 'Content Marketing', budget_percentage: 20, expected_roas: '8.2x' },
    { channel: 'Email Marketing', budget_percentage: 15, expected_roas: '12.1x' },
    { channel: 'SEO', budget_percentage: 5, expected_roas: '15.0x' },
  ],
  budget_split: [
    { category: 'Paid Ads', amount: 4500, percentage: 60 },
    { category: 'Content', amount: 1500, percentage: 20 },
    { category: 'Tools', amount: 1000, percentage: 13 },
    { category: 'Misc', amount: 500, percentage: 7 },
  ],
  kpis: {
    target_leads: 150,
    target_cac: 85,
    target_roas: 4.2,
    target_conversion_rate: 3.5,
  },
}

const stageColors: Record<string, string> = {
  awareness: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  consideration: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
  conversion: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  retention: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
}

const stageLabels: Record<string, string> = {
  awareness: 'Awareness',
  consideration: 'Consideration',
  conversion: 'Conversion',
  retention: 'Retention',
}

export default function StrategyPage() {
  const [loading, setLoading] = useState(false)
  const [regenerating, setRegenerating] = useState(false)
  const [strategy] = useState(mockStrategy)

  const handleRegenerate = async () => {
    setRegenerating(true)
    try {
      await strategyApi.regenerateStrategy('1')
    } catch (error) {
      console.error('Failed to regenerate strategy:', error)
    } finally {
      setRegenerating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Marketing Strategy</h1>
          <p className="text-foreground-muted mt-1">{strategy.summary}</p>
        </div>
        <Button
          variant="outline"
          onClick={handleRegenerate}
          loading={regenerating}
          className="gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Regenerate Strategy
        </Button>
      </div>

      {/* Regenerating overlay */}
      {regenerating && (
        <Card className="border-emerald-500/50 bg-emerald-500/5">
          <CardContent className="p-8 text-center">
            <Spinner size="lg" className="mx-auto mb-4" />
            <p className="text-lg font-medium text-foreground">AI is thinking...</p>
            <p className="text-sm text-foreground-muted mt-1">
              Generating your personalized marketing strategy
            </p>
          </CardContent>
        </Card>
      )}

      {/* ICP Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-500" />
            <CardTitle>Ideal Customer Profile</CardTitle>
          </div>
          <CardDescription>Your target customer definition</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider">Company Size</p>
              <p className="text-sm font-medium text-foreground mt-1">{strategy.icp.company_size}</p>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider">Industries</p>
              <p className="text-sm font-medium text-foreground mt-1">{strategy.icp.industries.join(', ')}</p>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider">Job Titles</p>
              <p className="text-sm font-medium text-foreground mt-1">{strategy.icp.job_titles.join(', ')}</p>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider">Locations</p>
              <p className="text-sm font-medium text-foreground mt-1">{strategy.icp.locations.join(', ')}</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Key Pain Points</p>
            <div className="flex flex-wrap gap-2">
              {strategy.icp.pain_points.map((pain: string, i: number) => (
                <Badge key={i} variant="secondary">{pain}</Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Marketing Objectives */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-500" />
            <CardTitle>Marketing Objectives</CardTitle>
          </div>
          <CardDescription>Key KPIs and targets for the next quarter</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-background-secondary">
              <p className="text-xs text-foreground-muted">Target Leads</p>
              <p className="text-2xl font-bold text-foreground mt-1">{strategy.kpis.target_leads}</p>
            </div>
            <div className="p-4 rounded-lg bg-background-secondary">
              <p className="text-xs text-foreground-muted">Target CAC</p>
              <p className="text-2xl font-bold text-foreground mt-1">${strategy.kpis.target_cac}</p>
            </div>
            <div className="p-4 rounded-lg bg-background-secondary">
              <p className="text-xs text-foreground-muted">Target ROAS</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">{strategy.kpis.target_roas}x</p>
            </div>
            <div className="p-4 rounded-lg bg-background-secondary">
              <p className="text-xs text-foreground-muted">Conv. Rate</p>
              <p className="text-2xl font-bold text-foreground mt-1">{strategy.kpis.target_conversion_rate}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Funnel Steps */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            <CardTitle>Funnel Stages</CardTitle>
          </div>
          <CardDescription>Your marketing funnel progression</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {strategy.funnel_plan.map((step: any, index: number) => (
              <div key={index} className="relative">
                <div className={`p-4 rounded-lg border ${stageColors[step.stage]}`}>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {stageLabels[step.stage]}
                    </Badge>
                    <span className="text-xs text-foreground-muted">Step {index + 1}</span>
                  </div>
                  <h4 className="font-medium text-foreground">{step.name}</h4>
                  <p className="text-sm text-foreground-muted mt-1">{step.description}</p>
                </div>
                {index < strategy.funnel_plan.length - 1 && (
                  <ArrowRight className="hidden md:block absolute top-1/2 -right-6 w-4 h-4 text-foreground-muted transform -translate-y-1/2" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Channel Allocation */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-emerald-500" />
            <CardTitle>Channel Allocation</CardTitle>
          </div>
          <CardDescription>Budget distribution across marketing channels</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {strategy.channel_allocations.map((channel: any, index: number) => (
              <div key={index} className="flex items-center gap-4">
                <div className="w-32 text-sm font-medium text-foreground">{channel.channel}</div>
                <div className="flex-1">
                  <div className="h-3 bg-background-tertiary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-700"
                      style={{ width: `${channel.budget_percentage}%` }}
                    />
                  </div>
                </div>
                <div className="w-20 text-right">
                  <span className="text-sm font-medium text-foreground">{channel.budget_percentage}%</span>
                </div>
                <div className="w-20 text-right">
                  <Badge variant="emerald" className="text-xs">ROAS {channel.expected_roas}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Budget Split */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-500" />
            <CardTitle>Budget Split</CardTitle>
          </div>
          <CardDescription>Monthly budget allocation — $7,500 total</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {strategy.budget_split.map((item: any, index: number) => (
              <div key={index} className="p-4 rounded-lg bg-background-secondary text-center">
                <p className="text-2xl font-bold text-foreground">${item.amount.toLocaleString()}</p>
                <p className="text-sm text-foreground-muted mt-1">{item.category}</p>
                <p className="text-xs text-foreground-subtle mt-1">{item.percentage}%</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
