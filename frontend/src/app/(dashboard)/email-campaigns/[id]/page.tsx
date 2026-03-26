'use client'

import * as React from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs'
import { Send, Clock, Calendar, Eye, TrendingUp, Mail, MousePointer, MessageSquare } from 'lucide-react'

const mockCampaign = {
  id: '1',
  name: 'Q1 Nurture Sequence - SaaS Decision Makers',
  status: 'sent',
  subject: 'How to Scale Your B2B Marketing in 2026',
  type: 'nurture_sequence',
  from_name: 'MarketMind AI',
  from_email: 'hello@marketmind.ai',
  sent: 2450,
  delivered: 2420,
  opens: 890,
  clicks: 234,
  replies: 67,
  bounces: 12,
  unsubscribes: 8,
  open_rate: 36.8,
  click_rate: 9.67,
  reply_rate: 2.77,
  created_at: '2026-03-15T10:00:00',
  scheduled_at: '2026-03-15T10:00:00',
}

export default function EmailCampaignDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [campaign] = React.useState(mockCampaign)
  const [activeTab, setActiveTab] = React.useState('overview')

  const campaignId = params.id as string

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-foreground-muted mb-2">
          <Link href="/email-campaigns" className="hover:text-foreground transition-colors">
            Email Campaigns
          </Link>
          <span>→</span>
          <span>{campaign.name}</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{campaign.name}</h1>
            <p className="text-foreground-muted mt-1">Subject: {campaign.subject}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2">
              <Clock className="w-4 h-4" />
              Schedule
            </Button>
            <Button variant="primary" className="gap-2">
              <Send className="w-4 h-4" />
              Send Now
            </Button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Send className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">{campaign.sent.toLocaleString()}</p>
            <p className="text-xs text-foreground-muted">Sent</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Eye className="w-5 h-5 text-blue-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-emerald-400">{campaign.open_rate}%</p>
            <p className="text-xs text-foreground-muted">Open Rate</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <MousePointer className="w-5 h-5 text-purple-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-emerald-400">{campaign.click_rate}%</p>
            <p className="text-xs text-foreground-muted">Click Rate</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <MessageSquare className="w-5 h-5 text-amber-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">{campaign.reply_rate}%</p>
            <p className="text-xs text-foreground-muted">Reply Rate</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="w-5 h-5 text-red-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-red-400">{campaign.bounces}</p>
            <p className="text-xs text-foreground-muted">Bounces</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <CardTitle>Campaign Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">From</p>
                  <p className="text-sm text-foreground">{campaign.from_name} &lt;{campaign.from_email}&gt;</p>
                </div>
                <div>
                  <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">Subject</p>
                  <p className="text-sm text-foreground">{campaign.subject}</p>
                </div>
                <div>
                  <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">Status</p>
                  <Badge variant="emerald">{campaign.status}</Badge>
                </div>
                <div>
                  <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">Sent Date</p>
                  <p className="text-sm text-foreground">
                    {new Date(campaign.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content">
          <Card>
            <CardHeader>
              <CardTitle>Email Content Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-6 bg-background-secondary rounded-lg border border-border">
                <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Subject Line</p>
                <h3 className="text-lg font-medium text-foreground mb-4">{campaign.subject}</h3>
                <div className="prose prose-sm max-w-none text-foreground">
                  <p>
                    Hi [First Name],<br /><br />
                    Are you struggling to scale your B2B marketing while keeping customer acquisition costs manageable?
                    <br /><br />
                    Over the past quarter, we have helped 200+ SaaS companies reduce their CAC by an average of 35% while
                    increasing lead volume by 50%.
                    <br /><br />
                    Here is what we found works:
                  </p>
                  <ul>
                    <li>AI-powered content generation that scales 10x</li>
                    <li>Automated lead scoring to focus on the right prospects</li>
                    <li>Multi-channel attribution to understand true ROI</li>
                  </ul>
                  <p>
                    <br />
                    Would you be open to a 20-minute call this week to see how we could apply this to your specific situation?
                    <br /><br />
                    Best,<br />
                    The MarketMind AI Team
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Delivery Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-background-secondary">
                  <span className="text-sm text-foreground">Total Recipients</span>
                  <span className="font-medium text-foreground">{campaign.sent.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-background-secondary">
                  <span className="text-sm text-foreground">Delivered</span>
                  <span className="font-medium text-emerald-400">{campaign.delivered.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-background-secondary">
                  <span className="text-sm text-foreground">Opened</span>
                  <span className="font-medium text-emerald-400">{campaign.opens.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-background-secondary">
                  <span className="text-sm text-foreground">Clicked</span>
                  <span className="font-medium text-emerald-400">{campaign.clicks.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-background-secondary">
                  <span className="text-sm text-foreground">Replied</span>
                  <span className="font-medium text-emerald-400">{campaign.replies.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-background-secondary">
                  <span className="text-sm text-foreground">Bounced</span>
                  <span className="font-medium text-red-400">{campaign.bounces}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-background-secondary">
                  <span className="text-sm text-foreground">Unsubscribed</span>
                  <span className="font-medium text-red-400">{campaign.unsubscribes}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
