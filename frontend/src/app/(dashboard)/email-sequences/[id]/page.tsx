'use client'

import * as React from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from '@/components/ui/Modal'
import { Plus, ChevronRight, GripVertical, Mail, Clock, Edit, Trash2 } from 'lucide-react'

const mockSequence = {
  id: '1',
  name: 'New Lead Nurture',
  description: 'Initial outreach sequence for new leads',
  status: 'active',
  trigger_type: 'lead_created',
  steps: [
    {
      id: 'step1',
      step_order: 1,
      delay_days: 0,
      subject: 'Welcome to MarketMind AI',
      preview: 'Thanks for signing up! Here is what you can expect...',
    },
    {
      id: 'step2',
      step_order: 2,
      delay_days: 2,
      subject: 'How to Get Started',
      preview: 'Here is a quick guide to help you set up your first campaign...',
    },
    {
      id: 'step3',
      step_order: 3,
      delay_days: 5,
      subject: '5 Marketing Mistakes to Avoid',
      preview: 'Most B2B companies make these mistakes. Are you?',
    },
    {
      id: 'step4',
      step_order: 4,
      delay_days: 8,
      subject: 'Scale Your Lead Generation',
      preview: 'Want to 2x your leads without 2xing your budget?',
    },
    {
      id: 'step5',
      step_order: 5,
      delay_days: 12,
      subject: 'Book a Demo',
      preview: 'Ready to see MarketMind AI in action? Let me show you...',
    },
  ],
}

export default function EmailSequenceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [sequence] = React.useState(mockSequence)
  const [showAddStepModal, setShowAddStepModal] = React.useState(false)
  const [newStep, setNewStep] = React.useState({
    subject: '',
    preview: '',
    delay_days: '3',
  })

  const sequenceId = params.id as string

  const handleAddStep = () => {
    setShowAddStepModal(false)
    setNewStep({ subject: '', preview: '', delay_days: '3' })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-foreground-muted mb-2">
          <Link href="/email-sequences" className="hover:text-foreground transition-colors">
            Email Sequences
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span>{sequence.name}</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground">{sequence.name}</h1>
              <Badge variant={sequence.status === 'active' ? 'emerald' : 'secondary'}>
                {sequence.status}
              </Badge>
            </div>
            <p className="text-foreground-muted mt-1">{sequence.description}</p>
          </div>
          <Button variant="primary" onClick={() => setShowAddStepModal(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Step
          </Button>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {sequence.steps.map((step, index) => (
          <Card key={step.id} className="relative">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                {/* Drag Handle */}
                <div className="flex-shrink-0 pt-1">
                  <GripVertical className="w-5 h-5 text-foreground-muted cursor-grab" />
                </div>

                {/* Step Number */}
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-sm font-medium">
                    {step.step_order}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-medium text-foreground">{step.subject}</h3>
                  </div>
                  <p className="text-sm text-foreground-muted mb-3">{step.preview}</p>
                  <div className="flex items-center gap-4 text-xs text-foreground-subtle">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Day {step.delay_days}
                    </span>
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      Email
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </Button>
                </div>
              </div>

              {/* Connector Line */}
              {index < sequence.steps.length - 1 && (
                <div className="absolute left-[3.25rem] top-full w-0.5 h-4 bg-border" />
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {sequence.steps.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Mail className="w-12 h-12 text-foreground-muted mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No steps yet</h3>
            <p className="text-sm text-foreground-muted mb-4">
              Add your first email step to this sequence
            </p>
            <Button variant="primary" onClick={() => setShowAddStepModal(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Add First Step
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add Step Modal */}
      <Modal open={showAddStepModal} onClose={() => setShowAddStepModal(false)} className="max-w-md">
        <ModalHeader>
          <ModalTitle>Add Email Step</ModalTitle>
          <ModalDescription>Add a new email to your sequence</ModalDescription>
        </ModalHeader>
        <ModalContent className="space-y-4">
          <Input
            label="Subject Line"
            value={newStep.subject}
            onChange={(e) => setNewStep({ ...newStep, subject: e.target.value })}
            placeholder="e.g., Welcome to MarketMind AI"
          />
          <Textarea
            label="Preview Text"
            value={newStep.preview}
            onChange={(e) => setNewStep({ ...newStep, preview: e.target.value })}
            placeholder="Short preview shown in email clients..."
          />
          <Input
            label="Send After (days)"
            type="number"
            value={newStep.delay_days}
            onChange={(e) => setNewStep({ ...newStep, delay_days: e.target.value })}
            placeholder="3"
          />
        </ModalContent>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setShowAddStepModal(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleAddStep}
            disabled={!newStep.subject.trim()}
          >
            Add Step
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
