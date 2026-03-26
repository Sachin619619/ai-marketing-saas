'use client'

import * as React from 'react'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs'
import { ContentCard, type ContentType } from '@/components/content/ContentCard'
import { ContentGenerator } from '@/components/content/ContentGenerator'
import { Plus, Sparkles } from 'lucide-react'

const mockContent = [
  {
    id: '1',
    title: 'The Ultimate Guide to B2B SaaS Marketing in 2026',
    type: 'blog_post' as ContentType,
    status: 'published' as const,
    createdAt: '2026-03-20',
    preview: 'A comprehensive guide covering the latest trends, strategies, and tools for B2B SaaS marketing teams looking to scale their outbound efforts and improve CAC...',
  },
  {
    id: '2',
    title: 'Why Your LinkedIn Ads Are Underperforming (And How to Fix It)',
    type: 'linkedin_post' as ContentType,
    status: 'published' as const,
    createdAt: '2026-03-18',
    preview: 'Most B2B companies are making these critical mistakes with their LinkedIn ad campaigns. Here is what you need to stop doing today to improve your ROAS...',
  },
  {
    id: '3',
    title: '30-Day Cold Email Sequence for SaaS Lead Generation',
    type: 'ad_copy' as ContentType,
    status: 'draft' as const,
    createdAt: '2026-03-15',
    preview: 'A complete email sequence designed to nurture cold leads into demo requests. Includes subject lines, body copy, and follow-up templates...',
  },
  {
    id: '4',
    title: 'How to Build a Content Engine That Scales 10x',
    type: 'blog_post' as ContentType,
    status: 'draft' as const,
    createdAt: '2026-03-12',
    preview: 'Learn how to build a sustainable content creation machine that produces high-quality assets without burning out your team...',
  },
  {
    id: '5',
    title: 'From MQL to SQL: The Complete Nurture Playbook',
    type: 'linkedin_post' as ContentType,
    status: 'scheduled' as const,
    createdAt: '2026-03-10',
    preview: 'Your marketing qualified leads are not converting to sales qualified leads. Here is a proven playbook that bridges the gap and accelerates pipeline...',
  },
]

export default function ContentPage() {
  const [activeTab, setActiveTab] = React.useState('all')
  const [showGenerator, setShowGenerator] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [content, setContent] = React.useState(mockContent)

  const handleGenerate = async (data: {
    type: ContentType
    topic: string
    keywords: string
    tone: string
  }) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000))
      const newContent = {
        id: String(Date.now()),
        title: `Generated: ${data.topic}`,
        type: data.type,
        status: 'draft' as const,
        createdAt: new Date().toISOString().split('T')[0],
        preview: `AI-generated content about ${data.topic} with keywords: ${data.keywords}`,
      }
      setContent([newContent, ...content])
      setShowGenerator(false)
    } finally {
      setLoading(false)
    }
  }

  const filteredContent = React.useMemo(() => {
    if (activeTab === 'all') return content
    return content.filter((c) => {
      if (activeTab === 'blog') return c.type === 'blog_post'
      if (activeTab === 'linkedin') return c.type === 'linkedin_post'
      if (activeTab === 'ads') return c.type === 'ad_copy'
      return true
    })
  }, [content, activeTab])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Content</h1>
          <p className="text-foreground-muted mt-1">
            Manage and generate marketing content with AI
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => setShowGenerator(true)}
          className="gap-2"
        >
          <Sparkles className="w-4 h-4" />
          Generate Content
        </Button>
      </div>

      {/* Filters */}
      <Tabs defaultValue="all" onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All ({content.length})</TabsTrigger>
          <TabsTrigger value="blog">
            Blog ({content.filter((c) => c.type === 'blog_post').length})
          </TabsTrigger>
          <TabsTrigger value="linkedin">
            LinkedIn ({content.filter((c) => c.type === 'linkedin_post').length})
          </TabsTrigger>
          <TabsTrigger value="ads">
            Ads ({content.filter((c) => c.type === 'ad_copy').length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Content Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Spinner size="lg" />
        </div>
      ) : filteredContent.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-foreground-muted">No content found</p>
          <Button
            variant="primary"
            onClick={() => setShowGenerator(true)}
            className="mt-4 gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Generate Your First Content
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredContent.map((item) => (
            <ContentCard
              key={item.id}
              {...item}
              onClick={(id) => console.log('View content:', id)}
              onEdit={(id) => console.log('Edit content:', id)}
              onDelete={(id) => console.log('Delete content:', id)}
            />
          ))}
        </div>
      )}

      {/* Generator Modal */}
      <ContentGenerator
        open={showGenerator}
        onClose={() => setShowGenerator(false)}
        onGenerate={handleGenerate}
        loading={loading}
      />
    </div>
  )
}
