import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Users, BookOpen, TrendingUp, Calendar, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

async function getStats(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: workspace } = await supabase
    .from('workspaces')
    .select('id')
    .single()

  if (!workspace) return null

  const workspaceId = (workspace as { id: string }).id

  const [postsResult, competitorsResult, caseStudiesResult] = await Promise.all([
    supabase.from('posts').select('id, status', { count: 'exact' }).eq('workspace_id', workspaceId),
    supabase.from('competitors').select('id', { count: 'exact' }).eq('workspace_id', workspaceId),
    supabase.from('case_studies').select('id', { count: 'exact' }).eq('workspace_id', workspaceId),
  ])

  const posts = postsResult.data as Array<{ id: string; status: string }> | null
  const scheduledPosts = posts?.filter(p => p.status === 'scheduled').length || 0
  const ideasCount = posts?.filter(p => p.status === 'idea').length || 0

  return {
    totalPosts: postsResult.count || 0,
    scheduledPosts,
    ideasCount,
    competitors: competitorsResult.count || 0,
    caseStudies: caseStudiesResult.count || 0,
  }
}

interface RecentPost {
  id: string
  title: string | null
  content: string
  status: string
  created_at: string
  platform: { name: string; color: string } | null
}

async function getRecentPosts(supabase: Awaited<ReturnType<typeof createClient>>): Promise<RecentPost[]> {
  const { data: workspace } = await supabase
    .from('workspaces')
    .select('id')
    .single()

  if (!workspace) return []

  const workspaceId = (workspace as { id: string }).id

  const { data } = await supabase
    .from('posts')
    .select(`
      id,
      title,
      content,
      status,
      created_at,
      platform:platforms(name, color)
    `)
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false })
    .limit(5)

  return (data as RecentPost[]) || []
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const stats = await getStats(supabase)
  const recentPosts = await getRecentPosts(supabase)

  const statCards = [
    {
      title: 'Total de Posts',
      value: stats?.totalPosts || 0,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Posts Agendados',
      value: stats?.scheduledPosts || 0,
      icon: Calendar,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Ideias',
      value: stats?.ideasCount || 0,
      icon: Sparkles,
      color: 'text-violet-600',
      bgColor: 'bg-violet-100',
    },
    {
      title: 'Concorrentes',
      value: stats?.competitors || 0,
      icon: Users,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'Estudos de Caso',
      value: stats?.caseStudies || 0,
      icon: BookOpen,
      color: 'text-pink-600',
      bgColor: 'bg-pink-100',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Dashboard</h1>
        <p className="text-zinc-500">Visao geral do seu marketing</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`rounded-full p-3 ${stat.bgColor}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-zinc-500">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Posts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Posts Recentes</CardTitle>
              <CardDescription>Seus ultimos posts criados</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/posts">Ver todos</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentPosts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <FileText className="h-12 w-12 text-zinc-300" />
                <p className="mt-2 text-sm text-zinc-500">Nenhum post ainda</p>
                <Button asChild className="mt-4" size="sm">
                  <Link href="/posts/new">Criar primeiro post</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/posts/${post.id}`}
                    className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-zinc-50"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-zinc-900 truncate">
                        {post.title || post.content.slice(0, 50) + '...'}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {post.platform && (
                          <span
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: post.platform.color + '20',
                              color: post.platform.color,
                            }}
                          >
                            {post.platform.name}
                          </span>
                        )}
                        <span className="text-xs text-zinc-400">
                          {new Date(post.created_at).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        post.status === 'published'
                          ? 'bg-green-100 text-green-700'
                          : post.status === 'scheduled'
                          ? 'bg-blue-100 text-blue-700'
                          : post.status === 'ready'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {post.status === 'idea' && 'Ideia'}
                      {post.status === 'draft' && 'Rascunho'}
                      {post.status === 'ready' && 'Pronto'}
                      {post.status === 'scheduled' && 'Agendado'}
                      {post.status === 'published' && 'Publicado'}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Acoes Rapidas</CardTitle>
            <CardDescription>O que voce quer fazer hoje?</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Button asChild className="justify-start gap-3 h-auto py-4" variant="outline">
              <Link href="/posts/new">
                <div className="rounded-full bg-violet-100 p-2">
                  <FileText className="h-4 w-4 text-violet-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium">Criar novo post</p>
                  <p className="text-sm text-zinc-500">Adicione uma ideia ou rascunho</p>
                </div>
              </Link>
            </Button>
            <Button asChild className="justify-start gap-3 h-auto py-4" variant="outline">
              <Link href="/competitors">
                <div className="rounded-full bg-orange-100 p-2">
                  <Users className="h-4 w-4 text-orange-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium">Analisar concorrente</p>
                  <p className="text-sm text-zinc-500">Adicione e analise perfis</p>
                </div>
              </Link>
            </Button>
            <Button asChild className="justify-start gap-3 h-auto py-4" variant="outline">
              <Link href="/case-studies">
                <div className="rounded-full bg-pink-100 p-2">
                  <BookOpen className="h-4 w-4 text-pink-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium">Estudar caso</p>
                  <p className="text-sm text-zinc-500">Importe e analise estudos</p>
                </div>
              </Link>
            </Button>
            <Button asChild className="justify-start gap-3 h-auto py-4" variant="outline">
              <Link href="/calendar">
                <div className="rounded-full bg-green-100 p-2">
                  <Calendar className="h-4 w-4 text-green-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium">Ver calendario</p>
                  <p className="text-sm text-zinc-500">Planeje sua semana</p>
                </div>
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
