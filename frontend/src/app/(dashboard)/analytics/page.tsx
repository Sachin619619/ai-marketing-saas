'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { BarChart3, TrendingUp, TrendingDown, Users, DollarSign, Target, MousePointer } from 'lucide-react'

// Mock data for charts
const overviewMetrics = [
  { title: 'Total Leads', value: '1,247', change: '+12.5%', positive: true, icon: Users },
  { title: 'Conversion Rate', value: '3.8%', change: '+0.6%', positive: true, icon: Target },
  { title: 'CAC', value: '$42', change: '-$3.2', positive: true, icon: DollarSign },
  { title: 'ROAS', value: '4.2x', change: '+0.8x', positive: true, icon: TrendingUp },
]

const channelData = [
  { channel: 'Google Ads', leads: 423, revenue: 18420, spend: 4520, roas: '4.1x' },
  { channel: 'LinkedIn Ads', leads: 312, revenue: 15230, spend: 3200, roas: '4.8x' },
  { channel: 'Organic SEO', leads: 287, revenue: 12450, spend: 800, roas: '15.6x' },
  { channel: 'Email', leads: 156, revenue: 8920, spend: 400, roas: '22.3x' },
  { channel: 'Content', leads: 69, revenue: 4520, spend: 600, roas: '7.5x' },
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
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-foreground-muted mt-1">Track your marketing performance</p>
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

      {/* Channel Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Channel Performance</CardTitle>
          <CardDescription>Lead generation and ROI by channel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-sm font-medium text-foreground-muted">Channel</th>
                  <th className="text-right p-3 text-sm font-medium text-foreground-muted">Leads</th>
                  <th className="text-right p-3 text-sm font-medium text-foreground-muted">Revenue</th>
                  <th className="text-right p-3 text-sm font-medium text-foreground-muted">Spend</th>
                  <th className="text-right p-3 text-sm font-medium text-foreground-muted">ROAS</th>
                </tr>
              </thead>
              <tbody>
                {channelData.map((row) => (
                  <tr key={row.channel} className="border-b border-border last:border-0">
                    <td className="p-3 text-sm font-medium text-foreground">{row.channel}</td>
                    <td className="p-3 text-sm text-foreground text-right">{row.leads}</td>
                    <td className="p-3 text-sm text-foreground text-right">${row.revenue.toLocaleString()}</td>
                    <td className="p-3 text-sm text-foreground text-right">${row.spend.toLocaleString()}</td>
                    <td className="p-3 text-right">
                      <Badge variant="emerald">{row.roas}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Lead Trend</CardTitle>
            <CardDescription>Monthly lead generation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between h-40 gap-2">
              {monthlyTrend.map((month) => (
                <div key={month.month} className="flex flex-col items-center gap-2 flex-1">
                  <div
                    className="w-full bg-emerald-500/20 rounded-t-lg relative group"
                    style={{ height: `${(month.leads / 1300) * 100}%` }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      {month.leads} leads
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-emerald-500 rounded-t-lg" style={{ height: '4px' }} />
                  </div>
                  <span className="text-xs text-foreground-muted">{month.month}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
            <CardDescription>Monthly revenue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between h-40 gap-2">
              {monthlyTrend.map((month) => (
                <div key={month.month} className="flex flex-col items-center gap-2 flex-1">
                  <div
                    className="w-full bg-blue-500/20 rounded-t-lg relative group"
                    style={{ height: `${(month.revenue / 65000) * 100}%` }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-blue-500 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      ${month.revenue.toLocaleString()}
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-blue-500 rounded-t-lg" style={{ height: '4px' }} />
                  </div>
                  <span className="text-xs text-foreground-muted">{month.month}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
