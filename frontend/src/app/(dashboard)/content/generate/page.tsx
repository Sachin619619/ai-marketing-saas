'use client'

import * as React from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { ContentEditor } from '@/components/content/ContentEditor'
import { ChevronRight, Sparkles } from 'lucide-react'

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

export default function GenerateContentPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [type, setType] = React.useState<string>('blog_post')
  const [topic, setTopic] = React.useState('')
  const [keywords, setKeywords] = React.useState('')
  const [tone, setTone] = React.useState('professional')
  const [generating, setGenerating] = React.useState(false)
  const [generatedContent, setGeneratedContent] = React.useState<{
    title: string
    body: string
  } | null>(null)

  const handleGenerate = async () => {
    if (!topic.trim()) return
    setGenerating(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 2500))
      setGeneratedContent({
        title: `AI-Generated: ${topic}`,
        body: `This is a comprehensive piece about ${topic}.\n\nKey points covered:\n- Introduction to the topic\n- Main strategies and approaches\n- Best practices and implementation tips\n- Common pitfalls to avoid\n- Conclusion and next steps\n\nTarget keywords: ${keywords || 'Not specified'}\nTone: ${tone}`,
      })
    } finally {
      setGenerating(false)
    }
  }

  const handleSave = (data: { title: string; body: string }) => {
    console.log('Saving content:', data)
    router.push('/content')
  }

  if (generatedContent) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-foreground-muted mb-2">
              <Link href="/content" className="hover:text-foreground transition-colors">
                Content
              </Link>
              <ChevronRight className="w-4 h-4" />
              <span>Generate</span>
            </div>
            <h1 className="text-2xl font-bold text-foreground">Edit Generated Content</h1>
          </div>
        </div>
        <ContentEditor
          title={generatedContent.title}
          body={generatedContent.body}
          type={type as any}
          status="draft"
          onSave={handleSave}
          onRegenerate={handleGenerate}
          loading={generating}
          onPublish={() => console.log('Publishing...')}
          onTitleChange={(title) => setGeneratedContent({ ...generatedContent, title })}
          onBodyChange={(body) => setGeneratedContent({ ...generatedContent, body })}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-foreground-muted mb-2">
            <Link href="/content" className="hover:text-foreground transition-colors">
              Content
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span>Generate</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Generate Content with AI</h1>
          <p className="text-foreground-muted mt-1">
            Create compelling marketing content tailored to your strategy
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Content Configuration</CardTitle>
              <CardDescription>Define your content requirements</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Content Type</label>
                <Select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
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
                placeholder="e.g., B2B SaaS, marketing automation, CAC (comma-separated)"
              />
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Tone</label>
                <Select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  options={tones}
                />
              </div>
              <Button
                variant="primary"
                onClick={handleGenerate}
                loading={generating}
                disabled={!topic.trim()}
                className="w-full gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Generate Content
              </Button>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Tips for Better Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-foreground-muted">
              <p>• Be specific with your topic — narrow topics produce better content</p>
              <p>• Include target keywords naturally for SEO optimization</p>
              <p>• Choose the right tone for your audience</p>
              <p>• You can regenerate or edit the content after generation</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
