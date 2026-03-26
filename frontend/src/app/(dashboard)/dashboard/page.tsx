'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Users, TrendingUp, DollarSign, Target, ArrowRight, Zap } from 'lucide-react'
import Link from 'next/link'
import { formatNumber, formatCurrency, formatPercentage } from '@/lib/utils'

// Mock data for dashboard
const metrics = [
  {
    title: 'Total Leads',
    value: formatNumber(1247),
    change: '+12.5%',
    positive: true,
    icon: Users,
  },
  {
    title: 'Conversion Rate',
    value: formatPercentage(3.8),
    change: '+0.6%',
    positive: true,
    icon: Target,
  },
  {
    title: 'Customer Acquisition Cost',
    value: formatCurrency(42),
    change: '-$3.2',
    positive: true,
    icon: DollarSign,
  },
  {
    title: 'Return on Ad Spend',
    value: '4.2x',
    change: '+0.8x',
    positive: true,
    icon: TrendingUp,
  },
]

const recentLeads = [
  { name: 'Sarah Chen', company: 'TechCorp Inc.', score: 92, status: 'Hot' },
  { name: 'Marcus Johnson', company: 'GrowthLab', score: 78, status: 'Warm' },
  { name: 'Emily Davis', company: 'StartupXYZ', score: 65, status: 'Warm' },
  { name: 'James Wilson', company: 'Enterprise Co.', score: 45, status: 'Cool' },
]

const activeCampaigns = [
  { name: 'Q1 Lead Generation', status: 'active', leads: 234, budget: 2500 },
  { name: 'Product Launch', status: 'active', leads: 189, budget: 5000 },
  { name: 'Brand Awareness', status: 'paused', leads: 56, budget: 1500 },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-foreground-muted mt-1">Welcome back! Here&apos;s your marketing overview.</p>
        </div>
        <Link href="/onboarding">
          <Button>
            <Zap className="w-4 h-4" />
            Generate Strategy
          </Button>
        </Link>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground-muted">{metric.title}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{metric.value}</p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <metric.icon className="w-6 h-6 text-emerald-500" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1">
                <span className={`text-xs font-medium ${metric.positive ? 'text-emerald-400' : 'text-red-400'}`}>
                  {metric.change}
                </span>
                <span className="text-xs text-foreground-subtle">vs last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Leads */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Leads</CardTitle>
              <CardDescription>Latest high-scoring leads</CardDescription>
            </div>
            <Link href="/leads">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentLeads.map((lead, idx) => (
                <div key={idx} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                      <span className="text-sm font-medium text-emerald-400">
                        {lead.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{lead.name}</p>
                      <p className="text-xs text-foreground-muted">{lead.company}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={lead.status === 'Hot' ? 'emerald' : lead.status === 'Warm' ? 'amber' : 'outline'}>
                      {lead.score} pts
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Active Campaigns */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Active Campaigns</CardTitle>
              <CardDescription>Running marketing campaigns</CardDescription>
            </div>
            <Link href="/campaigns">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeCampaigns.map((campaign, idx) => (
                <div key={idx} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">{campaign.name}</p>
                    <p className="text-xs text-foreground-muted">{formatCurrency(campaign.budget)} budget</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={campaign.status === 'active' ? 'emerald' : 'amber'}>
                      {campaign.status}
                    </Badge>
                    <span className="text-sm font-medium text-foreground">{campaign.leads} leads</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link href="/onboarding">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Zap className="w-5 h-5" />
                <span className="text-xs">Generate Strategy</span>
              </Button>
            </Link>
            <Link href="/campaigns">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Target className="w-5 h-5" />
                <span className="text-xs">New Campaign</span>
              </Button>
            </Link>
            <Link href="/content">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Users className="w-5 h-5" />
                <span className="text-xs">Create Content</span>
              </Button>
            </Link>
            <Link href="/leads">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <TrendingUp className="w-5 h-5" />
                <span className="text-xs">View Leads</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
