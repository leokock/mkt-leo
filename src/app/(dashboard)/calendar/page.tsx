import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, Plus, ChevronLeft, ChevronRight, Clock, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Calendário</h1>
          <p className="text-zinc-500">Planeje e organize seu cronograma de conteúdo</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Agendar Post
        </Button>
      </div>

      {/* Calendar Navigation */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">Dezembro 2024</h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">Hoje</Button>
              <Button variant="outline" size="icon">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            {[
              { title: 'Posts Agendados', icon: Clock, count: 0, color: 'blue' },
              { title: 'Publicados Hoje', icon: CheckCircle, count: 0, color: 'green' },
              { title: 'Esta Semana', icon: Calendar, count: 0, color: 'purple' },
            ].map((stat) => (
              <div key={stat.title} className="flex items-center gap-3 p-3 rounded-lg border">
                <div className={`rounded-full p-2 bg-${stat.color}-100`}>
                  <stat.icon className={`h-4 w-4 text-${stat.color}-600`} />
                </div>
                <div>
                  <p className="text-xs text-zinc-500">{stat.title}</p>
                  <p className="text-lg font-bold">{stat.count}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Calendar View */}
      <Card>
        <CardHeader>
          <CardTitle>Calendário Editorial</CardTitle>
          <CardDescription>Visualize e gerencie seu cronograma de publicações</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Calendar className="h-16 w-16 text-zinc-300" />
            <p className="mt-4 text-lg font-medium text-zinc-900">Calendário em desenvolvimento</p>
            <p className="mt-2 text-sm text-zinc-500 max-w-md">
              Em breve você poderá visualizar todos os seus posts agendados em um calendário interativo.
              Por enquanto, você pode agendar posts pela seção de Posts.
            </p>
            <Button className="mt-6" asChild>
              <a href="/posts">
                Ir para Posts
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
