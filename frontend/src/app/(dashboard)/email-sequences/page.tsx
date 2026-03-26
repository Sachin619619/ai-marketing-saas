'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Plus, List, Users, Clock, ChevronRight } from 'lucide-react'

const mockSequences = [
  {
    id: '1',
    name: 'New Lead Nurture',
    description: 'Initial outreach sequence for new leads',
    status: 'active',
    trigger_type: 'lead_created',
    steps_count: 5,
    enrolled_count: 234,
    completion_rate: 42,
  },
  {
    id: '2',
    name: 'Demo Follow-up',
    description: 'Follow-up sequence after demo requests',
    status: 'active',
    trigger_type: 'form_submit',
    steps_count: 3,
    enrolled_count: 156,
    completion_rate: 68,
  },
  {
    id: '3',
    name: 'Cold Outreach Re-engagement',
    description: 'Re-engage cold leads after 30 days',
    status: 'draft',
    trigger_type: 'manual',
    steps_count: 4,
    enrolled_count: 0,
    completion_rate: 0,
  },
  {
    id: '4',
    name: 'Trial to Paid Conversion',
    description: 'Convert free trial users to paid plans',
    status: 'active',
    trigger_type: 'campaign_enrolled',
    steps_count: 7,
    enrolled_count: 89,
    completion_rate: 31,
  },
]

const triggerLabels: Record<string, string> = {
  manual: 'Manual Enrollment',
  lead_created: 'New Lead Created',
  form_submit: 'Form Submission',
  campaign_enrolled: 'Campaign Enrollment',
}

export default function EmailSequencesPage() {
  const router = useRouter()
  const [sequences] = React.useState(mockSequences)
  const [showCreateModal, setShowCreateModal] = React.useState(false)
  const [creating, setCreating] = React.useState(false)
  const [newSequence, setNewSequence] = React.useState({
    name: '',
    description: '',
    trigger_type: 'manual',
  })

  const handleCreate = async () => {
    if (!newSequence.name.trim()) return
    setCreating(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      setShowCreateModal(false)
      setNewSequence({ name: '', description: '', trigger_type: 'manual' })
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Email Sequences</h1>
          <p className="text-foreground-muted mt-1">
            Automated multi-step email drip campaigns
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowCreateModal(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Create Sequence
        </Button>
      </div>

      {/* Sequences Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {sequences.map((sequence) => (
          <Card key={sequence.id} className="hover:border-emerald-500/50 transition-all">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-foreground">{sequence.name}</h3>
                    <Badge variant={sequence.status === 'active' ? 'emerald' : 'secondary'}>
                      {sequence.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground-muted">{sequence.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center p-3 rounded-lg bg-background-secondary">
                  <List className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-foreground">{sequence.steps_count}</p>
                  <p className="text-xs text-foreground-muted">Steps</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-background-secondary">
                  <Users className="w-4 h-4 text-blue-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-foreground">{sequence.enrolled_count}</p>
                  <p className="text-xs text-foreground-muted">Enrolled</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-background-secondary">
                  <Clock className="w-4 h-4 text-purple-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-foreground">
                    {sequence.completion_rate > 0 ? `${sequence.completion_rate}%` : '-'}
                  </p>
                  <p className="text-xs text-foreground-muted">Completion</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-border">
                <Badge variant="secondary" className="text-xs">
                  {triggerLabels[sequence.trigger_type]}
                </Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => router.push(`/email-sequences/${sequence.id}`)}
                  className="gap-1"
                >
                  Edit Sequence
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Modal */}
      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)} className="max-w-md">
        <ModalHeader>
          <ModalTitle>Create Email Sequence</ModalTitle>
          <ModalDescription>Set up a new automated email sequence</ModalDescription>
        </ModalHeader>
        <ModalContent className="space-y-4">
          <Input
            label="Sequence Name"
            value={newSequence.name}
            onChange={(e) => setNewSequence({ ...newSequence, name: e.target.value })}
            placeholder="e.g., New Lead Nurture"
          />
          <Input
            label="Description"
            value={newSequence.description}
            onChange={(e) => setNewSequence({ ...newSequence, description: e.target.value })}
            placeholder="Brief description of this sequence"
          />
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Trigger Type</label>
            <Select
              value={newSequence.trigger_type}
              onChange={(e) => setNewSequence({ ...newSequence, trigger_type: e.target.value })}
              options={[
                { value: 'manual', label: 'Manual Enrollment' },
                { value: 'lead_created', label: 'New Lead Created' },
                { value: 'form_submit', label: 'Form Submission' },
                { value: 'campaign_enrolled', label: 'Campaign Enrollment' },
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
            disabled={!newSequence.name.trim()}
          >
            Create Sequence
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
