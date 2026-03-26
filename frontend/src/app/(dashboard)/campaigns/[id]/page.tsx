'use client'

import * as React from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs'
import { Spinner } from '@/components/ui/Spinner'
import { ChevronRight, Pause, Play, ArrowLeft, Calendar, DollarSign, Target, TrendingUp } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

const mockCampaign = {
  id: '1',
  name: 'Q1 LinkedIn Brand Awareness',
  platform: 'linkedin',
  status: 'active',
  budget_daily: 166,
  budget_total: 5000,
  start_date: '2026-01-01',
  end_date: '2026-03-31',
  objective: 'BRAND_AWARENESS',
}

const performanceData = [
  { date: 'Jan 1', impressions: 4200, clicks: 84, cost: 150, conversions: 3 },
  { date: 'Jan 8', impressions: 5100, clicks: 102, cost: 178, conversions: 4 },
  { date: 'Jan 15', impressions: 4800, clicks: 96, cost: 165, conversions: 3 },
  { date: 'Jan 22', impressions: 6200, clicks: 124, cost: 210, conversions: 5 },
  { date: 'Feb 1', impressions: 5800, clicks: 116, cost: 195, conversions: 4 },
  { date: 'Feb 8', impressions: 7100, clicks: 142, cost: 240, conversions: 6 },
  { date: 'Feb 15', impressions: 6900, clicks: 138, cost: 225, conversions: 5 },
  { date: 'Feb 22', impressions: 8200, clicks: 164, cost: 270, conversions: 7 },
  { date: 'Mar 1', impressions: 7800, clicks: 156, cost: 255, conversions: 6 },
  { date: 'Mar 8', impressions: 9100, clicks: 182, cost: 300, conversions: 8 },
]

const mockAds = [
  {
    id: 'ad1',
    headline: 'Scale Your B2B Marketing with AI',
    description: 'Automate your campaigns and double your leads in 90 days.',
    status: 'active',
    impressions: 45230,
    clicks: 1234,
    cost: 1520,
    conversions: 45,
  },
  {
    id: 'ad2',
    headline: 'Stop Wasting Money on Cold Outreach',
    description: 'Our AI identifies your best prospects automatically.',
    status: 'active',
    impressions: 38450,
    clicks: 892,
    cost: 1180,
    conversions: 32,
  },
  {
    id: 'ad3',
    headline: 'Generate 500+ Qualified Leads Monthly',
    description: 'See how B2B teams are crushing their pipeline goals.',
    status: 'paused',
    impressions: 23400,
    clicks: 567,
    cost: 780,
    conversions: 18,
  },
]

const statusConfig: Record<string, { label: string; color: 'emerald' | 'yellow' | 'secondary' }> = {
  active: { label: 'Active', color: 'emerald' },
  paused: { label: 'Paused', color: 'yellow' },
  ended: { label: 'Ended', color: 'secondary' },
}

