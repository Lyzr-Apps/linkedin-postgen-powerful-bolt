'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Loader2, Copy, Check, RefreshCw, AlertCircle } from 'lucide-react'

// Agent ID
const LINKEDIN_AGENT_ID = '698c2120f0549712e1216389'

// Theme colors - Editorial Light
const THEME_VARS = {
  '--background': '0 0% 98%',
  '--foreground': '0 0% 8%',
  '--card': '0 0% 100%',
  '--card-foreground': '0 0% 8%',
  '--popover': '0 0% 100%',
  '--popover-foreground': '0 0% 8%',
  '--primary': '0 0% 8%',
  '--primary-foreground': '0 0% 98%',
  '--secondary': '0 0% 94%',
  '--secondary-foreground': '0 0% 8%',
  '--muted': '0 0% 92%',
  '--muted-foreground': '0 0% 40%',
  '--accent': '0 80% 45%',
  '--accent-foreground': '0 0% 98%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 98%',
  '--border': '0 0% 85%',
  '--input': '0 0% 80%',
  '--ring': '0 0% 8%',
  '--radius': '0rem',
} as React.CSSProperties

// Types
interface PostVariation {
  version: string
  content: string
  characterCount: number
  hashtags: string[]
}

interface GeneratedPosts {
  posts: PostVariation[]
}

// Sample data for demonstration
const SAMPLE_POSTS: PostVariation[] = [
  {
    version: 'Version 1 - Professional',
    content: `In the rapidly evolving landscape of artificial intelligence, one truth remains constant: the human element is irreplaceable.

While AI continues to augment our capabilities, the most successful implementations are those that enhance rather than replace human judgment and creativity.

Three key principles I've observed in successful AI adoption:

→ Start with clear problem definition
→ Maintain human oversight at critical decision points
→ Iterate based on real-world feedback

The future isn't about choosing between humans and AI—it's about optimizing their collaboration.

What's your experience with AI implementation in your field?`,
    characterCount: 612,
    hashtags: ['#ArtificialIntelligence', '#FutureOfWork', '#Innovation', '#Leadership']
  },
  {
    version: 'Version 2 - Conversational',
    content: `Here's what nobody tells you about AI:

It's not about the technology. It's about the people.

I've spent the last year working with teams implementing AI solutions, and the pattern is clear:

The best results come from teams that understand AI is a tool, not a replacement. Teams that ask "how can this help us do our jobs better?" rather than "what jobs can this replace?"

Three things that actually work:
→ Clear goals from day one
→ Humans in the loop
→ Constant learning and adjustment

AI is powerful. But combined with human insight? That's where the magic happens.

How are you using AI in your work?`,
    characterCount: 568,
    hashtags: ['#AI', '#WorkplaceTechnology', '#TeamWork']
  },
  {
    version: 'Version 3 - Thought Leadership',
    content: `The AI revolution isn't coming. It's here.

But here's the paradigm shift most organizations are missing:

AI's greatest value isn't in automation—it's in augmentation.

After leading multiple AI transformation initiatives, I've identified a crucial pattern:

Organizations that treat AI as a collaborative tool rather than a replacement mechanism see 3x better adoption rates and measurably stronger outcomes.

The framework that works:
→ Define human-AI interaction points explicitly
→ Establish clear governance and oversight protocols
→ Create feedback loops for continuous improvement
→ Invest in team education and change management

The competitive advantage of the next decade won't belong to companies with the best AI.

It will belong to companies that best integrate AI with human expertise.

The question isn't whether to adopt AI. It's how to adopt it strategically.`,
    characterCount: 847,
    hashtags: ['#ThoughtLeadership', '#AIStrategy', '#DigitalTransformation', '#Innovation']
  }
]

// Copy button component
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className="gap-2"
    >
      {copied ? (
        <>
          <Check className="h-4 w-4" />
          Copied!
        </>
      ) : (
        <>
          <Copy className="h-4 w-4" />
          Copy
        </>
      )}
    </Button>
  )
}

