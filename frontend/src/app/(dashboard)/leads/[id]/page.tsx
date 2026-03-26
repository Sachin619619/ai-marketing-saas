'use client'

import * as React from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Avatar } from '@/components/ui/Avatar'
import { Spinner } from '@/components/ui/Spinner'
import { ChevronRight, Mail, Phone, Building2, Calendar, Activity, RefreshCw, Send, MessageSquare, Edit, MousePointer } from 'lucide-react'

const mockLead = {
  id: '1',
  name: 'Sarah Chen',
  email: 'sarah.chen@techcorp.io',
  company: 'TechCorp',
  job_title: 'VP Marketing',
  phone: '+1 (415) 555-0123',
  source: 'linkedin_ads',
  score: 85,
  grade: 'A',
  status: 'qualified',
  lifecycle_stage: 'mql',
  last_contacted: '2026-03-25',
  score_breakdown: {
    demographic: 28,
    behavioral: 34,
    engagement: 23,
  },
  activities: [
    { type: 'email_sent', description: 'Sequence email sent: "Scale Your Marketing"', date: '2026-03-25T10:30:00' },
    { type: 'email_opened', description: 'Opened: "Scale Your Marketing"', date: '2026-03-24T14:22:00' },
    { type: 'page_view', description: 'Viewed Pricing Page', date: '2026-03-23T09:15:00' },
    { type: 'email_clicked', description: 'Clicked CTA in: "30-Day B2B Guide"', date: '2026-03-22T16:45:00' },
    { type: 'form_submit', description: 'Downloaded: B2B Marketing Guide', date: '2026-03-21T11:00:00' },
  ],
}

const gradeConfig: Record<string, { label: string; color: 'emerald' | 'blue' | 'yellow' | 'secondary' }> = {
  A: { label: 'Hot', color: 'emerald' },
  B: { label: 'Warm', color: 'blue' },
  C: { label: 'Cool', color: 'yellow' },
  D: { label: 'Cold', color: 'secondary' },
}

const activityIcons: Record<string, any> = {
  email_sent: Send,
  email_opened: Mail,
  email_clicked: MousePointer,
  page_view: Activity,
  form_submit: MessageSquare,
  call: Phone,
  note: MessageSquare,
}

export default function LeadDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [lead, setLead] = React.useState(mockLead)
  const [showNoteModal, setShowNoteModal] = React.useState(false)
  const [note, setNote] = React.useState('')

  const leadId = params.id as string
  const gradeInfo = gradeConfig[lead.grade]

  const handleRescore = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setLead((prev) => ({
      ...prev,
      score: Math.floor(Math.random() * 30) + 70,
      score_breakdown: {
        demographic: Math.floor(Math.random() * 15) + 20,
        behavioral: Math.floor(Math.random() * 20) + 30,
        engagement: Math.floor(Math.random() * 15) + 15,
      },
    }))
  }

  const handleAddNote = () => {
    setShowNoteModal(false)
    setNote('')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-foreground-muted mb-2">
          <Link href="/leads" className="hover:text-foreground transition-colors">
            Leads
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span>{lead.name}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={lead.name} size="xl" />
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-foreground">{lead.name}</h1>
                <Badge variant={gradeInfo.color}>{gradeInfo.label}</Badge>
                <Badge variant="secondary">{lead.lifecycle_stage.toUpperCase()}</Badge>
              </div>
              <p className="text-foreground-muted mt-1">
                {lead.job_title} at {lead.company}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" className="gap-2" onClick={() => router.push(`/leads/${leadId}/edit`)}>
              <Edit className="w-4 h-4" />
              Edit Lead
            </Button>
            <Button variant="primary" className="gap-2">
              <Mail className="w-4 h-4" />
              Send Email
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Score Breakdown */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Score Breakdown</CardTitle>
                <Button variant="ghost" size="sm" onClick={handleRescore} className="gap-1">
                  <RefreshCw className="w-4 h-4" />
                  Re-score
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-foreground-muted">Demographic (30%)</span>
                    <span className="text-sm font-medium text-foreground">{lead.score_breakdown.demographic}</span>
                  </div>
                  <ProgressBar value={lead.score_breakdown.demographic} max={30} variant="blue" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-foreground-muted">Behavioral (40%)</span>
                    <span className="text-sm font-medium text-foreground">{lead.score_breakdown.behavioral}</span>
                  </div>
                  <ProgressBar value={lead.score_breakdown.behavioral} max={40} variant="emerald" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-foreground-muted">Engagement (30%)</span>
                    <span className="text-sm font-medium text-foreground">{lead.score_breakdown.engagement}</span>
                  </div>
                  <ProgressBar value={lead.score_breakdown.engagement} max={30} variant="yellow" />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground-muted">Total Score</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32">
                      <ProgressBar value={lead.score} variant="emerald" />
                    </div>
                    <span className="text-xl font-bold text-emerald-400">{lead.score}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Activity Timeline */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Activity Timeline</CardTitle>
                <Button variant="secondary" size="sm" className="gap-1" onClick={() => setShowNoteModal(true)}>
                  <MessageSquare className="w-4 h-4" />
                  Add Note
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {lead.activities.map((activity, index) => {
                  const Icon = activityIcons[activity.type] || Activity
                  return (
                    <div key={index} className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full bg-background-secondary flex items-center justify-center flex-shrink-0">
                        <Icon className="w-4 h-4 text-foreground-muted" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-foreground">{activity.description}</p>
                        <p className="text-xs text-foreground-muted mt-1">
                          {new Date(activity.date).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contact Info */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-foreground-muted" />
                <span className="text-sm text-foreground">{lead.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-foreground-muted" />
                <span className="text-sm text-foreground">{lead.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Building2 className="w-4 h-4 text-foreground-muted" />
                <span className="text-sm text-foreground">{lead.company}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-foreground-muted" />
                <span className="text-sm text-foreground">
                  Last contacted: {new Date(lead.last_contacted).toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="primary" className="w-full gap-2">
                <Mail className="w-4 h-4" />
                Enroll in Sequence
              </Button>
              <Button variant="secondary" className="w-full gap-2">
                <Phone className="w-4 h-4" />
                Log Call
              </Button>
              <Button variant="secondary" className="w-full gap-2">
                <Activity className="w-4 h-4" />
                Re-score Lead
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
