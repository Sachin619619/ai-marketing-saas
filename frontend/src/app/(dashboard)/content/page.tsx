'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { FileText, Plus, Clock } from 'lucide-react'

const contents = [
  { id: '1', title: '10 Proven Strategies for B2B Lead Generation', type: 'blog_post', status: 'published', updatedAt: '2026-03-25' },
  { id: '2', title: 'How AI is Transforming Marketing in 2026', type: 'linkedin_post', status: 'draft', updatedAt: '2026-03-24' },
  { id: '3', title: 'Complete Guide to Google Ads Optimization', type: 'ad_copy', status: 'scheduled', updatedAt: '2026-03-23' },
  { id: '4', title: 'Email Sequence for New Subscribers', type: 'email_template', status: 'draft', updatedAt: '2026-03-22' },
]

export default function ContentPage() {
  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      blog_post: 'Blog Post',
      linkedin_post: 'LinkedIn Post',
      ad_copy: 'Ad Copy',
      email_template: 'Email Template',
    }
    return map[type] || type
  }

  const getStatusVariant = (status: string): 'emerald' | 'amber' | 'outline' => {
    if (status === 'published') return 'emerald'
    if (status === 'scheduled') return 'amber'
    return 'outline'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Content</h1>
          <p className="text-foreground-muted mt-1">Create and manage your marketing content</p>
        </div>
        <Button>
          <Plus className="w-4 h-4" />
          Create Content
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {contents.map((content) => (
          <Card key={content.id} hover>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{content.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{getTypeLabel(content.type)}</Badge>
                      <span className="text-xs text-foreground-subtle flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {content.updatedAt}
                      </span>
                    </div>
                  </div>
                </div>
                <Badge variant={getStatusVariant(content.status)}>
                  {content.status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