// Post card component
function PostCard({ post }: { post: PostVariation }) {
  const characterColor = post.characterCount < 200
    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
    : post.characterCount < 500
    ? 'bg-blue-100 text-blue-800 border-blue-300'
    : 'bg-amber-100 text-amber-800 border-amber-300'

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-sm font-medium font-sans tracking-tight">
              {post.version}
            </CardTitle>
            <div className="flex gap-2 mt-2">
              <Badge
                variant="outline"
                className={`text-xs font-mono ${characterColor}`}
              >
                {post.characterCount} characters
              </Badge>
            </div>
          </div>
          <CopyButton text={post.content} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="font-sans text-sm leading-relaxed whitespace-pre-wrap">
            {post.content}
          </div>
          {Array.isArray(post.hashtags) && post.hashtags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
              {post.hashtags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-xs font-mono text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default function Home() {
  const [useSampleData, setUseSampleData] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [topic, setTopic] = useState('')
  const [keyPoints, setKeyPoints] = useState('')
  const [tone, setTone] = useState<string>('professional')
  const [length, setLength] = useState<string>('medium')

  // Response state
  const [posts, setPosts] = useState<PostVariation[]>([])

  // Toggle sample data
  const handleSampleToggle = (checked: boolean) => {
    setUseSampleData(checked)
    if (checked) {
      setTopic('The Future of AI in the Workplace')
      setKeyPoints('• AI augments human capabilities\n• Importance of human oversight\n• Collaboration between humans and AI\n• Real-world implementation examples')
      setTone('professional')
      setLength('medium')
      setPosts(SAMPLE_POSTS)
    } else {
      setTopic('')
      setKeyPoints('')
      setTone('professional')
      setLength('medium')
      setPosts([])
    }
  }

  // Generate posts
  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Please enter a topic for your post')
      return
    }

    setLoading(true)
    setError(null)
    setPosts([])

    try {
      // Build prompt
      const prompt = `Generate LinkedIn post variations with the following requirements:

Topic: ${topic}

${keyPoints ? `Key Points to Include:\n${keyPoints}\n` : ''}
Tone: ${tone}
Length: ${length === 'short' ? 'Short (under 200 characters)' : length === 'medium' ? 'Medium (200-500 characters)' : 'Long (500+ characters)'}

Please generate 2-3 variations of this LinkedIn post. Each variation should be engaging, professional, and optimized for LinkedIn's algorithm. Include appropriate hashtags for each variation.

Return the response in this exact JSON format:
{
  "posts": [
    {
      "version": "Version 1 - [Style Description]",
      "content": "[Full post content]",
      "characterCount": [number],
      "hashtags": ["#hashtag1", "#hashtag2"]
    }
  ]
}`

      const result = await callAIAgent(prompt, LINKEDIN_AGENT_ID)

      if (result.success) {
        // Parse the response
        const agentData = result?.response?.result

        // Try to extract posts from various possible response structures
        let extractedPosts: PostVariation[] = []

        if (agentData?.posts && Array.isArray(agentData.posts)) {
          extractedPosts = agentData.posts
        } else if (agentData?.data?.posts && Array.isArray(agentData.data.posts)) {
          extractedPosts = agentData.data.posts
        } else if (typeof agentData === 'string') {
          // Try to parse JSON from string
          try {
            const parsed = JSON.parse(agentData)
            if (parsed.posts && Array.isArray(parsed.posts)) {
              extractedPosts = parsed.posts
            }
          } catch (e) {
            // If parsing fails, create a single post from the text
            extractedPosts = [{
              version: 'Generated Post',
              content: agentData,
              characterCount: agentData.length,
              hashtags: []
            }]
          }
        } else if (result?.response?.message) {
          // Fallback to message field
          const messageText = result.response.message
          extractedPosts = [{
            version: 'Generated Post',
            content: messageText,
            characterCount: messageText.length,
            hashtags: []
          }]
        }

        if (extractedPosts.length > 0) {
          setPosts(extractedPosts)
        } else {
          setError('No posts were generated. Please try again.')
        }
      } else {
        setError(result.error || 'Failed to generate posts')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-serif font-bold tracking-tight">
                LinkedIn Post Generator
              </h1>
              <p className="text-sm text-muted-foreground mt-1 font-sans">
                Create engaging, platform-optimized LinkedIn content
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-sm font-sans cursor-pointer">
                Sample Data
              </Label>
              <Switch
                id="sample-toggle"
                checked={useSampleData}
                onCheckedChange={handleSampleToggle}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Panel - Input Section (40%) */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="font-serif text-lg tracking-tight">
                  Post Details
                </CardTitle>
                <CardDescription className="font-sans">
                  Tell us what you want to share
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Topic Input */}
                <div className="space-y-2">
                  <Label htmlFor="topic" className="text-sm font-medium font-sans">
                    What's your post about? *
                  </Label>
                  <Input
                    id="topic"
                    placeholder="e.g., The future of remote work"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="font-sans"
                    disabled={loading}
                  />
                </div>

                {/* Key Points */}
                <div className="space-y-2">
                  <Label htmlFor="keyPoints" className="text-sm font-medium font-sans">
                    Key Points (Optional)
                  </Label>
                  <Textarea
                    id="keyPoints"
                    placeholder="• Main point 1&#10;• Main point 2&#10;• Main point 3"
                    value={keyPoints}
                    onChange={(e) => setKeyPoints(e.target.value)}
                    className="min-h-[120px] font-sans"
                    disabled={loading}
                  />
                  <p className="text-xs text-muted-foreground font-sans">
                    Bullet points or key messages to include
                  </p>
                </div>

                {/* Tone Selector */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium font-sans">Tone</Label>
                  <div className="space-y-2">
                    {[
                      { value: 'professional', label: 'Professional', desc: 'Formal and authoritative' },
                      { value: 'conversational', label: 'Conversational', desc: 'Friendly and approachable' },
                      { value: 'inspirational', label: 'Inspirational', desc: 'Motivating and uplifting' },
                      { value: 'thought_leadership', label: 'Thought Leadership', desc: 'Strategic and insightful' }
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={`flex items-start gap-3 p-3 border cursor-pointer transition-colors ${
                          tone === option.value
                            ? 'border-primary bg-secondary'
                            : 'border-border bg-card hover:bg-secondary/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="tone"
                          value={option.value}
                          checked={tone === option.value}
                          onChange={(e) => setTone(e.target.value)}
                          className="mt-1"
                          disabled={loading}
                        />
                        <div className="flex-1">
                          <div className="text-sm font-medium font-sans">{option.label}</div>
                          <div className="text-xs text-muted-foreground font-sans">{option.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Length Selector */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium font-sans">Length</Label>
                  <div className="space-y-2">
                    {[
                      { value: 'short', label: 'Short', desc: 'Under 200 characters' },
                      { value: 'medium', label: 'Medium', desc: '200-500 characters' },
                      { value: 'long', label: 'Long', desc: '500+ characters' }
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={`flex items-start gap-3 p-3 border cursor-pointer transition-colors ${
                          length === option.value
                            ? 'border-primary bg-secondary'
                            : 'border-border bg-card hover:bg-secondary/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="length"
                          value={option.value}
                          checked={length === option.value}
                          onChange={(e) => setLength(e.target.value)}
                          className="mt-1"
                          disabled={loading}
                        />
                        <div className="flex-1">
                          <div className="text-sm font-medium font-sans">{option.label}</div>
                          <div className="text-xs text-muted-foreground font-sans">{option.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <Button
                  onClick={handleGenerate}
                  disabled={loading || !topic.trim()}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    'Generate Posts'
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Agent Status */}
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-sans font-medium tracking-tight">
                  Agent Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className={`h-2 w-2 rounded-full ${loading ? 'bg-accent animate-pulse' : 'bg-emerald-500'}`} />
                  <div className="flex-1">
                    <div className="text-xs font-medium font-sans">LinkedIn Post Generator Agent</div>
                    <div className="text-xs text-muted-foreground font-sans">
                      {loading ? 'Generating content...' : 'Ready'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Output Section (60%) */}
          <div className="lg:col-span-3">
            <Card className="border-border min-h-[600px]">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="font-serif text-lg tracking-tight">
                      Generated Posts
                    </CardTitle>
                    <CardDescription className="font-sans">
                      {posts.length > 0
                        ? `${posts.length} variation${posts.length === 1 ? '' : 's'} ready to use`
                        : 'Your posts will appear here'
                      }
                    </CardDescription>
                  </div>
                  {posts.length > 0 && !loading && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleGenerate}
                      className="gap-2"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Regenerate
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {error && (
                  <div className="flex items-start gap-3 p-4 border border-destructive/50 bg-destructive/5 mb-6">
                    <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium font-sans text-destructive">Error</p>
                      <p className="text-sm font-sans text-destructive/90 mt-1">{error}</p>
                    </div>
                  </div>
                )}

                {loading ? (
                  <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground font-sans">
                      Generating your LinkedIn posts...
                    </p>
                  </div>
                ) : posts.length > 0 ? (
                  <div className="space-y-4">
                    {posts.map((post, idx) => (
                      <PostCard key={idx} post={post} />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 border-2 border-border flex items-center justify-center mb-4">
                      <svg
                        className="w-8 h-8 text-muted-foreground"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-base font-serif font-medium mb-2">
                      Ready to create
                    </h3>
                    <p className="text-sm text-muted-foreground font-sans max-w-sm">
                      Enter your topic and preferences, then click "Generate Posts" to create engaging LinkedIn content
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
