'use client'

import * as React from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalFooter,
} from '@/components/ui/Modal'
import { Sparkles } from 'lucide-react'

interface ContentGeneratorProps {
  open: boolean
  onClose: () => void
  onGenerate: (data: {
    type: 'blog_post' | 'linkedin_post' | 'ad_copy'
    topic: string
    keywords: string
    tone: string
  }) => void
  loading?: boolean
}

const contentTypes = [
  { value: 'blog_post', label: 'Blog Post' },
  { value: 'linkedin_post', label: 'LinkedIn Post' },
  { value: 'ad_copy', label: 'Ad Copy' },
]

const tones = [
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'bold', label: 'Bold' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'persuasive', label: 'Persuasive' },
]

export function ContentGenerator({ open, onClose, onGenerate, loading }: ContentGeneratorProps) {
  const [type, setType] = React.useState<'blog_post' | 'linkedin_post' | 'ad_copy'>('blog_post')
  const [topic, setTopic] = React.useState('')
  const [keywords, setKeywords] = React.useState('')
  const [tone, setTone] = React.useState('professional')

  const handleSubmit = () => {
    if (!topic.trim()) return
    onGenerate({ type, topic, keywords, tone })
  }

  const handleClose = () => {
    setTopic('')
    setKeywords('')
    setTone('professional')
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} className="max-w-md">
      <ModalHeader>
        <ModalTitle>Generate Content with AI</ModalTitle>
        <ModalDescription>
          Let AI create compelling content tailored to your marketing strategy
        </ModalDescription>
      </ModalHeader>
      <ModalContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Content Type</label>
          <Select
            value={type}
            onChange={(e) => setType(e.target.value as any)}
            options={contentTypes}
          />
        </div>
        <Input
          label="Topic / Main Idea"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g., 5 Ways to Reduce CAC in B2B SaaS"
        />
        <Input
          label="Target Keywords"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="e.g., B2B SaaS, marketing automation, CAC"
        />
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Tone</label>
          <Select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            options={tones}
          />
        </div>
      </ModalContent>
      <ModalFooter>
        <Button variant="secondary" onClick={handleClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          loading={loading}
          disabled={!topic.trim()}
          className="gap-2"
        >
          <Sparkles className="w-4 h-4" />
          Generate Content
        </Button>
      </ModalFooter>
    </Modal>
  )
}

export default ContentGenerator
