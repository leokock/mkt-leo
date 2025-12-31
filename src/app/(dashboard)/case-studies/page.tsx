import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen, Plus, Search, Award, TrendingUp, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function CaseStudiesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Estudos de Caso</h1>
          <p className="text-zinc-500">Aprenda com casos de sucesso</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Estudo de Caso
        </Button>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input placeholder="Buscar estudos de caso..." className="pl-10" />
            </div>
            <Button variant="outline">Filtros</Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: 'Casos Salvos', icon: BookOpen, count: 0, color: 'pink' },
          { title: 'Implementados', icon: Award, count: 0, color: 'green' },
          { title: 'Favoritos', icon: Star, count: 0, color: 'yellow' },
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
          <CardTitle>Seus Estudos de Caso</CardTitle>
          <CardDescription>Biblioteca de casos de sucesso e aprendizados</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <BookOpen className="h-16 w-16 text-zinc-300" />
            <p className="mt-4 text-lg font-medium text-zinc-900">Nenhum estudo de caso salvo</p>
            <p className="mt-2 text-sm text-zinc-500 max-w-md">
              Comece adicionando estudos de caso inspiradores. Analise estratégias de sucesso,
              métricas e insights para aplicar no seu marketing.
            </p>
            <Button className="mt-6">
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Primeiro Estudo
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
