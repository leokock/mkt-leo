import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, FileText, Star, MoreVertical } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const statusLabels: Record<string, { label: string; color: string }> = {
  idea: { label: 'Ideia', color: 'bg-zinc-100 text-zinc-700' },
  draft: { label: 'Rascunho', color: 'bg-yellow-100 text-yellow-700' },
  ready: { label: 'Pronto', color: 'bg-blue-100 text-blue-700' },
  scheduled: { label: 'Agendado', color: 'bg-purple-100 text-purple-700' },
  published: { label: 'Publicado', color: 'bg-green-100 text-green-700' },
  archived: { label: 'Arquivado', color: 'bg-zinc-100 text-zinc-500' },
}

interface PostItem {
  id: string
  title: string | null
  content: string
  status: string
  format: string
  hashtags: string[]
  is_favorite: boolean
  scheduled_at: string | null
  created_at: string
  ai_analysis: { score?: number } | null
  platform: { id: string; name: string; color: string; icon: string } | null
}

async function getPosts(supabase: Awaited<ReturnType<typeof createClient>>, status?: string): Promise<PostItem[]> {
  const { data: workspace } = await supabase
    .from('workspaces')
    .select('id')
    .single()

  if (!workspace) return []

  const workspaceId = (workspace as { id: string }).id

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query = (supabase as any)
    .from('posts')
    .select(`
      id,
      title,
      content,
      status,
      format,
      hashtags,
      is_favorite,
      scheduled_at,
      created_at,
      ai_analysis,
      platform:platforms(id, name, color, icon)
    `)
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false })

  if (status && status !== 'all') {
    query = query.eq('status', status)
  }

  const { data } = await query

  return (data as PostItem[]) || []
}

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const currentStatus = params.status || 'all'
  const posts = await getPosts(supabase, currentStatus)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Posts</h1>
          <p className="text-zinc-500">Gerencie suas ideias e posts</p>
        </div>
        <Button asChild className="gap-2 bg-violet-600 hover:bg-violet-700">
          <Link href="/posts/new">
            <Plus className="h-4 w-4" />
            Novo Post
          </Link>
        </Button>
      </div>

      <Tabs defaultValue={currentStatus} className="w-full">
        <TabsList>
          <TabsTrigger value="all" asChild>
            <Link href="/posts">Todos</Link>
          </TabsTrigger>
          <TabsTrigger value="idea" asChild>
            <Link href="/posts?status=idea">Ideias</Link>
          </TabsTrigger>
          <TabsTrigger value="draft" asChild>
            <Link href="/posts?status=draft">Rascunhos</Link>
          </TabsTrigger>
          <TabsTrigger value="ready" asChild>
            <Link href="/posts?status=ready">Prontos</Link>
          </TabsTrigger>
          <TabsTrigger value="scheduled" asChild>
            <Link href="/posts?status=scheduled">Agendados</Link>
          </TabsTrigger>
          <TabsTrigger value="published" asChild>
            <Link href="/posts?status=published">Publicados</Link>
          </TabsTrigger>
        </TabsList>

        <TabsContent value={currentStatus} className="mt-6">
          {posts.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <FileText className="h-12 w-12 text-zinc-300" />
                <p className="mt-4 text-lg font-medium text-zinc-900">Nenhum post encontrado</p>
                <p className="mt-1 text-sm text-zinc-500">
                  Comece criando seu primeiro post ou ideia
                </p>
                <Button asChild className="mt-6 gap-2">
                  <Link href="/posts/new">
                    <Plus className="h-4 w-4" />
                    Criar Post
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => {
                const status = statusLabels[post.status] || statusLabels.idea
                const aiScore = post.ai_analysis?.score

                return (
                  <Card key={post.id} className="group relative overflow-hidden transition-shadow hover:shadow-md">
                    <Link href={`/posts/${post.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              {post.platform && (
                                <span
                                  className="text-xs font-medium px-2 py-0.5 rounded-full"
                                  style={{
                                    backgroundColor: post.platform.color + '20',
                                    color: post.platform.color,
                                  }}
                                >
                                  {post.platform.name}
                                </span>
                              )}
                              <Badge variant="secondary" className={status.color}>
                                {status.label}
                              </Badge>
                            </div>
                            <h3 className="font-semibold text-zinc-900 truncate">
                              {post.title || 'Sem titulo'}
                            </h3>
                            <p className="mt-1 text-sm text-zinc-500 line-clamp-2">
                              {post.content}
                            </p>
                          </div>
                          {post.is_favorite && (
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {post.hashtags && post.hashtags.length > 0 && (
                              <span className="text-xs text-zinc-400">
                                {post.hashtags.length} hashtags
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {aiScore && (
                              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                aiScore >= 8
                                  ? 'bg-green-100 text-green-700'
                                  : aiScore >= 6
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : 'bg-red-100 text-red-700'
                              }`}>
                                Score: {aiScore}/10
                              </span>
                            )}
                            <span className="text-xs text-zinc-400">
                              {new Date(post.created_at).toLocaleDateString('pt-BR')}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Link>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/posts/${post.id}`}>Editar</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>Duplicar</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">Excluir</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
