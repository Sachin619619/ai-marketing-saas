'use client'

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Megaphone, Plus } from 'lucide-react'

export default function CampaignsPage() {
  const campaigns = [
    { id: '1', name: 'Q1 Lead Generation', status: 'active', type: 'google_ads', budget: 2500 },
    { id: '2', name: 'Product Launch Campaign', status: 'active', type: 'linkedin_ads', budget: 5000 },
    { id: '3', name: 'Brand Awareness Push', status: 'paused', type: 'content', budget: 1500 },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Campaigns</h1>
          <p className="text-foreground-muted mt-1">Manage your marketing campaigns</p>
        </div>
        <Button>
          <Plus className="w-4 h-4" />
          New Campaign
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {campaigns.map((campaign) => (
          <Card key={campaign.id} hover>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                    <Megaphone className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{campaign.name}</p>
                    <p className="text-sm text-foreground-muted capitalize">{campaign.type.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">${campaign.budget.toLocaleString()}</p>
                    <p className="text-xs text-foreground-muted">Budget</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    campaign.status === 'active'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {campaign.status}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