export default function CampaignDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [campaign] = React.useState(mockCampaign)
  const [activeTab, setActiveTab] = React.useState('overview')

  const campaignId = params.id as string
  const totalImpressions = performanceData.reduce((sum, d) => sum + d.impressions, 0)
  const totalClicks = performanceData.reduce((sum, d) => sum + d.clicks, 0)
  const totalCost = performanceData.reduce((sum, d) => sum + d.cost, 0)
  const totalConversions = performanceData.reduce((sum, d) => sum + d.conversions, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-foreground-muted mb-2">
          <button onClick={() => router.push('/campaigns')} className="hover:text-foreground transition-colors">
            Campaigns
          </button>
          <ChevronRight className="w-4 h-4" />
          <span>{campaign.name}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground">{campaign.name}</h1>
            <Badge variant={statusConfig[campaign.status].color}>
              {statusConfig[campaign.status].label}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            {campaign.status === 'active' ? (
              <Button variant="outline" className="gap-2">
                <Pause className="w-4 h-4" />
                Pause Campaign
              </Button>
            ) : (
              <Button variant="outline" className="gap-2">
                <Play className="w-4 h-4" />
                Resume Campaign
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="ads">Ads</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Campaign Details */}
            <Card>
              <CardHeader>
                <CardTitle>Campaign Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-xs text-foreground-muted">Budget</p>
                      <p className="font-medium text-foreground">${campaign.budget_total.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                      <Target className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-xs text-foreground-muted">Objective</p>
                      <p className="font-medium text-foreground">{campaign.objective}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-xs text-foreground-muted">Start Date</p>
                      <p className="font-medium text-foreground">{new Date(campaign.start_date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <p className="text-xs text-foreground-muted">End Date</p>
                      <p className="font-medium text-foreground">{new Date(campaign.end_date).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 rounded-lg bg-background-secondary">
                    <p className="text-xs text-foreground-muted">Impressions</p>
                    <p className="text-xl font-bold text-foreground">{totalImpressions.toLocaleString()}</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-background-secondary">
                    <p className="text-xs text-foreground-muted">Clicks</p>
                    <p className="text-xl font-bold text-foreground">{totalClicks.toLocaleString()}</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-background-secondary">
                    <p className="text-xs text-foreground-muted">Cost</p>
                    <p className="text-xl font-bold text-foreground">${totalCost.toLocaleString()}</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-background-secondary">
                    <p className="text-xs text-foreground-muted">Conversions</p>
                    <p className="text-xl font-bold text-emerald-400">{totalConversions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Chart */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Performance Over Time</CardTitle>
                <CardDescription>Impressions, clicks, and cost trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} />
                      <YAxis stroke="#9CA3AF" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1F2937',
                          border: '1px solid #374151',
                          borderRadius: '8px',
                        }}
                        labelStyle={{ color: '#F3F4F6' }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="impressions"
                        stroke="#10B981"
                        strokeWidth={2}
                        dot={false}
                        name="Impressions"
                      />
                      <Line
                        type="monotone"
                        dataKey="clicks"
                        stroke="#3B82F6"
                        strokeWidth={2}
                        dot={false}
                        name="Clicks"
                      />
                      <Line
                        type="monotone"
                        dataKey="cost"
                        stroke="#F59E0B"
                        strokeWidth={2}
                        dot={false}
                        name="Cost ($)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Ads Tab */}
        <TabsContent value="ads">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Ads in this Campaign</CardTitle>
                <Button variant="primary" size="sm" className="gap-2">
                  + Create Ad
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockAds.map((ad) => (
                  <div key={ad.id} className="p-4 rounded-lg bg-background-secondary">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-foreground">{ad.headline}</h4>
                          <Badge variant={ad.status === 'active' ? 'emerald' : 'yellow'} className="text-xs">
                            {ad.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-foreground-muted">{ad.description}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-4 mt-4">
                      <div>
                        <p className="text-xs text-foreground-muted">Impressions</p>
                        <p className="font-medium text-foreground">{ad.impressions.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-foreground-muted">Clicks</p>
                        <p className="font-medium text-foreground">{ad.clicks.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-foreground-muted">Cost</p>
                        <p className="font-medium text-foreground">${ad.cost.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-foreground-muted">Conversions</p>
                        <p className="font-medium text-emerald-400">{ad.conversions}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-3 text-sm font-medium text-foreground-muted">Date</th>
                      <th className="text-right p-3 text-sm font-medium text-foreground-muted">Impressions</th>
                      <th className="text-right p-3 text-sm font-medium text-foreground-muted">Clicks</th>
                      <th className="text-right p-3 text-sm font-medium text-foreground-muted">CTR</th>
                      <th className="text-right p-3 text-sm font-medium text-foreground-muted">Cost</th>
                      <th className="text-right p-3 text-sm font-medium text-foreground-muted">Conversions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {performanceData.map((row) => (
                      <tr key={row.date} className="border-b border-border last:border-0">
                        <td className="p-3 text-sm text-foreground">{row.date}</td>
                        <td className="p-3 text-sm text-foreground text-right">{row.impressions.toLocaleString()}</td>
                        <td className="p-3 text-sm text-foreground text-right">{row.clicks.toLocaleString()}</td>
                        <td className="p-3 text-sm text-foreground text-right">
                          {((row.clicks / row.impressions) * 100).toFixed(2)}%
                        </td>
                        <td className="p-3 text-sm text-foreground text-right">${row.cost}</td>
                        <td className="p-3 text-sm text-emerald-400 text-right">{row.conversions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
