'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { Avatar } from '@/components/ui/Avatar'
import {
  Users,
  Building2,
  DollarSign,
  Megaphone,
  Activity,
  AlertTriangle,
  RefreshCw,
  ChevronRight,
} from 'lucide-react'

// Mock admin data
const stats = {
  totalUsers: 1247,
  totalTenants: 89,
  mrr: 187420,
  activeCampaigns: 234,
}

const tenants = [
  { id: '1', name: 'TechCorp', plan: 'enterprise', users: 45, status: 'active', mrr: 799 },
  { id: '2', name: 'StartupXYZ', plan: 'growth', users: 12, status: 'active', mrr: 249 },
  { id: '3', name: 'GrowthInc', plan: 'starter', users: 3, status: 'active', mrr: 99 },
  { id: '4', name: 'ScaleCo', plan: 'growth', users: 18, status: 'trial', mrr: 0 },
  { id: '5', name: 'DataDriven', plan: 'enterprise', users: 67, status: 'active', mrr: 799 },
]

const recentActivity = [
  { id: '1', action: 'New tenant registered', tenant: 'ScaleCo', time: '5 minutes ago' },
  { id: '2', action: 'Plan upgraded', tenant: 'GrowthInc', time: '1 hour ago' },
  { id: '3', action: 'Payment received', tenant: 'TechCorp', time: '2 hours ago' },
  { id: '4', action: 'Campaign created', tenant: 'StartupXYZ', time: '3 hours ago' },
  { id: '5', action: 'New user added', tenant: 'DataDriven', time: '5 hours ago' },
]

const auditLogs = [
  { id: '1', user: 'Sarah Chen', action: 'Updated billing settings', tenant: 'TechCorp', timestamp: '2026-03-26 10:30:00' },
  { id: '2', user: 'Michael Roberts', action: 'Created campaign', tenant: 'StartupXYZ', timestamp: '2026-03-26 09:15:00' },
  { id: '3', user: 'System', action: 'Subscription renewed', tenant: 'GrowthInc', timestamp: '2026-03-26 08:00:00' },
  { id: '4', user: 'Emily Watson', action: 'Invited team member', tenant: 'DataDriven', timestamp: '2026-03-25 16:45:00' },
]

export default function AdminPage() {
  const [loading] = React.useState(false)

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
          <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-foreground-muted mt-1">Platform-wide management and analytics</p>
        </div>
        <Button variant="outline" className="gap-2">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground-muted">Total Users</p>
                <p className="text-2xl font-bold text-foreground mt-1">{stats.totalUsers.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground-muted">Total Tenants</p>
                <p className="text-2xl font-bold text-foreground mt-1">{stats.totalTenants}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Building2 className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground-muted">Monthly Revenue</p>
                <p className="text-2xl font-bold text-emerald-400 mt-1">
                  ${(stats.mrr / 100).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground-muted">Active Campaigns</p>
                <p className="text-2xl font-bold text-foreground mt-1">{stats.activeCampaigns}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Megaphone className="w-6 h-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tenant Management */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Tenant Management</CardTitle>
              <Button variant="ghost" size="sm" className="gap-1">
                View All <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tenants.map((tenant) => (
                <div
                  key={tenant.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-background-secondary"
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={tenant.name} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{tenant.name}</p>
                      <p className="text-xs text-foreground-muted">{tenant.users} users</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        tenant.plan === 'enterprise' ? 'emerald' : tenant.plan === 'growth' ? 'blue' : 'secondary'
                      }
                    >
                      {tenant.plan}
                    </Badge>
                    <Badge variant={tenant.status === 'active' ? 'emerald' : 'yellow'} className="text-xs">
                      {tenant.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2" />
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{activity.action}</p>
                    <p className="text-xs text-foreground-muted">
                      {activity.tenant} • {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Audit Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Audit Logs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-sm font-medium text-foreground-muted">User</th>
                  <th className="text-left p-3 text-sm font-medium text-foreground-muted">Action</th>
                  <th className="text-left p-3 text-sm font-medium text-foreground-muted">Tenant</th>
                  <th className="text-left p-3 text-sm font-medium text-foreground-muted">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id} className="border-b border-border last:border-0">
                    <td className="p-3 text-sm text-foreground">{log.user}</td>
                    <td className="p-3 text-sm text-foreground">{log.action}</td>
                    <td className="p-3 text-sm text-foreground-muted">{log.tenant}</td>
                    <td className="p-3 text-sm text-foreground-muted">{log.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
