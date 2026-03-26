'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import { Plus, Mail, Send, Clock, Eye, MessageSquare, TrendingUp } from 'lucide-react'

const mockEmailCampaigns = [
  {
    id: '1',
    name: 'Q1 Nurture Sequence - SaaS Decision Makers',
    status: 'sent',
    subject: 'How to Scale Your B2B Marketing in 2026',
    type: 'nurture_sequence',
    sent: 2450,
    delivered: 2420,
    opens: 890,
    clicks: 234,
    replies: 67,
    open_rate: 36.8,
    reply_rate: 2.77,
    created_at: '2026-03-15',
  },
  {
    id: '2',
    name: 'Product Launch Announcement',
    status: 'sending',
    subject: 'Introducing MarketMind AI 2.0',
    type: 'newsletter',
    sent: 1850,
    delivered: 1845,
    opens: 0,
    clicks: 0,
    replies: 0,
    open_rate: 0,
    reply_rate: 0,
    created_at: '2026-03-22',
  },
  {
    id: '3',
    name: 'Re-engagement Campaign - Cold Leads',
    status: 'draft',
    subject: "We miss you — here is what you missed",
    type: 're_engagement',
    sent: 0,
    delivered: 0,
    opens: 0,
    clicks: 0,
    replies: 0,
    open_rate: 0,
    reply_rate: 0,
    created_at: '2026-03-20',
  },
  {
    id: '4',
    name: 'Weekly Newsletter - March Week 3',
    status: 'sent',
    subject: 'This Week in B2B Marketing',
    type: 'newsletter',
    sent: 3200,
    delivered: 3180,
    opens: 1245,
    clicks: 456,
    replies: 89,
    open_rate: 39.1,
    reply_rate: 2.80,
    created_at: '2026-03-18',
  },
]

const statusConfig: Record<string, { label: string; color: 'emerald' | 'yellow' | 'secondary' }> = {
  draft: { label: 'Draft', color: 'secondary' },
  sending: { label: 'Sending', color: 'yellow' },
  sent: { label: 'Sent', color: 'emerald' },
}

const typeLabels: Record<string, string> = {
  newsletter: 'Newsletter',
  nurture_sequence: 'Nurture Sequence',
  cold_email: 'Cold Email',
  re_engagement: 'Re-engagement',
}

export default function EmailCampaignsPage() {
  const router = useRouter()
  const [campaigns] = React.useState(mockEmailCampaigns)
  const [showCreateModal, setShowCreateModal] = React.useState(false)
  const [creating, setCreating] = React.useState(false)
  const [newCampaign, setNewCampaign] = React.useState({
    name: '',
    subject: '',
    type: 'newsletter',
  })

  const handleCreate = async () => {
    if (!newCampaign.name.trim() || !newCampaign.subject.trim()) return
    setCreating(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      setShowCreateModal(false)
      setNewCampaign({ name: '', subject: '', type: 'newsletter' })
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Email Campaigns</h1>
          <p className="text-foreground-muted mt-1">
            Create and manage your email marketing campaigns
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowCreateModal(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Create Campaign
        </Button>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {campaigns.map((campaign) => {
          const status = statusConfig[campaign.status]
          return (
            <Card key={campaign.id} className="hover:border-emerald-500/50 transition-all">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-foreground">{campaign.name}</h3>
                      <Badge variant={status.color}>{status.label}</Badge>
                    </div>
                    <p className="text-sm text-foreground-muted">
                      Subject: {campaign.subject}
                    </p>
                    <Badge variant="secondary" className="mt-2 text-xs">
                      {typeLabels[campaign.type]}
                    </Badge>
                  </div>
                </div>

                {campaign.status !== 'draft' && (
                  <div className="grid grid-cols-4 gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-xs text-foreground-muted">Sent</p>
                      <p className="text-lg font-bold text-foreground">{campaign.sent.toLocaleString()}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-foreground-muted">Opens</p>
                      <p className="text-lg font-bold text-emerald-400">
                        {campaign.open_rate > 0 ? `${campaign.open_rate}%` : '-'}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-foreground-muted">Clicks</p>
                      <p className="text-lg font-bold text-blue-400">
                        {campaign.clicks > 0 ? campaign.clicks.toLocaleString() : '-'}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-foreground-muted">Replies</p>
                      <p className="text-lg font-bold text-purple-400">
                        {campaign.reply_rate > 0 ? `${campaign.reply_rate}%` : '-'}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <p className="text-xs text-foreground-muted">
                    Created {new Date(campaign.created_at).toLocaleDateString()}
                  </p>
                  <div className="flex items-center gap-2">
                    {campaign.status === 'draft' && (
                      <Button size="sm" variant="primary" className="gap-1">
                        <Send className="w-4 h-4" />
                        Send Now
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => router.push(`/email-campaigns/${campaign.id}`)}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Create Modal */}
      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)} className="max-w-md">
        <ModalHeader>
          <ModalTitle>Create Email Campaign</ModalTitle>
          <ModalDescription>Set up a new email marketing campaign</ModalDescription>
        </ModalHeader>
        <ModalContent className="space-y-4">
          <Input
            label="Campaign Name"
            value={newCampaign.name}
            onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
            placeholder="e.g., Q2 Nurture Sequence"
          />
          <Input
            label="Subject Line"
            value={newCampaign.subject}
            onChange={(e) => setNewCampaign({ ...newCampaign, subject: e.target.value })}
            placeholder="e.g., How to Scale Your Marketing"
          />
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Campaign Type</label>
            <Select
              value={newCampaign.type}
              onChange={(e) => setNewCampaign({ ...newCampaign, type: e.target.value })}
              options={[
                { value: 'newsletter', label: 'Newsletter' },
                { value: 'nurture_sequence', label: 'Nurture Sequence' },
                { value: 'cold_email', label: 'Cold Email' },
                { value: 're_engagement', label: 'Re-engagement' },
              ]}
            />
          </div>
        </ModalContent>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleCreate}
            loading={creating}
            disabled={!newCampaign.name.trim() || !newCampaign.subject.trim()}
          >
            Create Campaign
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
