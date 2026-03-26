'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import {
  Plus,
  Pause,
  Play,
  Eye,
  TrendingUp,
  TrendingDown,
  DollarSign,
  MousePointer,
  Target,
} from 'lucide-react'
import { campaignsApi } from '@/lib/api'

const mockCampaigns = [
  {
    id: '1',
    name: 'Q1 LinkedIn Brand Awareness',
    platform: 'linkedin',
    status: 'active',
    budget_total: 5000,
    impressions: 125430,
    clicks: 2341,
    cost: 4520,
    conversions: 89,
  },
  {
    id: '2',
    name: 'Google Search - SaaS Keywords',
    platform: 'google',
    status: 'active',
    budget_total: 3000,
    impressions: 89432,
    clicks: 3456,
    cost: 2890,
    conversions: 112,
  },
  {
    id: '3',
    name: 'LinkedIn Lead Gen - Free Trial',
    platform: 'linkedin',
    status: 'paused',
    budget_total: 2000,
    impressions: 45678,
    clicks: 1234,
    cost: 1890,
    conversions: 45,
  },
  {
    id: '4',
    name: 'Google Display - Retargeting',
    platform: 'google',
    status: 'ended',
    budget_total: 1500,
    impressions: 234567,
    clicks: 4567,
    cost: 1450,
    conversions: 67,
  },
]

const platformIcons: Record<string, string> = {
  linkedin: 'LinkedIn',
  google: 'Google Ads',
}

const statusConfig: Record<string, { label: string; color: 'emerald' | 'yellow' | 'secondary' }> = {
  active: { label: 'Active', color: 'emerald' },
  paused: { label: 'Paused', color: 'yellow' },
  ended: { label: 'Ended', color: 'secondary' },
}

export default function CampaignsPage() {
  const router = useRouter()
  const [campaigns, setCampaigns] = React.useState(mockCampaigns)
  const [loading, setLoading] = React.useState(false)
  const [showCreateModal, setShowCreateModal] = React.useState(false)
  const [creating, setCreating] = React.useState(false)
  const [newCampaign, setNewCampaign] = React.useState({
    name: '',
    platform: 'linkedin',
    budget: '',
  })

  const handleCreateCampaign = async () => {
    if (!newCampaign.name.trim()) return
    setCreating(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      const campaign = {
        id: String(Date.now()),
        name: newCampaign.name,
        platform: newCampaign.platform,
        status: 'active',
        budget_total: Number(newCampaign.budget) || 0,
        impressions: 0,
        clicks: 0,
        cost: 0,
        conversions: 0,
      }
      setCampaigns([campaign, ...campaigns])
      setShowCreateModal(false)
      setNewCampaign({ name: '', platform: 'linkedin', budget: '' })
    } finally {
      setCreating(false)
    }
  }

  const handlePause = async (id: string) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: c.status === 'paused' ? 'active' : 'paused' } : c))
    )
  }

  const handleResume = async (id: string) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'active' } : c))
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Campaigns</h1>
          <p className="text-foreground-muted mt-1">
            Manage your advertising campaigns
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => setShowCreateModal(true)}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Create Campaign
        </Button>
      </div>

      {/* Campaigns Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Spinner size="lg" />
        </div>
      ) : campaigns.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-foreground-muted">No campaigns yet</p>
          <Button variant="primary" onClick={() => setShowCreateModal(true)} className="mt-4 gap-2">
            <Plus className="w-4 h-4" />
            Create Your First Campaign
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {campaigns.map((campaign) => {
            const status = statusConfig[campaign.status]
            const ctr = campaign.impressions > 0 ? ((campaign.clicks / campaign.impressions) * 100).toFixed(2) : '0.00'
            const cpc = campaign.clicks > 0 ? (campaign.cost / campaign.clicks).toFixed(2) : '0.00'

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
                        {platformIcons[campaign.platform]} • Budget ${campaign.budget_total.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {campaign.status === 'active' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handlePause(campaign.id)}
                          className="gap-1"
                        >
                          <Pause className="w-4 h-4" />
                        </Button>
                      ) : campaign.status === 'paused' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleResume(campaign.id)}
                          className="gap-1"
                        >
                          <Play className="w-4 h-4" />
                        </Button>
                      ) : null}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push(`/campaigns/${campaign.id}`)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-xs text-foreground-muted">Impressions</p>
                      <p className="text-lg font-bold text-foreground">
                        {campaign.impressions.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-foreground-muted">Clicks</p>
                      <p className="text-lg font-bold text-foreground">
                        {campaign.clicks.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-foreground-muted">Cost</p>
                      <p className="text-lg font-bold text-foreground">
                        ${campaign.cost.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-foreground-muted">Conversions</p>
                      <p className="text-lg font-bold text-emerald-400">
                        {campaign.conversions}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                    <div className="flex items-center gap-4 text-xs text-foreground-muted">
                      <span>CTR: {ctr}%</span>
                      <span>CPC: ${cpc}</span>
                    </div>
                    <Link
                      href={`/campaigns/${campaign.id}`}
                      className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                    >
                      View Details →
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Create Modal */}
      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)} className="max-w-md">
        <ModalHeader>
          <ModalTitle>Create Campaign</ModalTitle>
          <ModalDescription>Set up a new advertising campaign</ModalDescription>
        </ModalHeader>
        <ModalContent className="space-y-4">
          <Input
            label="Campaign Name"
            value={newCampaign.name}
            onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
            placeholder="e.g., Q2 LinkedIn Brand Awareness"
          />
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Platform</label>
            <Select
              value={newCampaign.platform}
              onChange={(e) => setNewCampaign({ ...newCampaign, platform: e.target.value })}
              options={[
                { value: 'linkedin', label: 'LinkedIn Ads' },
                { value: 'google', label: 'Google Ads' },
              ]}
            />
          </div>
          <Input
            label="Total Budget ($)"
            type="number"
            value={newCampaign.budget}
            onChange={(e) => setNewCampaign({ ...newCampaign, budget: e.target.value })}
            placeholder="5000"
          />
        </ModalContent>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleCreateCampaign}
            loading={creating}
            disabled={!newCampaign.name.trim()}
          >
            Create Campaign
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
