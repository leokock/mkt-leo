'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Loader2, Sparkles, X, Plus, Trash2, Star } from 'lucide-react'
import Link from 'next/link'
import type { Platform, Post, PostAnalysis } from '@/types'

export default function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [post, setPost] = useState<Post | null>(null)

  // Form state
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [platformId, setPlatformId] = useState<string>('')
  const [format, setFormat] = useState<string>('text')
  const [hashtags, setHashtags] = useState<string[]>([])
  const [hashtagInput, setHashtagInput] = useState('')
  const [status, setStatus] = useState<string>('idea')
  const [isFavorite, setIsFavorite] = useState(false)

  // AI Analysis
  const [aiAnalysis, setAiAnalysis] = useState<PostAnalysis | null>(null)

  useEffect(() => {
    async function loadData() {
      setLoading(true)

      // Load platforms
      const { data: platformsData } = await supabase
        .from('platforms')
        .select('*')
        .order('name')

      if (platformsData) {
        setPlatforms(platformsData)
      }

      // Load post
      const { data: postData, error } = await supabase
        .from('posts')
        .select('*')
        .eq('id', id)
        .single()

      if (error || !postData) {
        router.push('/posts')
        return
      }

      const post = postData as Post
      setPost(post)
      setTitle(post.title || '')
      setContent(post.content)
      setPlatformId(post.platform_id || '')
      setFormat(post.format)
      setHashtags(post.hashtags || [])
      setStatus(post.status)
      setIsFavorite(post.is_favorite)
      setAiAnalysis(post.ai_analysis as unknown as PostAnalysis)

      setLoading(false)
    }

    loadData()
  }, [id, router, supabase])

  const handleAddHashtag = () => {
    const tag = hashtagInput.trim().replace(/^#/, '')
    if (tag && !hashtags.includes(tag)) {
      setHashtags([...hashtags, tag])
      setHashtagInput('')
    }
  }

  const handleRemoveHashtag = (tag: string) => {
    setHashtags(hashtags.filter((h) => h !== tag))
  }

  const handleAnalyze = async () => {
    if (!content.trim()) return

    setAnalyzing(true)
    try {
      const response = await fetch('/api/ai/analyze-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          platform: platforms.find((p) => p.id === platformId)?.name || 'Instagram',
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setAiAnalysis(data)

        // Add suggested hashtags
        if (data.hashtag_suggestions) {
          const newHashtags = data.hashtag_suggestions.filter(
            (h: string) => !hashtags.includes(h)
          )
          if (newHashtags.length > 0) {
            setHashtags([...hashtags, ...newHashtags.slice(0, 5)])
          }
        }
      }
    } catch (error) {
      console.error('Error analyzing post:', error)
    } finally {
      setAnalyzing(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return

    setSaving(true)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any)
        .from('posts')
        .update({
          title: title || null,
          content,
          platform_id: platformId || null,
          format,
          hashtags,
          status,
          is_favorite: isFavorite,
          ai_analysis: aiAnalysis || {},
        })
        .eq('id', id)

      if (error) throw error

      router.push('/posts')
    } catch (error) {
      console.error('Error updating post:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Tem certeza que deseja excluir este post?')) return

    setDeleting(true)
    try {
      const { error } = await supabase.from('posts').delete().eq('id', id)
      if (error) throw error
      router.push('/posts')
    } catch (error) {
      console.error('Error deleting post:', error)
    } finally {
      setDeleting(false)
    }
  }

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite)
  }

  const selectedPlatform = platforms.find((p) => p.id === platformId)
  const charCount = content.length
  const maxChars = selectedPlatform?.max_characters || 2200

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon">
            <Link href="/posts">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">Editar Post</h1>
            <p className="text-zinc-500">
              Criado em {post && new Date(post.created_at).toLocaleDateString('pt-BR')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleFavorite}>
            <Star
              className={`h-5 w-5 ${
                isFavorite ? 'fill-yellow-400 text-yellow-400' : 'text-zinc-400'
              }`}
            />
          </Button>
          <Button variant="destructive" size="icon" onClick={handleDelete} disabled={deleting}>
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Conteudo</CardTitle>
                <CardDescription>Edite o conteudo do seu post</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Titulo (opcional)</Label>
                  <Input
                    id="title"
                    placeholder="Titulo para identificar o post..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="content">Conteudo</Label>
                    <span
                      className={`text-sm ${charCount > maxChars ? 'text-red-500' : 'text-zinc-400'}`}
                    >
                      {charCount}/{maxChars}
                    </span>
                  </div>
                  <Textarea
                    id="content"
                    placeholder="Escreva seu post aqui..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={8}
                    className="resize-none"
                  />
                </div>

                {/* Hashtags */}
                <div className="space-y-2">
                  <Label>Hashtags</Label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {hashtags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="gap-1">
                        #{tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveHashtag(tag)}
                          className="ml-1 hover:text-red-500"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Adicionar hashtag..."
                      value={hashtagInput}
                      onChange={(e) => setHashtagInput(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddHashtag()
                        }
                      }}
                    />
                    <Button type="button" variant="outline" onClick={handleAddHashtag}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* AI Analysis */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-violet-500" />
                    Analise com IA
                  </CardTitle>
                  <CardDescription>Obtenha sugestoes e score do seu post</CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAnalyze}
                  disabled={analyzing || !content.trim()}
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analisando...
                    </>
                  ) : (
                    'Reanalisar'
                  )}
                </Button>
              </CardHeader>
              {aiAnalysis && aiAnalysis.score && (
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-zinc-500">Score:</span>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-32 rounded-full bg-zinc-200">
                        <div
                          className={`h-2 rounded-full ${
                            aiAnalysis.score >= 8
                              ? 'bg-green-500'
                              : aiAnalysis.score >= 6
                              ? 'bg-yellow-500'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${aiAnalysis.score * 10}%` }}
                        />
                      </div>
                      <span className="font-semibold">{aiAnalysis.score}/10</span>
                    </div>
                  </div>

                  {aiAnalysis.predicted_engagement && (
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-zinc-500">Engajamento previsto:</span>
                      <Badge
                        variant="secondary"
                        className={
                          aiAnalysis.predicted_engagement === 'high'
                            ? 'bg-green-100 text-green-700'
                            : aiAnalysis.predicted_engagement === 'medium'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }
                      >
                        {aiAnalysis.predicted_engagement === 'high' && 'Alto'}
                        {aiAnalysis.predicted_engagement === 'medium' && 'Medio'}
                        {aiAnalysis.predicted_engagement === 'low' && 'Baixo'}
                      </Badge>
                    </div>
                  )}

                  {aiAnalysis.improvement_tips && aiAnalysis.improvement_tips.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-zinc-700 mb-2">Sugestoes de melhoria:</p>
                      <ul className="list-disc list-inside space-y-1 text-sm text-zinc-600">
                        {aiAnalysis.improvement_tips.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {aiAnalysis.best_times && aiAnalysis.best_times.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-zinc-700 mb-2">Melhores horarios:</p>
                      <div className="flex flex-wrap gap-2">
                        {aiAnalysis.best_times.map((time, i) => (
                          <Badge key={i} variant="outline">
                            {time}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Configuracoes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Plataforma</Label>
                  <Select value={platformId} onValueChange={setPlatformId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      {platforms.map((platform) => (
                        <SelectItem key={platform.id} value={platform.id}>
                          <div className="flex items-center gap-2">
                            <div
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: platform.color || '#666' }}
                            />
                            {platform.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Formato</Label>
                  <Select value={format} onValueChange={setFormat}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Texto</SelectItem>
                      <SelectItem value="image">Imagem</SelectItem>
                      <SelectItem value="carousel">Carrossel</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                      <SelectItem value="reels">Reels</SelectItem>
                      <SelectItem value="story">Story</SelectItem>
                      <SelectItem value="thread">Thread</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="idea">Ideia</SelectItem>
                      <SelectItem value="draft">Rascunho</SelectItem>
                      <SelectItem value="ready">Pronto</SelectItem>
                      <SelectItem value="scheduled">Agendado</SelectItem>
                      <SelectItem value="published">Publicado</SelectItem>
                      <SelectItem value="archived">Arquivado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col gap-2">
              <Button
                type="submit"
                className="w-full bg-violet-600 hover:bg-violet-700"
                disabled={saving || !content.trim()}
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  'Salvar Alteracoes'
                )}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/posts">Cancelar</Link>
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
