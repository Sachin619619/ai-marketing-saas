'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Users, Plus, Search, Filter } from 'lucide-react'
import { Input } from '@/components/ui/Input'

const leads = [
  { id: '1', name: 'Sarah Chen', email: 'sarah@techcorp.com', company: 'TechCorp Inc.', score: 92, grade: 'A', status: 'new' },
  { id: '2', name: 'Marcus Johnson', email: 'marcus@growthlab.io', company: 'GrowthLab', score: 78, grade: 'B', status: 'contacted' },
  { id: '3', name: 'Emily Davis', email: 'emily@startupxyz.com', company: 'StartupXYZ', score: 65, grade: 'B', status: 'qualified' },
  { id: '4', name: 'James Wilson', email: 'james@enterprise.co', company: 'Enterprise Co.', score: 45, grade: 'C', status: 'new' },
  { id: '5', name: 'Lisa Park', email: 'lisa@innovate.tech', company: 'Innovate Tech', score: 88, grade: 'A', status: 'contacted' },
]

export default function LeadsPage() {
  const getGradeColor = (grade: string) => {
    if (grade === 'A') return 'emerald'
    if (grade === 'B') return 'amber'
    return 'outline'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Leads</h1>
          <p className="text-foreground-muted mt-1">Manage and track your potential customers</p>
        </div>
        <Button>
          <Plus className="w-4 h-4" />
          Add Lead
        </Button>
      </div>

      {/* Search and Filter */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-subtle" />
          <Input placeholder="Search leads..." className="pl-10" />
        </div>
        <Button variant="outline">
          <Filter className="w-4 h-4" />
          Filter
        </Button>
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
                  <th className="text-left p-4 text-sm font-medium text-foreground-muted">Grade</th>
                  <th className="text-left p-4 text-sm font-medium text-foreground-muted">Status</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} className="border-b border-border last:border-0 hover:bg-background-secondary/50 cursor-pointer">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                          <span className="text-xs font-medium text-emerald-400">
                            {lead.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{lead.name}</p>
                          <p className="text-xs text-foreground-muted">{lead.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-foreground">{lead.company}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-background-tertiary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${lead.score}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-foreground">{lead.score}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant={getGradeColor(lead.grade) as any}>
                        Grade {lead.grade}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-foreground-muted capitalize">{lead.status}</span>
                    </td>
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
