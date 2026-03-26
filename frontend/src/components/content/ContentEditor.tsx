'use client'

import * as React from 'react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Spinner } from '@/components/ui/Spinner'
import { Save, RefreshCw, Send } from 'lucide-react'

interface ContentEditorProps {
  title: string
  body: string
  type: 'blog_post' | 'linkedin_post' | 'ad_copy'
  status: 'draft' | 'published' | 'scheduled'
  onSave: (data: { title: string; body: string }) => void
  onRegenerate: () => void
  onPublish?: () => void
  onTitleChange: (title: string) => void
  onBodyChange: (body: string) => void
  loading?: boolean
  saving?: boolean
}

const typeLabels: Record<string, string> = {
  blog_post: 'Blog Post',
  linkedin_post: 'LinkedIn Post',
  ad_copy: 'Ad Copy',
}

export function ContentEditor({
  title,
  body,
  type,
  status,
  onSave,
  onRegenerate,
  onPublish,
  onTitleChange,
  onBodyChange,
  loading,
  saving,
}: ContentEditorProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CardTitle>Editing {typeLabels[type]}</CardTitle>
              <Badge variant={status === 'published' ? 'emerald' : status === 'scheduled' ? 'yellow' : 'secondary'}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={onRegenerate}
                loading={loading}
                className="gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Regenerate
              </Button>
              <Button
                variant="primary"
                onClick={() => onSave({ title, body })}
                loading={saving}
                className="gap-2"
              >
                <Save className="w-4 h-4" />
                Save
              </Button>
              {onPublish && (
                <Button variant="primary" onClick={onPublish} className="gap-2">
                  <Send className="w-4 h-4" />
                  Publish
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Title"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Enter a compelling title..."
          />
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Content
            </label>
            <Textarea
              value={body}
              onChange={(e) => onBodyChange(e.target.value)}
              placeholder="Write your content here..."
              className="min-h-[400px] font-mono text-sm"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ContentEditor
