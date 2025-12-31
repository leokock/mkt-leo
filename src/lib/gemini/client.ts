import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai'

// Modelos disponíveis e seus custos
export const GEMINI_MODELS = {
  lite: 'gemini-2.0-flash-lite',      // Mais barato, tarefas simples
  standard: 'gemini-2.0-flash',        // Melhor custo-benefício
  advanced: 'gemini-1.5-pro',          // Análises complexas
} as const

// Custo por 1M tokens (USD)
export const TOKEN_COSTS = {
  'gemini-2.0-flash-lite': { input: 0.075, output: 0.30 },
  'gemini-2.0-flash': { input: 0.10, output: 0.40 },
  'gemini-1.5-pro': { input: 1.25, output: 5.00 },
} as const

// Mapeamento de tarefas para modelos
export const TASK_MODEL_MAP = {
  // Usar modelo lite
  extract_hashtags: 'lite',
  classify_content: 'lite',
  summarize_short: 'lite',

  // Usar modelo standard
  analyze_post: 'standard',
  generate_content: 'standard',
  analyze_competitor: 'standard',
  suggest_improvements: 'standard',
  generate_hooks: 'standard',
  generate_cta: 'standard',

  // Usar modelo advanced
  deep_case_study: 'advanced',
  strategy_planning: 'advanced',
  comprehensive_audit: 'advanced',
} as const

export type TaskType = keyof typeof TASK_MODEL_MAP
export type ModelTier = keyof typeof GEMINI_MODELS

interface AnalyzeOptions {
  temperature?: number
  maxTokens?: number
}

interface AnalyzeResult<T> {
  content: T
  usage: {
    inputTokens: number
    outputTokens: number
  }
  model: string
  costUsd: number
}

class GeminiClient {
  private client: GoogleGenerativeAI
  private models: Map<string, GenerativeModel> = new Map()

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not defined')
    }
    this.client = new GoogleGenerativeAI(apiKey)
  }

  private getModel(modelId: string): GenerativeModel {
    if (!this.models.has(modelId)) {
      this.models.set(modelId, this.client.getGenerativeModel({ model: modelId }))
    }
    return this.models.get(modelId)!
  }

  private calculateCost(
    modelId: string,
    usage: { inputTokens: number; outputTokens: number }
  ): number {
    const costs = TOKEN_COSTS[modelId as keyof typeof TOKEN_COSTS]
    if (!costs) return 0

    const inputCost = (usage.inputTokens / 1_000_000) * costs.input
    const outputCost = (usage.outputTokens / 1_000_000) * costs.output
    return inputCost + outputCost
  }

  async analyze<T = unknown>(
    task: TaskType,
    prompt: string,
    options: AnalyzeOptions = {}
  ): Promise<AnalyzeResult<T>> {
    const modelTier = TASK_MODEL_MAP[task]
    const modelId = GEMINI_MODELS[modelTier]

    const model = this.getModel(modelId)

    const generationConfig = {
      temperature: options.temperature ?? 0.7,
      maxOutputTokens: options.maxTokens ?? 2048,
      responseMimeType: 'application/json' as const,
    }

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig,
    })

    const response = result.response
    const text = response.text()

    let content: T
    try {
      content = JSON.parse(text) as T
    } catch {
      // Se não for JSON válido, retorna como está
      content = text as T
    }

    const usage = {
      inputTokens: response.usageMetadata?.promptTokenCount ?? 0,
      outputTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
    }

    return {
      content,
      usage,
      model: modelId,
      costUsd: this.calculateCost(modelId, usage),
    }
  }

  async generateText(
    prompt: string,
    modelTier: ModelTier = 'standard',
    options: AnalyzeOptions = {}
  ): Promise<string> {
    const modelId = GEMINI_MODELS[modelTier]
    const model = this.getModel(modelId)

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: options.temperature ?? 0.7,
        maxOutputTokens: options.maxTokens ?? 2048,
      },
    })

    return result.response.text()
  }
}

// Singleton instance
let geminiInstance: GeminiClient | null = null

export function getGeminiClient(): GeminiClient {
  if (!geminiInstance) {
    geminiInstance = new GeminiClient()
  }
  return geminiInstance
}

export const gemini = {
  analyze: <T = unknown>(
    task: TaskType,
    prompt: string,
    options?: AnalyzeOptions
  ) => getGeminiClient().analyze<T>(task, prompt, options),

  generateText: (
    prompt: string,
    modelTier?: ModelTier,
    options?: AnalyzeOptions
  ) => getGeminiClient().generateText(prompt, modelTier, options),
}
