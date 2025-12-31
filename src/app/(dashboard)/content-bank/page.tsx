import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Database, FileText, Image, Video, FileCode, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function ContentBankPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Banco de Conteúdo</h1>
          <p className="text-zinc-500">Armazene e gerencie seus recursos de marketing</p>
        </div>
        <Button>
          <Database className="h-4 w-4 mr-2" />
          Adicionar Conteúdo
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input placeholder="Buscar no banco de conteúdo..." className="pl-10" />
            </div>
            <Button variant="outline">Filtros</Button>
          </div>
        </CardContent>
      </Card>

      {/* Content Types */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { title: 'Textos', icon: FileText, count: 0, color: 'blue' },
          { title: 'Imagens', icon: Image, count: 0, color: 'green' },
          { title: 'Vídeos', icon: Video, count: 0, color: 'purple' },
          { title: 'Templates', icon: FileCode, count: 0, color: 'orange' },
        ].map((type) => (
          <Card key={type.title}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`rounded-full p-3 bg-${type.color}-100`}>
                  <type.icon className={`h-5 w-5 text-${type.color}-600`} />
                </div>
                <div>
                  <p className="text-sm text-zinc-500">{type.title}</p>
                  <p className="text-2xl font-bold">{type.count}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      <Card>
        <CardHeader>
          <CardTitle>Seus Conteúdos</CardTitle>
          <CardDescription>Gerencie todos os seus recursos em um só lugar</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Database className="h-16 w-16 text-zinc-300" />
            <p className="mt-4 text-lg font-medium text-zinc-900">Nenhum conteúdo ainda</p>
            <p className="mt-2 text-sm text-zinc-500 max-w-md">
              Comece adicionando seus recursos de marketing ao banco de conteúdo.
              Organize textos, imagens, vídeos e templates em um só lugar.
            </p>
            <Button className="mt-6">
              <Database className="h-4 w-4 mr-2" />
              Adicionar Primeiro Conteúdo
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
