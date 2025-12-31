import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Settings, User, Bell, Lock, Palette, Zap, Globe, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

export default function SettingsPage() {
  const settingsSections = [
    {
      title: 'Perfil',
      description: 'Gerencie suas informações pessoais',
      icon: User,
      color: 'blue',
    },
    {
      title: 'Notificações',
      description: 'Configure como você recebe notificações',
      icon: Bell,
      color: 'green',
    },
    {
      title: 'Segurança',
      description: 'Senha e autenticação de dois fatores',
      icon: Lock,
      color: 'red',
    },
    {
      title: 'Aparência',
      description: 'Tema, idioma e preferências visuais',
      icon: Palette,
      color: 'purple',
    },
    {
      title: 'Integrações',
      description: 'Conecte com outras plataformas',
      icon: Zap,
      color: 'yellow',
    },
    {
      title: 'Workspace',
      description: 'Configurações do seu espaço de trabalho',
      icon: Globe,
      color: 'orange',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Configurações</h1>
        <p className="text-zinc-500">Gerencie suas preferências e configurações</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configurações Gerais</CardTitle>
          <CardDescription>Personalize sua experiência na plataforma</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {settingsSections.map((section, index) => (
            <div key={section.title}>
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-4">
                  <div className={`rounded-lg p-2 bg-${section.color}-100`}>
                    <section.icon className={`h-5 w-5 text-${section.color}-600`} />
                  </div>
                  <div>
                    <p className="font-medium text-zinc-900">{section.title}</p>
                    <p className="text-sm text-zinc-500">{section.description}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Configurar
                </Button>
              </div>
              {index < settingsSections.length - 1 && <Separator />}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Account Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Conta e Privacidade
          </CardTitle>
          <CardDescription>Gerencie sua conta e dados pessoais</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-zinc-900">Exportar Dados</p>
              <p className="text-sm text-zinc-500">Baixe uma cópia dos seus dados</p>
            </div>
            <Button variant="outline" size="sm">
              Exportar
            </Button>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-zinc-900">Excluir Conta</p>
              <p className="text-sm text-zinc-500">Remover permanentemente sua conta</p>
            </div>
            <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
              Excluir
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
