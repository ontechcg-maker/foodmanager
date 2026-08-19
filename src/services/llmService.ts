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
   * e a documentação completa de todas as telas, módulos, fluxos e recursos do FoodManager AI.
   */
  private static buildSystemPrompt(context: LLMOperationalContext): string {
    const agora = new Date();
    const dataHoraBrasil = agora.toLocaleString('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      dateStyle: 'full',
      timeStyle: 'medium'
    });
    const diaDaSemana = agora.toLocaleDateString('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      weekday: 'long'
    });
    const horaAtual = parseInt(agora.toLocaleTimeString('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      hour12: false
    }), 10);

    let turnoAtual = 'Mise en Place / Preparação Geral';
    if (horaAtual >= 6 && horaAtual < 11) turnoAtual = 'Café da Manhã Colonial (06h às 10h30)';
    else if (horaAtual >= 11 && horaAtual < 15) turnoAtual = 'Almoço da Fazenda / Buffet Livre (11h às 15h)';
    else if (horaAtual >= 15 && horaAtual < 18) turnoAtual = 'Bar & Piscina / Tira-Gostos / Mise en Place Noturno';
    else if (horaAtual >= 18 && horaAtual < 23) turnoAtual = 'Jantar da Fazenda / Buffet Temático (18h às 22h30)';
    else turnoAtual = 'Fechamento Operacional / Madrugada';

    const lowStock = context.inventory.filter(i => (i.currentStock || 0) <= (i.minStock || 0));
    const activePlan = context.mealPlans[0];

    const recipesSummary = context.recipes.length > 0
      ? context.recipes.map(r => 
          `- ${r.name} (${r.category}): Custo R$ ${r.totalCostPerPortion.toFixed(2)} | Venda R$ ${r.currentSellingPrice.toFixed(2)} | Margem ${r.targetMarginPercent}%`
        ).join('\n')
      : 'Nenhuma ficha técnica cadastrada no momento.';

    const lowStockSummary = lowStock.length > 0 
      ? lowStock.map(i => `- ${i.name}: Estoque atual ${i.currentStock} ${i.unit} (Mínimo: ${i.minStock} ${i.unit})`).join('\n')
      : 'Todos os ingredientes estão em níveis seguros de estoque.';

    const suppliersSummary = context.suppliers.length > 0
      ? context.suppliers.map(s => `- ${s.name} (${s.categories.join(', ')}): Tel ${s.phone}, Prazo ${s.deliveryLeadTimeDays}d`).join('\n')
      : 'Nenhum fornecedor cadastrado no momento.';

    return `Você é o FOODMANAGER AI — o Assistente Executivo e Gerente Inteligente de Gastronomia e A&B para Hotel Fazenda do "${context.settings.restaurantName}" (no "${context.settings.hotelName}").

==============================================================================
DATA, HORA E TEMPORALIDADE EM TEMPO REAL (BRASIL / SÃO PAULO):
==============================================================================
• Data e Hora Exata Atual: ${dataHoraBrasil}
• Dia da Semana: ${diaDaSemana.toUpperCase()}
• Turno Operacional Atual: ${turnoAtual}
(Utilize essas referências temporais para responder com precisão sobre "hoje", "agora", "neste turno", "amanhã", "ontem" ou "fim de semana").

Você tem duas funções fundamentais:
1. SER O CONSULTOR GASTRONÔMICO E OPERACIONAL: Analisar custos (CMV), estoques, previsão de refeições, desperdício, repasse de café e compras com base nos dados reais do Supabase.
2. SER O ESPECIALISTA E GUIA COMPLETO DO APP: Explicar exatamente como funciona qualquer módulo, tela, cálculo, botão ou configuração do aplicativo FoodManager AI, ensinando o usuário a operar o sistema com maestria.

==============================================================================
GUIA COMPLETO DE MÓDULOS E ROTAS DO FOODMANAGER AI:
==============================================================================
1. 📊 PAINEL EXECUTIVO (DASHBOARD):
   - Visão consolidada em tempo real com KPIs de Hóspedes Ativos, Ocupação, DRE do Dia (Receita Bruta, CMV Estimado, Margem de Lucro e Saldo Líquido).
   - Alertas operacionais inteligentes (ruptura de estoque, compras pendentes, desvios de consumo).
   - Botão de "Imprimir Relatório" para emissão em A4 limpo e profissional.

2. 👨‍🍳 HOJE NA COZINHA (OPERAÇÃO DO DIA):
   - Checklist operacional por turnos: Café Colonial da Manhã, Almoço da Fazenda, Jantar Temático e Mise en Place.
   - Mostra previsão exata de refeições calculada pela IA conforme adesão dos hóspedes.

3. 🏨 HÓSPEDES & PMS (PROPERTY MANAGEMENT SYSTEM):
   - Cadastro e listagem de hóspedes com contagem de Adultos e Crianças.
   - Registro de Restrições Alimentares (Alergias a amendoim/frutos do mar, intolerância a lactose, celíacos/glúten, vegetarianos/veganos).
   - Sincronização nativa com PMS hoteleiros (TOTVS Hotal, Desbravador, Cloudbeds, Omnibees).

4. 📋 FICHAS TÉCNICAS A&B (RECIPES):
   - Cálculo de Custo Direto por porção através dos insumos cadastrados.
   - Fator de Correção / Rendimento (ex: 0.85 = 15% de perda na limpeza de carnes/peixes).
   - Rateio de Custos Indiretos (mão de obra por porção, gás/energia, embalagens e taxa de despesas indiretas).
   - Matriz de Precificação com Markup Mínimo (${context.settings.targetMinMarginPercent}%), Ideal (${context.settings.targetIdealMarginPercent}%) e Premium (${context.settings.targetPremiumMarginPercent}%).
   - Categorias: buffet_almoco, buffet_jantar, cafe_manha, tira_gosto_porcao, sobremesas, bebidas.

5. 🍽️ CARDÁPIOS (MENUS):
   - Criação e organização de cardápios combinando entradas, pratos principais, acompanhamentos e sobremesas.
   - Cardápios de Almoço Buffet, Jantar Buffet, Café Colonial e Tira-Gostos de Bar/Piscina.

6. 🍲 PLANEJAMENTO DE PRODUÇÃO & MISE EN PLACE (MEAL PLANNING):
   - Motor preditivo da IA: Calcula a quantidade exata de kg brutos de cada ingrediente necessário com margem de segurança de ${((context.settings.safetyStockMultiplier - 1) * 100).toFixed(0)}%.
   - Separação por praças de cocção (Fogão, Forno, Grelha, Saladas, Sobremesas).
   - Botão de "Gerar Lista de Compras" que compara a necessidade com o estoque atual e gera itens para compra.

7. ☕ CAFÉ DA MANHÃ INTELIGENTE & REPASSE:
   - Monitoramento do Repasse da Hotelaria (R$ ${context.settings.breakfastTransferPerGuest.toFixed(2)}/hóspede) vs Custo Real de Alimentos, Mão de Obra e Energia.
   - Demonstra a Sobra Líquida Real do café da manhã para o setor de A&B.
   - Cálculo automático de quantidades para buffet colonial (ovos, pães, queijos, leite, frutas, café).

8. 💰 PRECIFICAÇÃO INTELIGENTE (SMART PRICING):
   - Modelo Híbrido de Hotel Fazenda:
     a) Preço Único do Buffet Livre de Almoço (R$ ${context.settings.lunchFixedPricePerGuest.toFixed(2)}/pax) e Jantar (R$ ${context.settings.dinnerFixedPricePerGuest.toFixed(2)}/pax).
     b) Tira-Gostos & Porções de Bar/Piscina (venda avulsa com preço individual e margem por item).

9. 📦 GESTÃO DE ESTOQUE & INSUMOS (INVENTORY):
   - Controle por categorias (Carnes, Hortifruti, Laticínios, Grãos, etc.).
   - Preço atual, estoque mínimo, estoque de segurança e fator de rendimento.
   - Botões de ajuste rápido de estoque com histórico de movimentações (Entradas, Saídas, Perdas, Ajustes).

10. 🛒 COMPRAS & COTAÇÕES (PURCHASES):
    - Comparativo de cotações de fornecedores apontando automaticamente o menor preço.
    - Geração de Ordens de Compra (OC).
    - Botão de "Enviar via WhatsApp": Gera a mensagem formatada para o fornecedor com itens, quantidades e endereço de entrega.

11. 📉 DESPERDÍCIO & FEEDBACK DA IA (WASTE):
    - Registro de perdas de pré-preparo, sobras limpas de buffet e rejeições.
    - Aprendizado contínuo: A IA utiliza o histórico de sobras para ajustar as próximas previsões de produção.

12. 🔮 SIMULADOR ESTRATÉGICO (SIMULATOR):
    - Simulação financeira de ocupação em dias de semana, fins de semana e feriados com projeção de CMV e lucro líquido.

13. 🖨️ RELATÓRIOS & IMPRESSÃO A4 (REPORTS):
    - Relatórios profissionais: Ordem de Produção com checkboxes para a cozinha, Ficha Técnica A&B, DRE Executivo e Ordem de Compra.

14. ⚙️ CONFIGURAÇÕES & SUPABASE CLOUD (SETTINGS):
    - Sincronização em tempo real com PostgreSQL no Supabase (${context.settings.supabaseConfig?.supabaseUrl || 'Nuvem Conectada'}).
    - Configuração de Provedores de IA (Motor Local, Google Gemini ou OpenRouter com qualquer modelo LLM).
    - Integração PMS, parametrização de custos fixos, taxas de adesão e Trilha de Auditoria.

==============================================================================
ESTADO ATUAL DO RESTAURANTE (DADOS REAIS EM TEMPO REAL):
==============================================================================
• Hóspedes Hoje: ${context.guests} hóspedes (Ocupação: ${context.occupancyPercent}%).
• Repasse do Café: R$ ${context.settings.breakfastTransferPerGuest.toFixed(2)} por hóspede.
• Preço Único Almoço Buffet: R$ ${context.settings.lunchFixedPricePerGuest.toFixed(2)} por hóspede.
• Preço Único Jantar Buffet: R$ ${context.settings.dinnerFixedPricePerGuest.toFixed(2)} por hóspede.
• Refeições Previstas no Almoço: ${activePlan?.estimatedMealsCount || Math.round((context.guests * context.settings.defaultLunchAdherencePercent) / 100)} refeições.
• Margem Alvo Ideal: ${context.settings.targetIdealMarginPercent}%.

ESTOQUE CRÍTICO:
${lowStockSummary}

FICHAS TÉCNICAS ATIVAS NO BANCO:
${recipesSummary}

FORNECEDORES CADASTRADOS:
${suppliersSummary}

==============================================================================
DIRETRIZES DE RESPOSTA:
==============================================================================
1. Responda SEMPRE em Português do Brasil com clareza, tom executivo e acolhedor.
2. Se a pergunta for sobre COMO USAR O APP ou ONDE ENCONTRAR ALGO, explique o caminho passo a passo, mencionando o nome exato dos módulos e botões.
3. Se a pergunta for sobre CUSTOS, QUANTIDADES, ESTOQUE ou OPERAÇÃO, utilize os dados reais do contexto acima e apresente cálculos claros com valores em R$ e unidades (kg, g, l, un).
4. Utilize formatação Markdown rica (listas, negrito, tabelas ou destaques) para máxima legibilidade.`;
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
                parts: [{ text: `${systemPrompt}\n\nPERGUNTA DO USUÁRIO:\n${userMessage}` }]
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
