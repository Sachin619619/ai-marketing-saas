'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { ChevronRight, Plus, X } from 'lucide-react'

const sourceOptions = [
  { value: 'linkedin_ads', label: 'LinkedIn Ads' },
  { value: 'google_ads', label: 'Google Ads' },
  { value: 'organic', label: 'Organic Search' },
  { value: 'content', label: 'Content Download' },
  { value: 'referral', label: 'Referral' },
  { value: 'import', label: 'CSV Import' },
  { value: 'manual', label: 'Manual Entry' },
]

export default function NewLeadPage() {
  const router = useRouter()
  const [saving, setSaving] = React.useState(false)
  const [tags, setTags] = React.useState<string[]>([])
  const [tagInput, setTagInput] = React.useState('')
  const [formData, setFormData] = React.useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    company: '',
    job_title: '',
    source: 'manual',
  })

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value })
  }

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()])
      setTagInput('')
    }
  }

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  const handleSave = async () => {
    if (!formData.email.trim()) return
    setSaving(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      router.push('/leads')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-foreground-muted mb-2">
          <Link href="/leads" className="hover:text-foreground transition-colors">
            Leads
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span>Add New Lead</span>
        </div>
        <h1 className="text-2xl font-bold text-foreground">Add New Lead</h1>
        <p className="text-foreground-muted mt-1">
          Manually add a new lead to your CRM
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
          <CardDescription>Basic details about the lead</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={formData.first_name}
              onChange={handleChange('first_name')}
              placeholder="John"
            />
            <Input
              label="Last Name"
              value={formData.last_name}
              onChange={handleChange('last_name')}
              placeholder="Doe"
            />
          </div>
          <Input
            label="Email *"
            type="email"
            value={formData.email}
            onChange={handleChange('email')}
            placeholder="john@company.com"
          />
          <Input
            label="Phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange('phone')}
            placeholder="+1 (555) 123-4567"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Company"
              value={formData.company}
              onChange={handleChange('company')}
              placeholder="Company name"
            />
            <Input
              label="Job Title"
              value={formData.job_title}
              onChange={handleChange('job_title')}
              placeholder="e.g., VP Marketing"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Source</label>
            <Select
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              options={sourceOptions}
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Tags</label>
            <div className="flex items-center gap-2 mb-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Add a tag..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddTag()
                  }
                }}
              />
              <Button variant="secondary" onClick={handleAddTag} type="button">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded-md text-sm"
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-emerald-300 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <Button variant="secondary" onClick={() => router.push('/leads')}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSave} loading={saving} disabled={!formData.email.trim()}>
          Add Lead
        </Button>
      </div>
    </div>
  )
}
