import { NextRequest, NextResponse } from 'next/server'
import { gemini } from '@/lib/gemini/client'
import { createClient } from '@/lib/supabase/server'
import type { PostAnalysis } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { content, platform, niche, tone, targetAudience } = body

    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    const prompt = `
Voce e um especialista em marketing de conteudo para redes sociais.

CONTEXTO:
- Plataforma: ${platform || 'Instagram'}
- Nicho: ${niche || 'Nao especificado'}
- Tom desejado: ${tone || 'Profissional'}
- Publico-alvo: ${targetAudience || 'Nao especificado'}

POST PARA ANALISE:
${content}

Analise o post e retorne um JSON com a seguinte estrutura:
{
  "score": <numero de 0 a 10>,
  "hook_analysis": {
    "is_strong": <boolean>,
    "suggestions": [<lista de sugestoes para melhorar o gancho>]
  },
  "cta_analysis": {
    "has_cta": <boolean>,
    "effectiveness": <numero de 0 a 10>,
    "suggestions": [<lista de CTAs alternativos>]
  },
  "hashtag_suggestions": [<lista de 5-10 hashtags relevantes sem o #>],
  "best_times": [<lista de melhores horarios para postar, ex: "8h-9h", "12h-13h">],
  "predicted_engagement": <"low" | "medium" | "high">,
  "improvement_tips": [<lista de 3-5 dicas de melhoria>],
  "sentiment": <"positive" | "neutral" | "negative">,
  "readability": <numero de 0 a 10>
}

Responda APENAS com o JSON, sem texto adicional.
`

    const result = await gemini.analyze<PostAnalysis>('analyze_post', prompt)

    // Log AI usage
    const { data: workspace } = await supabase
      .from('workspaces')
      .select('id')
      .single()

    if (workspace) {
      const workspaceId = (workspace as { id: string }).id
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).from('ai_usage_logs').insert({
        workspace_id: workspaceId,
        user_id: user.id,
        model: result.model,
        prompt_category: 'post_analysis',
        input_tokens: result.usage.inputTokens,
        output_tokens: result.usage.outputTokens,
        cost_usd: result.costUsd,
        success: true,
      })
    }

    return NextResponse.json(result.content)
  } catch (error) {
    console.error('Error analyzing post:', error)
    return NextResponse.json(
      { error: 'Failed to analyze post' },
      { status: 500 }
    )
  }
}
