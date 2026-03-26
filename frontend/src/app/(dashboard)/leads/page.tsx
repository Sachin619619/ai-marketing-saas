'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Drawer, DrawerHeader, DrawerTitle, DrawerDescription, DrawerContent } from '@/components/ui/Drawer'
import { Spinner } from '@/components/ui/Spinner'
import { Plus, Search, Filter, Mail, Phone, Building2, Calendar, Activity } from 'lucide-react'

const mockLeads = [
  {
    id: '1',
    name: 'Sarah Chen',
    email: 'sarah.chen@techcorp.io',
    company: 'TechCorp',
    job_title: 'VP Marketing',
    phone: '+1 (415) 555-0123',
    score: 85,
    grade: 'A',
    status: 'qualified',
    source: 'linkedin_ads',
    last_activity: '2026-03-25',
    lifecycle_stage: 'mql',
    activities: [
      { type: 'email_sent', description: 'Sequence email sent', date: '2026-03-25' },
      { type: 'email_opened', description: 'Opened: "Scale Your Marketing"', date: '2026-03-24' },
      { type: 'page_view', description: 'Viewed pricing page', date: '2026-03-23' },
    ],
  },
  {
    id: '2',
    name: 'Michael Roberts',
    email: 'michael@startupxyz.com',
    company: 'StartupXYZ',
    job_title: 'Marketing Director',
    phone: '+1 (650) 555-0456',
    score: 72,
    grade: 'B',
    status: 'contacted',
    source: 'google_ads',
    last_activity: '2026-03-22',
    lifecycle_stage: 'lead',
    activities: [],
  },
  {
    id: '3',
    name: 'Emily Watson',
    email: 'emily.w@enterprise.co',
    company: 'Enterprise Co',
    job_title: 'CMO',
    phone: '+1 (212) 555-0789',
    score: 45,
    grade: 'C',
    status: 'new',
    source: 'organic',
    last_activity: '2026-03-20',
    lifecycle_stage: 'subscriber',
    activities: [],
  },
  {
    id: '4',
    name: 'James Liu',
    email: 'jliu@growthinc.com',
    company: 'Growth Inc',
    job_title: 'Head of Growth',
    phone: '+1 (310) 555-0234',
    score: 28,
    grade: 'D',
    status: 'new',
    source: 'content',
    last_activity: '2026-03-18',
    lifecycle_stage: 'subscriber',
    activities: [],
  },
]

const gradeConfig: Record<string, { label: string; color: 'emerald' | 'blue' | 'yellow' | 'secondary' }> = {
  A: { label: 'Hot', color: 'emerald' },
  B: { label: 'Warm', color: 'blue' },
  C: { label: 'Cool', color: 'yellow' },
  D: { label: 'Cold', color: 'secondary' },
}

const statusConfig: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  unqualified: 'Unqualified',
}

export default function LeadsPage() {
  const router = useRouter()
  const [leads] = React.useState(mockLeads)
  const [search, setSearch] = React.useState('')
  const [filterGrade, setFilterGrade] = React.useState('all')
  const [selectedLead, setSelectedLead] = React.useState<typeof mockLeads[0] | null>(null)

  const filteredLeads = React.useMemo(() => {
    return leads.filter((lead) => {
      const matchesSearch =
        lead.name.toLowerCase().includes(search.toLowerCase()) ||
        lead.email.toLowerCase().includes(search.toLowerCase()) ||
        lead.company.toLowerCase().includes(search.toLowerCase())
      const matchesGrade = filterGrade === 'all' || lead.grade === filterGrade
      return matchesSearch && matchesGrade
    })
  }, [leads, search, filterGrade])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Leads</h1>
          <p className="text-foreground-muted mt-1">
            Manage and qualify your potential customers
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => router.push('/leads/new')}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Lead
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
          <input
            type="text"
            placeholder="Search leads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-background-secondary border border-border rounded-lg text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex items-center gap-2">
          {['all', 'A', 'B', 'C', 'D'].map((grade) => (
            <button
              key={grade}
              onClick={() => setFilterGrade(grade)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                filterGrade === grade
                  ? 'bg-emerald-500 text-white'
                  : 'bg-background-secondary text-foreground-muted hover:text-foreground'
              }`}
            >
              {grade === 'all' ? 'All' : `Grade ${grade}`}
            </button>
          ))}
        </div>
      </div>

      {/* Leads Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-sm font-medium text-foreground-muted">Name</th>
                  <th className="text-left p-4 text-sm font-medium text-foreground-muted">Company</th>
                  <th className="text-left p-4 text-sm font-medium text-foreground-muted">Score</th>
                  <th className="text-left p-4 text-sm font-medium text-foreground-muted">Status</th>
                  <th className="text-left p-4 text-sm font-medium text-foreground-muted">Last Activity</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => {
                  const gradeInfo = gradeConfig[lead.grade]
                  return (
                    <tr
                      key={lead.id}
                      className="border-b border-border last:border-0 hover:bg-background-secondary cursor-pointer transition-colors"
                      onClick={() => router.push(`/leads/${lead.id}`)}
                    >
                      <td className="p-4">
                        <div>
                          <p className="font-medium text-foreground">{lead.name}</p>
                          <p className="text-sm text-foreground-muted">{lead.email}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <p className="text-sm text-foreground">{lead.company}</p>
                        <p className="text-xs text-foreground-muted">{lead.job_title}</p>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-24">
                            <ProgressBar value={lead.score} size="sm" />
                          </div>
                          <Badge variant={gradeInfo.color} className="text-xs">
                            {lead.grade}
                          </Badge>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant="secondary">{statusConfig[lead.status]}</Badge>
                      </td>
                      <td className="p-4 text-sm text-foreground-muted">
                        {new Date(lead.last_activity).toLocaleDateString()}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Lead Detail Drawer */}
      <Drawer open={!!selectedLead} onClose={() => setSelectedLead(null)}>
        {selectedLead && (
          <>
            <DrawerHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center text-white font-medium">
                  {selectedLead.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <DrawerTitle>{selectedLead.name}</DrawerTitle>
                  <DrawerDescription>{selectedLead.job_title} at {selectedLead.company}</DrawerDescription>
                </div>
              </div>
            </DrawerHeader>
            <DrawerContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-foreground-muted" />
                  <span className="text-sm text-foreground">{selectedLead.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-foreground-muted" />
                  <span className="text-sm text-foreground">{selectedLead.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Building2 className="w-4 h-4 text-foreground-muted" />
                  <span className="text-sm text-foreground">{selectedLead.company}</span>
                </div>
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-foreground mb-3">Actions</h4>
                  <div className="flex gap-2">
                    <Button size="sm" className="gap-1">
                      <Mail className="w-4 h-4" />
                      Send Email
                    </Button>
                    <Button size="sm" variant="secondary" className="gap-1">
                      <Phone className="w-4 h-4" />
                      Log Call
                    </Button>
                    <Button size="sm" variant="secondary" className="gap-1">
                      <Activity className="w-4 h-4" />
                      Add Note
                    </Button>
                  </div>
                </div>
              </div>
            </DrawerContent>
          </>
        )}
      </Drawer>
    </div>
  )
}
