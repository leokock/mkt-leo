import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Plus, Search, TrendingUp, Target, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function CompetitorsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Concorrentes</h1>
          <p className="text-zinc-500">Monitore e analise seus concorrentes</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Concorrente
        </Button>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input placeholder="Buscar concorrentes..." className="pl-10" />
            </div>
            <Button variant="outline">Filtros</Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: 'Total Monitorados', icon: Users, count: 0, color: 'orange' },
          { title: 'Análises Feitas', icon: TrendingUp, count: 0, color: 'green' },
          { title: 'Insights Gerados', icon: Target, count: 0, color: 'blue' },
        ].map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`rounded-full p-3 bg-${stat.color}-100`}>
                  <stat.icon className={`h-5 w-5 text-${stat.color}-600`} />
                </div>
                <div>
                  <p className="text-sm text-zinc-500">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.count}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      <Card>
        <CardHeader>
          <CardTitle>Seus Concorrentes</CardTitle>
          <CardDescription>Acompanhe estratégias e ações da concorrência</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Users className="h-16 w-16 text-zinc-300" />
            <p className="mt-4 text-lg font-medium text-zinc-900">Nenhum concorrente adicionado</p>
            <p className="mt-2 text-sm text-zinc-500 max-w-md">
              Comece adicionando perfis de concorrentes para monitorar suas estratégias,
              conteúdos e ações no mercado.
            </p>
            <Button className="mt-6">
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Primeiro Concorrente
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
