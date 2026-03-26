'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs'
import {
  User,
  Building2,
  Link2,
  Users,
  CreditCard,
  Bell,
  Shield,
  Palette,
  Save,
  Plus,
  ExternalLink,
  CheckCircle,
} from 'lucide-react'

const teamMembers = [
  { id: '1', name: 'Sarah Chen', email: 'sarah@company.com', role: 'tenant_admin', avatar: null },
  { id: '2', name: 'Michael Roberts', email: 'michael@company.com', role: 'tenant_member', avatar: null },
  { id: '3', name: 'Emily Watson', email: 'emily@company.com', role: 'viewer', avatar: null },
]

const integrations = [
  { id: 'google_ads', name: 'Google Ads', status: 'connected', icon: '🔍' },
  { id: 'linkedin_ads', name: 'LinkedIn Ads', status: 'connected', icon: '💼' },
  { id: 'stripe', name: 'Stripe', status: 'connected', icon: '💳' },
  { id: 'salesforce', name: 'Salesforce', status: 'disconnected', icon: '☁️' },
]

const notificationSettings = [
  { id: 'campaign_alerts', label: 'Campaign Alerts', email: true, dashboard: true },
  { id: 'lead_alerts', label: 'Lead Alerts', email: true, dashboard: true },
  { id: 'optimization', label: 'Optimization Actions', email: false, dashboard: true },
  { id: 'billing', label: 'Billing Notifications', email: true, dashboard: true },
  { id: 'weekly_report', label: 'Weekly Performance Report', email: true, dashboard: false },
]

