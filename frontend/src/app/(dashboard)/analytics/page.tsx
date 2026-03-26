'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  Target,
  MousePointer,
  Download,
  Calendar,
} from 'lucide-react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

const overviewMetrics = [
  { title: 'Total Leads', value: '1,247', change: '+12.5%', positive: true, icon: Users },
  { title: 'Conversion Rate', value: '3.8%', change: '+0.6%', positive: true, icon: Target },
  { title: 'CAC', value: '$42', change: '-$3.2', positive: true, icon: DollarSign },
  { title: 'ROAS', value: '4.2x', change: '+0.8x', positive: true, icon: TrendingUp },
]

const channelData = [
  { channel: 'Google Ads', leads: 423, cost: 4520, conversions: 89, cpa: 50.79, roas: 4.1 },
  { channel: 'LinkedIn Ads', leads: 312, cost: 3200, conversions: 67, cpa: 47.76, roas: 4.8 },
  { channel: 'Organic SEO', leads: 287, cost: 800, conversions: 45, cpa: 17.78, roas: 15.6 },
  { channel: 'Email', leads: 156, cost: 400, conversions: 89, cpa: 4.49, roas: 22.3 },
  { channel: 'Content', leads: 69, cost: 600, conversions: 23, cpa: 26.09, roas: 7.5 },
]

const leadsTrendData = [
  { date: 'Mar 1', leads: 42 },
  { date: 'Mar 5', leads: 55 },
  { date: 'Mar 10', leads: 48 },
  { date: 'Mar 15', leads: 62 },
  { date: 'Mar 20', leads: 58 },
  { date: 'Mar 25', leads: 71 },
  { date: 'Mar 30', leads: 65 },
]

const cplTrendData = [
  { date: 'Mar 1', cpl: 52 },
  { date: 'Mar 5', cpl: 48 },
  { date: 'Mar 10', cpl: 45 },
  { date: 'Mar 15', cpl: 42 },
  { date: 'Mar 20', cpl: 44 },
  { date: 'Mar 25', cpl: 38 },
  { date: 'Mar 30', cpl: 35 },
]

const revenueData = [
  { date: 'Mar 1', revenue: 12500 },
  { date: 'Mar 5', revenue: 15200 },
  { date: 'Mar 10', revenue: 13800 },
  { date: 'Mar 15', revenue: 16800 },
  { date: 'Mar 20', revenue: 15500 },
  { date: 'Mar 25', revenue: 18200 },
  { date: 'Mar 30', revenue: 19500 },
]

const monthlyTrend = [
  { month: 'Oct', leads: 890, revenue: 38200 },
  { month: 'Nov', leads: 980, revenue: 42100 },
  { month: 'Dec', leads: 1050, revenue: 45800 },
  { month: 'Jan', leads: 1120, revenue: 49200 },
  { month: 'Feb', leads: 1180, revenue: 52100 },
  { month: 'Mar', leads: 1247, revenue: 59540 },
]

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = React.useState('30d')

  const handleExportCSV = () => {
    const headers = ['Channel', 'Leads', 'Cost', 'Conversions', 'CPA', 'ROAS']
    const rows = channelData.map((row) => [
      row.channel,
      row.leads,
      row.cost,
      row.conversions,
      row.cpa.toFixed(2),
      row.roas.toFixed(1),
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `analytics-${dateRange}.csv`
    a.click()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-foreground-muted mt-1">Track your marketing performance</p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            options={[
              { value: '7d', label: 'Last 7 days' },
              { value: '30d', label: 'Last 30 days' },
              { value: '90d', label: 'Last 90 days' },
              { value: 'custom', label: 'Custom range' },
            ]}
          />
          <Button variant="outline" onClick={handleExportCSV} className="gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {overviewMetrics.map((metric) => (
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
                {metric.positive ? (
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-400" />
                )}
                <span className={`text-xs font-medium ${metric.positive ? 'text-emerald-400' : 'text-red-400'}`}>
                  {metric.change}
                </span>
                <span className="text-xs text-foreground-subtle">vs last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Channel Breakdown */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Channel Performance</CardTitle>
              <CardDescription>Lead generation and ROI by channel</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-sm font-medium text-foreground-muted">Channel</th>
                  <th className="text-right p-3 text-sm font-medium text-foreground-muted">Leads</th>
                  <th className="text-right p-3 text-sm font-medium text-foreground-muted">Cost</th>
                  <th className="text-right p-3 text-sm font-medium text-foreground-muted">Conversions</th>
                  <th className="text-right p-3 text-sm font-medium text-foreground-muted">CPA</th>
                  <th className="text-right p-3 text-sm font-medium text-foreground-muted">ROAS</th>
                </tr>
              </thead>
              <tbody>
                {channelData.map((row) => (
                  <tr key={row.channel} className="border-b border-border last:border-0">
                    <td className="p-3 text-sm font-medium text-foreground">{row.channel}</td>
                    <td className="p-3 text-sm text-foreground text-right">{row.leads}</td>
                    <td className="p-3 text-sm text-foreground text-right">${row.cost.toLocaleString()}</td>
                    <td className="p-3 text-sm text-foreground text-right">{row.conversions}</td>
                    <td className="p-3 text-sm text-foreground text-right">${row.cpa.toFixed(2)}</td>
                    <td className="p-3 text-right">
                      <Badge variant={row.roas >= 4 ? 'emerald' : 'yellow'}>{row.roas}x</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Trend Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leads Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Leads Over Time</CardTitle>
            <CardDescription>Daily lead generation trend</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={leadsTrendData}>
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
                  <Line
                    type="monotone"
                    dataKey="leads"
                    stroke="#10B981"
                    strokeWidth={2}
                    dot={{ fill: '#10B981', r: 4 }}
                    name="Leads"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Cost Per Lead Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Cost Per Lead Over Time</CardTitle>
            <CardDescription>CPL trend by date</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cplTrendData}>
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
                  <Line
                    type="monotone"
                    dataKey="cpl"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6', r: 4 }}
                    name="CPL ($)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Over Time */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Over Time</CardTitle>
          <CardDescription>Monthly revenue from attributed conversions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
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
                  formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
                />
                <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} name="Revenue" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
