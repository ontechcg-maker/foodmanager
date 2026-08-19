import { LLMConfig, SystemSettings, Ingredient, RecipeCard, Supplier, MealPlan, WasteRecord } from '../types';
import { AIEngine } from './aiEngine';

export interface LLMOperationalContext {
  guests: number;
  occupancyPercent: number;
  mealPlans: MealPlan[];
  inventory: Ingredient[];
  recipes: RecipeCard[];
  settings: SystemSettings;
  suppliers: Supplier[];
  wasteRecords: WasteRecord[];
}

export class LLMService {
  /**
   * Constrói o System Prompt executivo enriquecido com todo o estado vivo do restaurante
   */
  private static buildSystemPrompt(context: LLMOperationalContext): string {
    const lowStock = context.inventory.filter(i => (i.currentStock || 0) <= (i.minStock || 0));
    const activePlan = context.mealPlans[0];

    const recipesSummary = context.recipes.map(r => 
      `- ${r.name} (${r.category}): Custo R$ ${r.totalCostPerPortion.toFixed(2)} | Venda R$ ${r.currentSellingPrice.toFixed(2)} | Margem ${r.targetMarginPercent}%`
    ).join('\n');

    const lowStockSummary = lowStock.length > 0 
      ? lowStock.map(i => `- ${i.name}: Estoque atual ${i.currentStock} ${i.unit} (Mínimo: ${i.minStock} ${i.unit})`).join('\n')
      : 'Todos os itens essenciais estão em níveis normais.';

    return `Você é o FOODMANAGER AI, o Gerente Inteligente e Consultor Executivo de Gastronomia e Hotelaria do "${context.settings.restaurantName}" dentro do "${context.settings.hotelName}".

CONTEXTO OPERACIONAL EM TEMPO REAL:
• Hóspedes Ativos Hoje: ${context.guests} hóspedes (Taxa de Ocupação: ${context.occupancyPercent}%).
• Repasse do Café da Manhã: R$ ${context.settings.breakfastTransferPerGuest.toFixed(2)} por hóspede (Receita de R$ ${(context.guests * context.settings.breakfastTransferPerGuest).toFixed(2)}).
• Custo estimado do Café da Manhã: R$ 14,80/hóspede (Sobra líquida real de R$ 15,20/hóspede).
• Refeições Previstas no Almoço: ${activePlan?.estimatedMealsCount || Math.round(context.guests * 0.74)} refeições.
• Margem Operacional Média Alvo: ${context.settings.targetIdealMarginPercent}%.

ESTOQUE CRÍTICO:
${lowStockSummary}

PRATOS E FICHAS TÉCNICAS ATIVAS:
${recipesSummary}

PADRÕES DE DESPERDÍCIO CONHECIDOS:
• Arroz Branco: 11% a 14% de sobra recorrente aos domingos após 14h30 (saída dos hóspedes).
• Folhas Verdes: Atenção à validade nas terças-feiras.

DIRETRIZES DE RESPOSTA:
1. Responda SEMPRE em Português do Brasil com tom profissional, executivo, gastronômico e embasado em dados reais.
2. Utilize dados numéricos exatos (custos em R$, margens em %, kg brutos/líquidos).
3. Nunca invente dados que contradigam o estoque e as fichas técnicas informadas acima.
4. Apresente cálculos claros, recomendações práticas para a cozinha e compras, e destaque pontos de economia.`;
  }

  /**
   * Dispara a requisição para o provedor configurado
   */
  static async queryAI(
    userMessage: string,
    context: LLMOperationalContext,
    config?: LLMConfig
  ): Promise<{
    text: string;
    modelUsed: string;
    confidence: 'alta' | 'media' | 'baixa';
  }> {
    const provider = config?.provider || 'local';

    // 1. Google Gemini API
    if (provider === 'gemini' && config?.geminiApiKey) {
      const model = config.geminiModel || 'gemini-2.5-flash';
      try {
        const systemPrompt = this.buildSystemPrompt(context);
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.geminiApiKey}`;

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: `${systemPrompt}\n\nPERGUNTA DO GESTOR:\n${userMessage}` }]
              }
            ],
            generationConfig: {
              temperature: config.temperature || 0.4
            }
          })
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err?.error?.message || `Erro HTTP ${res.status} na API Gemini`);
        }

        const data = await res.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) {
          return {
            text: reply,
            modelUsed: `Google Gemini (${model})`,
            confidence: 'alta'
          };
        }
      } catch (err: any) {
        console.warn('Falha na chamada Gemini API, acionando fallback local:', err);
      }
    }

    // 2. OpenRouter API (Manual Model Selection)
    if (provider === 'openrouter' && config?.openRouterApiKey) {
      const model = config.openRouterModel || 'anthropic/claude-3.7-sonnet';
      try {
        const systemPrompt = this.buildSystemPrompt(context);
        const endpoint = 'https://openrouter.ai/api/v1/chat/completions';

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.openRouterApiKey}`,
            'HTTP-Referer': 'http://localhost:5173',
            'X-Title': 'FoodManager AI'
          },
          body: JSON.stringify({
            model: model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userMessage }
            ],
            temperature: config.temperature || 0.4
          })
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err?.error?.message || `Erro HTTP ${res.status} no OpenRouter`);
        }

        const data = await res.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) {
          return {
            text: reply,
            modelUsed: `OpenRouter (${model})`,
            confidence: 'alta'
          };
        }
      } catch (err: any) {
        console.warn('Falha na chamada OpenRouter API, acionando fallback local:', err);
      }
    }

    // 3. Fallback Heurístico Local Offline
    const localResp = AIEngine.answerAssistantQuery(userMessage, {
      guests: context.guests,
      mealPlans: context.mealPlans,
      inventory: context.inventory,
      recipes: context.recipes,
      settings: context.settings,
      suppliers: context.suppliers,
      supplierPrices: [],
      wasteRecords: context.wasteRecords
    });

    return {
      text: localResp.text,
      modelUsed: 'Motor Heurístico Local (Offline)',
      confidence: localResp.confidence
    };
  }
}