export default function SettingsPage() {
  const [activeTab, setActiveTab] = React.useState('profile')
  const [saving, setSaving] = React.useState(false)

  const handleSave = async () => {
    setSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-foreground-muted mt-1">Manage your account and preferences</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-start gap-6">
          {/* Sidebar */}
          <div className="w-56 flex-shrink-0">
            <Card>
              <CardContent className="p-2">
                <TabsList className="flex-col w-full">
                  <TabsTrigger value="profile" className="w-full justify-start gap-2">
                    <User className="w-4 h-4" /> Profile
                  </TabsTrigger>
                  <TabsTrigger value="business" className="w-full justify-start gap-2">
                    <Building2 className="w-4 h-4" /> Business
                  </TabsTrigger>
                  <TabsTrigger value="integrations" className="w-full justify-start gap-2">
                    <Link2 className="w-4 h-4" /> Integrations
                  </TabsTrigger>
                  <TabsTrigger value="team" className="w-full justify-start gap-2">
                    <Users className="w-4 h-4" /> Team
                  </TabsTrigger>
                  <TabsTrigger value="billing" className="w-full justify-start gap-2">
                    <CreditCard className="w-4 h-4" /> Billing
                  </TabsTrigger>
                  <TabsTrigger value="notifications" className="w-full justify-start gap-2">
                    <Bell className="w-4 h-4" /> Notifications
                  </TabsTrigger>
                </TabsList>
              </CardContent>
            </Card>
          </div>

          {/* Content */}
          <div className="flex-1">
            {/* Profile Tab */}
            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Settings</CardTitle>
                  <CardDescription>Update your personal information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 mb-6">
                    <Avatar name="Sarah Chen" size="xl" />
                    <div>
                      <Button variant="outline" size="sm">Change Avatar</Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="First Name" defaultValue="Sarah" />
                    <Input label="Last Name" defaultValue="Chen" />
                  </div>
                  <Input label="Email" type="email" defaultValue="sarah@company.com" />
                  <Input label="Phone" type="tel" defaultValue="+1 (415) 555-0123" />
                  <hr className="border-border" />
                  <h4 className="font-medium text-foreground">Change Password</h4>
                  <Input label="Current Password" type="password" placeholder="••••••••" />
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="New Password" type="password" placeholder="••••••••" />
                    <Input label="Confirm Password" type="password" placeholder="••••••••" />
                  </div>
                  <Button onClick={handleSave} loading={saving} className="gap-2">
                    <Save className="w-4 h-4" />
                    Save Changes
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Business Tab */}
            <TabsContent value="business">
              <Card>
                <CardHeader>
                  <CardTitle>Business Information</CardTitle>
                  <CardDescription>Your company details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input label="Company Name" defaultValue="TechCorp" />
                  <Input label="Website URL" defaultValue="https://techcorp.io" />
                  <Input label="Industry" defaultValue="SaaS" />
                  <div className="p-6 border-2 border-dashed border-border rounded-lg text-center">
                    <div className="w-16 h-16 bg-background-secondary rounded-lg mx-auto mb-3 flex items-center justify-center">
                      <Building2 className="w-8 h-8 text-foreground-muted" />
                    </div>
                    <p className="text-sm text-foreground-muted mb-2">Drag and drop your logo here</p>
                    <Button variant="outline" size="sm">Upload Logo</Button>
                  </div>
                  <Button onClick={handleSave} loading={saving} className="gap-2">
                    <Save className="w-4 h-4" />
                    Save Changes
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Integrations Tab */}
            <TabsContent value="integrations">
              <Card>
                <CardHeader>
                  <CardTitle>Connected Integrations</CardTitle>
                  <CardDescription>Manage your third-party integrations</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {integrations.map((integration) => (
                    <div
                      key={integration.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-background-secondary"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{integration.icon}</span>
                        <div>
                          <p className="font-medium text-foreground">{integration.name}</p>
                          <p className="text-xs text-foreground-muted">
                            {integration.status === 'connected' ? 'Connected' : 'Not connected'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {integration.status === 'connected' ? (
                          <Button variant="secondary" size="sm" className="gap-1">
                            <CheckCircle className="w-4 h-4" />
                            Connected
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" className="gap-1">
                            <ExternalLink className="w-4 h-4" />
                            Connect
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Team Tab */}
            <TabsContent value="team">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Team Members</CardTitle>
                      <CardDescription>Manage your team access</CardDescription>
                    </div>
                    <Button variant="primary" size="sm" className="gap-2">
                      <Plus className="w-4 h-4" />
                      Invite Member
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {teamMembers.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-background-secondary"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar name={member.name} size="md" />
                          <div>
                            <p className="font-medium text-foreground">{member.name}</p>
                            <p className="text-xs text-foreground-muted">{member.email}</p>
                          </div>
                        </div>
                        <Badge variant={member.role === 'tenant_admin' ? 'emerald' : 'secondary'}>
                          {member.role.replace('tenant_', '')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Billing Tab */}
            <TabsContent value="billing">
              <Card>
                <CardHeader>
                  <CardTitle>Subscription & Billing</CardTitle>
                  <CardDescription>Manage your plan and payment</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-foreground">Growth Plan</p>
                          <Badge variant="emerald">Active</Badge>
                        </div>
                        <p className="text-sm text-foreground-muted mt-1">$249/month • Renews on Apr 1, 2026</p>
                      </div>
                      <Button variant="outline" size="sm">Manage Plan</Button>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground mb-3">Plan Features</h4>
                    <div className="space-y-2 text-sm text-foreground-muted">
                      <p>✓ Unlimited campaigns</p>
                      <p>✓ 10,000 leads</p>
                      <p>✓ 1,000 emails/day</p>
                      <p>✓ Google Ads & LinkedIn Ads integration</p>
                      <p>✓ Email sequences</p>
                      <p>✓ Optimization agent</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                  <CardDescription>Choose how you want to be notified</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {notificationSettings.map((setting) => (
                      <div
                        key={setting.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-background-secondary"
                      >
                        <p className="text-sm font-medium text-foreground">{setting.label}</p>
                        <div className="flex items-center gap-4">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" defaultChecked={setting.email} className="rounded" />
                            <span className="text-xs text-foreground-muted">Email</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" defaultChecked={setting.dashboard} className="rounded" />
                            <span className="text-xs text-foreground-muted">Dashboard</span>
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button onClick={handleSave} loading={saving} className="gap-2">
                    <Save className="w-4 h-4" />
                    Save Preferences
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </div>
      </Tabs>
    </div>
  )
}
