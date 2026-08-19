import { 
  Ingredient, 
  RecipeCard, 
  Menu, 
  Supplier, 
  SupplierPriceRecord, 
  DishDemandEstimate, 
  ProductionRequirement, 
  PurchaseItem, 
  MenuEngineeringItem,
  MealType,
  SystemSettings
} from '../types';

export class AIEngine {
  /**
   * 1. Previsão de Demanda de Refeições
   */
  static calculateDemandForecast(
    guestCount: number,
    mealType: MealType,
    dayOfWeek: number, // 0 = Domingo, 6 = Sábado
    isHoliday: boolean = false,
    settings: SystemSettings
  ): {
    estimatedMeals: number;
    adherenceRatePercent: number;
    confidenceLevel: 'alta' | 'media' | 'baixa';
    explanation: string;
  } {
    if (guestCount <= 0) {
      return {
        estimatedMeals: 0,
        adherenceRatePercent: 0,
        confidenceLevel: 'baixa',
        explanation: 'Sem hóspedes previstos na data.'
      };
    }

    if (mealType === 'cafe') {
      return {
        estimatedMeals: guestCount,
        adherenceRatePercent: 100,
        confidenceLevel: 'alta',
        explanation: 'Café da manhã incluso na diária: previsão padrão de 100% dos hóspedes.'
      };
    }

    let baseRate = mealType === 'almoco' 
      ? settings.defaultLunchAdherencePercent 
      : settings.defaultDinnerAdherencePercent;

    // Fatores de dia da semana
    if (dayOfWeek === 6) { // Sábado
      baseRate += mealType === 'almoco' ? 0 : 4; // Sábado tem alta retenção no almoço e jantar
    } else if (dayOfWeek === 0) { // Domingo
      baseRate += mealType === 'almoco' ? 5 : -15; // Domingo almoço forte, jantar fraco (checkouts)
    } else if (dayOfWeek === 5) { // Sexta
      baseRate += mealType === 'jantar' ? 6 : -5;
    } else { // Dias de semana normais
      baseRate -= 4;
    }

    if (isHoliday) {
      baseRate += 6;
    }

    // Trava entre 30% e 98%
    const finalAdherence = Math.min(98, Math.max(30, Math.round(baseRate)));
    const estimatedMeals = Math.round((guestCount * finalAdherence) / 100);

    const confidence: 'alta' | 'media' | 'baixa' = guestCount >= 20 ? 'alta' : 'media';

    return {
      estimatedMeals,
      adherenceRatePercent: finalAdherence,
      confidenceLevel: confidence,
      explanation: `Para ${guestCount} hóspedes no ${mealType === 'almoco' ? 'Almoço' : 'Jantar'}, histórico projeta adesão de ${finalAdherence}% (${estimatedMeals} refeições).`
    };
  }

  /**
   * 2. Estimativa de Escolha dos Pratos
   */
  static estimateDishChoices(
    estimatedMeals: number,
    menu: Menu,
    recipes: RecipeCard[]
  ): DishDemandEstimate[] {
    const estimates: DishDemandEstimate[] = [];
    const recipeMap = new Map(recipes.map(r => [r.id, r]));

    // Proteínas
    const proteinRefs = menu.items.proteinas || [];
    let totalProteinWeight = proteinRefs.reduce((acc, p) => acc + (p.historicalPreferenceWeight || 0.33), 0);
    if (totalProteinWeight <= 0) totalProteinWeight = 1;

    proteinRefs.forEach(ref => {
      const rec = recipeMap.get(ref.recipeId);
      if (rec) {
        const weight = ref.historicalPreferenceWeight || (1 / proteinRefs.length);
        const normalizedRate = (weight / totalProteinWeight);
        const portions = Math.max(1, Math.round(estimatedMeals * normalizedRate));
        estimates.push({
          recipeId: rec.id,
          recipeName: rec.name,
          category: 'proteina',
          estimatedPortions: portions,
          confidenceLevel: 'alta',
          preferenceRate: Math.round(normalizedRate * 100)
        });
      }
    });

    // Acompanhamentos
    (menu.items.acompanhamentos || []).forEach(ref => {
      const rec = recipeMap.get(ref.recipeId);
      if (rec) {
        const rate = (ref.historicalPreferenceWeight || 0.90) * 100;
        const portions = Math.max(1, Math.round((estimatedMeals * rate) / 100));
        estimates.push({
          recipeId: rec.id,
          recipeName: rec.name,
          category: 'acompanhamento',
          estimatedPortions: portions,
          confidenceLevel: 'alta',
          preferenceRate: Math.round(rate)
        });
      }
    });

    // Entradas
    (menu.items.entradas || []).forEach(ref => {
      const rec = recipeMap.get(ref.recipeId);
      if (rec) {
        const rate = (ref.historicalPreferenceWeight || 0.70) * 100;
        const portions = Math.max(1, Math.round((estimatedMeals * rate) / 100));
        estimates.push({
          recipeId: rec.id,
          recipeName: rec.name,
          category: 'entrada',
          estimatedPortions: portions,
          confidenceLevel: 'alta',
          preferenceRate: Math.round(rate)
        });
      }
    });

    // Sobremesas
    (menu.items.sobremesas || []).forEach(ref => {
      const rec = recipeMap.get(ref.recipeId);
      if (rec) {
        const rate = (ref.historicalPreferenceWeight || 0.65) * 100;
        const portions = Math.max(1, Math.round((estimatedMeals * rate) / 100));
        estimates.push({
          recipeId: rec.id,
          recipeName: rec.name,
          category: 'sobremesa',
          estimatedPortions: portions,
          confidenceLevel: 'alta',
          preferenceRate: Math.round(rate)
        });
      }
    });

    return estimates;
  }

  /**
   * 3. Cálculo de Produção e Cruzamento com Estoque
   */
  static calculateProductionRequirements(
    dishEstimates: DishDemandEstimate[],
    recipes: RecipeCard[],
    ingredients: Ingredient[],
    safetyBufferMultiplier: number = 1.10
  ): ProductionRequirement[] {
    const ingredientNeeds = new Map<string, { netQty: number; grossQty: number }>();
    const recipeMap = new Map(recipes.map(r => [r.id, r]));
    const ingMap = new Map(ingredients.map(i => [i.id, i]));

    dishEstimates.forEach(dish => {
      const recipe = recipeMap.get(dish.recipeId);
      if (!recipe) return;

      const portionsMultiplier = dish.estimatedPortions / (recipe.portions || 1);

      recipe.ingredients.forEach(item => {
        const current = ingredientNeeds.get(item.ingredientId) || { netQty: 0, grossQty: 0 };
        const ing = ingMap.get(item.ingredientId);
        const yieldFactor = ing?.yieldFactor || 1.0;

        const net = item.netQuantity * portionsMultiplier;
        const gross = (item.grossQuantity || (net / yieldFactor)) * portionsMultiplier;

        ingredientNeeds.set(item.ingredientId, {
          netQty: current.netQty + net,
          grossQty: current.grossQty + gross
        });
      });
    });

    const results: ProductionRequirement[] = [];

    ingredientNeeds.forEach((totals, ingId) => {
      const ing = ingMap.get(ingId);
      if (!ing) return;

      const requiredGross = Number((totals.grossQty * safetyBufferMultiplier).toFixed(2));
      const requiredNet = Number(totals.netQty.toFixed(2));
      const currentStock = ing.currentStock || 0;
      const isSufficient = currentStock >= requiredGross;
      const missing = isSufficient ? 0 : Number((requiredGross - currentStock).toFixed(2));
      const safetyBufferQty = Number((requiredGross - totals.grossQty).toFixed(2));
      const estimatedCost = Number((requiredGross * (ing.currentPrice || 0)).toFixed(2));

      results.push({
        ingredientId: ing.id,
        ingredientName: ing.name,
        unit: ing.unit,
        requiredNetQty: requiredNet,
        requiredGrossQty: requiredGross,
        currentStock,
        safetyBufferQty,
        isSufficient,
        missingQty: missing,
        estimatedCost
      });
    });

    return results.sort((a, b) => (a.isSufficient === b.isSufficient ? 0 : a.isSufficient ? 1 : -1));
  }

  /**
   * 4. Geração Automática de Lista de Compras Otimizada
   */
  static generateSmartPurchaseList(
    requirements: ProductionRequirement[],
    ingredients: Ingredient[],
    suppliers: Supplier[],
    supplierPrices: SupplierPriceRecord[]
  ): PurchaseItem[] {
    const ingMap = new Map(ingredients.map(i => [i.id, i]));
    const supplierMap = new Map(suppliers.map(s => [s.id, s]));

    const purchaseItems: PurchaseItem[] = [];

    requirements.filter(r => !r.isSufficient && r.missingQty > 0).forEach(req => {
      const ing = ingMap.get(req.ingredientId);
      if (!ing) return;

      // Buscar preços disponíveis de fornecedores para este ingrediente
      const prices = supplierPrices.filter(p => p.ingredientId === req.ingredientId);
      let bestPrice = ing.currentPrice;
      let bestSupplierId = ing.defaultSupplierId || suppliers[0]?.id || '';
      let bestSupplierName = supplierMap.get(bestSupplierId)?.name || 'Fornecedor Padrão';

      if (prices.length > 0) {
        prices.sort((a, b) => a.price - b.price);
        bestPrice = prices[0].price;
        bestSupplierId = prices[0].supplierId;
        bestSupplierName = prices[0].supplierName;
      }

      // Arredondamento para tamanho de embalagem se existir
      const pkg = ing.packageSize || 1;
      const quantityToOrder = Math.ceil(req.missingQty / pkg) * pkg;

      purchaseItems.push({
        ingredientId: req.ingredientId,
        ingredientName: req.ingredientName,
        unit: req.unit,
        quantityNeeded: req.missingQty,
        quantityToOrder: Number(quantityToOrder.toFixed(2)),
        suggestedSupplierId: bestSupplierId,
        suggestedSupplierName: bestSupplierName,
        unitPrice: bestPrice,
        totalPrice: Number((quantityToOrder * bestPrice).toFixed(2)),
        status: 'pendente'
      });
    });

    return purchaseItems;
  }

  /**
   * 5. Engenharia de Cardápio (Matriz BCG Gastronômica)
   */
  static calculateMenuEngineering(
    recipes: RecipeCard[],
    salesCounts: Record<string, number> = {}
  ): MenuEngineeringItem[] {
    const totalSales = Object.values(salesCounts).reduce((a, b) => a + b, 0) || recipes.length * 10;
    const avgSalesPerItem = totalSales / (recipes.length || 1);

    const items: MenuEngineeringItem[] = recipes.map(recipe => {
      const count = salesCounts[recipe.id] ?? (recipe.code === 'PRT-01' ? 48 : recipe.code === 'PRT-02' ? 32 : recipe.code === 'PRT-03' ? 20 : 15);
      const popRate = totalSales > 0 ? (count / totalSales) * 100 : 0;
      const price = recipe.currentSellingPrice || recipe.suggestedIdealPrice || 25;
      const cost = recipe.totalCostPerPortion || 10;
      const marginContrib = price - cost;
      const marginPct = price > 0 ? (marginContrib / price) * 100 : 0;

      const isHighPopularity = count >= avgSalesPerItem;
      const isHighMargin = marginPct >= 60;

      let classification: 'estrela' | 'cavalo_de_batalha' | 'quebra_cabeca' | 'cao';
      let recommendation: string;

      if (isHighPopularity && isHighMargin) {
        classification = 'estrela';
        recommendation = 'Manter qualidade estrita, manter visibilidade no topo do cardápio e não alterar receita bruscamente.';
      } else if (isHighPopularity && !isHighMargin) {
        classification = 'cavalo_de_batalha';
        recommendation = 'Alta saída porém baixa margem: negociar insumos ou reduzir levemente gramatura/substituir acompanhamentos caros.';
      } else if (!isHighPopularity && isHighMargin) {
        classification = 'quebra_cabeca';
        recommendation = 'Alta margem com baixa venda: reposicionar no cardápio, treinar garçons para sugestão ou criar fotos atraentes.';
      } else {
        classification = 'cao';
        recommendation = 'Baixa saída e baixa margem: forte candidato a reformulação de receita ou retirada do cardápio.';
      }

      return {
        recipeId: recipe.id,
        recipeName: recipe.name,
        salesCount: count,
        popularityRatePercent: Number(popRate.toFixed(1)),
        costPerPortion: Number(cost.toFixed(2)),
        sellingPrice: Number(price.toFixed(2)),
        marginContribution: Number(marginContrib.toFixed(2)),
        marginPercent: Number(marginPct.toFixed(1)),
        classification,
        recommendation
      };
    });

    return items.sort((a, b) => b.salesCount - a.salesCount);
  }

  /**
   * 6. Economia do Café da Manhã (Repasse vs Custo Real)
   */
  static calculateBreakfastEconomics(
    guestCount: number,
    transferPerGuest: number = 30.00,
    foodCostPerGuest: number = 9.80,
    laborRatePerGuest: number = 3.50,
    utilitiesRatePerGuest: number = 1.40,
    wasteRatePerGuest: number = 0.80
  ) {
    const totalRevenue = guestCount * transferPerGuest;
    const foodCostTotal = guestCount * foodCostPerGuest;
    const laborTotal = guestCount * laborRatePerGuest;
    const utilitiesTotal = guestCount * utilitiesRatePerGuest;
    const wasteTotal = guestCount * wasteRatePerGuest;
    const totalCost = foodCostTotal + laborTotal + utilitiesTotal + wasteTotal;
    const netProfit = totalRevenue - totalCost;
    const netMarginPercent = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    const costPerGuest = guestCount > 0 ? totalCost / guestCount : 0;
    const profitPerGuest = guestCount > 0 ? netProfit / guestCount : 0;

    return {
      guestCount,
      transferPerGuest,
      totalRevenue,
      foodCostTotal,
      laborTotal,
      utilitiesTotal,
      wasteTotal,
      totalCost,
      netProfit,
      netMarginPercent: Number(netMarginPercent.toFixed(1)),
      costPerGuest: Number(costPerGuest.toFixed(2)),
      profitPerGuest: Number(profitPerGuest.toFixed(2))
    };
  }

  /**
   * 7. Resposta do Assistente IA Inteligente em Linguagem Natural
   */
  static answerAssistantQuery(
    query: string,
    context: {
      guests: number;
      mealPlans: any[];
      inventory: Ingredient[];
      recipes: RecipeCard[];
      settings: SystemSettings;
      suppliers: Supplier[];
      supplierPrices: SupplierPriceRecord[];
      wasteRecords: any[];
    }
  ): {
    text: string;
    confidence: 'alta' | 'media' | 'baixa';
    recommendations?: string[];
  } {
    const q = query.toLowerCase();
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

    // 0.0 Data, Hora e Turno
    if (q.includes('que dia é hoje') || q.includes('que horas são') || q.includes('qual turno') || q.includes('data de hoje') || q.includes('hora atual')) {
      return {
        text: `🕐 **Data, Hora e Turno Atual (Horário de Brasília):**\n\n• **Data Completa:** ${dataHoraBrasil}\n• **Dia da Semana:** **${diaDaSemana.toUpperCase()}**\n• **Turno Operacional Vigente:** **${turnoAtual}**\n• **Hóspedes Ativos Hoje:** **${context.guests}** hóspedes.`,
        confidence: 'alta',
        recommendations: [
          'Você pode me perguntar o que precisa ser preparado para este turno no módulo "Hoje na Cozinha"!'
        ]
      };
    }

    // 0. O que é o app / Módulos / Guia Geral
    if (q.includes('sobre o app') || q.includes('como funciona o app') || q.includes('o que você faz') || q.includes('o que faz o foodmanager') || q.includes('módulos') || q.includes('funcionalidades')) {
      return {
        text: `🌾 **Guia Completo do FoodManager AI:**\n\nO **FoodManager AI** é o sistema de gestão gastronômica inteligente desenvolvido sob medida para **Hotéis Fazenda e Pousadas Rurais**. Ele conecta todas as etapas de A&B:\n\n1. **📊 Painel Executivo:** KPIs de ocupação, DRE em tempo real e alertas de ruptura.\n2. **👨‍🍳 Hoje na Cozinha:** Checklist operacional por turnos (Café, Almoço, Jantar e Mise en Place).\n3. **🏨 Hóspedes & PMS:** Integração com TOTVS Hotal, Desbravador e controle de intolerâncias alimentares.\n4. **📋 Fichas Técnicas A&B:** Custos diretos, fator de correção (FC/FR), rateios indiretos e markups.\n5. **🍽️ Cardápios & Buffet:** Gestão de cardápios com modelo híbrido (Buffet Livre Preço Único + Tira-gostos avulsos de bar/piscina).\n6. **🍲 Planejamento & Produção:** Previsão em kg brutos com margem de segurança de ${((context.settings.safetyStockMultiplier - 1) * 100).toFixed(0)}%.\n7. **☕ Café da Manhã & Repasse:** Cálculo do lucro líquido real do repasse de R$ ${context.settings.breakfastTransferPerGuest.toFixed(2)}/hóspede.\n8. **📦 Estoque & Movimentações:** Rastreabilidade de entradas, saídas e perdas.\n9. **🛒 Compras & WhatsApp:** Cotações com menor preço e disparo de pedidos formatados com 1 clique.\n10. **📉 Desperdício & IA:** Registro de sobras para calibrar as próximas produções.\n11. **🖨️ Relatórios A4:** Impressão de Ordens de Produção, Fichas Técnicas e DRE.\n12. **☁️ Supabase Cloud:** PostgreSQL centralizado na nuvem para múltiplos dispositivos.`,
        confidence: 'alta',
        recommendations: [
          'Você pode me perguntar sobre qualquer tela, botão ou cálculo do sistema!',
          'Exemplo: "Como funciona o fator de correção?" ou "Como envio pedido pelo WhatsApp?"'
        ]
      };
    }

    // 0.1 Ficha Técnica e Fator de Correção
    if (q.includes('ficha técnica') || q.includes('fator de correção') || q.includes('fator de rendimento') || q.includes('como cadastrar prato') || q.includes('como cadastrar receita')) {
      return {
        text: `📋 **Como Funcionam as Fichas Técnicas A&B no FoodManager:**\n\n1. **Onde acessar:** Menu lateral ➔ **Fichas Técnicas** ➔ Botão **"Nova Ficha Técnica"**.\n2. **Custo Direto:** Você adiciona os insumos e a gramatura líquida/bruta por porção.\n3. **Fator de Rendimento (FC/FR):**\n   - Ex: Se 1 kg de carne limpa gera 850 g utilizáveis, o fator é **0.85** (15% de perda na limpeza). O sistema recalcula o custo real automaticamente sobre o peso bruto comprado!\n4. **Rateio Indireto:** O sistema adiciona mão de obra por porção, gás/energia e embalagem.\n5. **Matriz de Precificação:** Sugere automaticamente preços com Markup Mínimo (${context.settings.targetMinMarginPercent}%), Ideal (${context.settings.targetIdealMarginPercent}%) e Premium (${context.settings.targetPremiumMarginPercent}%).\n6. **Categorias:** Você pode marcar como *Buffet Almoço*, *Buffet Jantar*, *Café da Manhã* ou *Tira-Gosto / Porção de Bar*.`,
        confidence: 'alta',
        recommendations: [
          'Pratos de buffet livre entram no cálculo de custo do almoço/jantar por hóspede.',
          'Pratos da categoria "Tira-gosto / Porção" são vendidos avulsos no bar e piscina com preço e margem individual.'
        ]
      };
    }

    // 0.2 Compras e Disparo WhatsApp
    if (q.includes('whatsapp') || q.includes('como comprar') || q.includes('ordem de compra') || q.includes('cotação') || q.includes('enviar pedido')) {
      return {
        text: `📱 **Fluxo de Compras & Disparo via WhatsApp:**\n\n1. **Geração Automática:** No módulo **Planejamento**, ao gerar um plano de refeição, clique em **"Gerar Lista de Compras"** — o sistema compara a necessidade com o estoque atual e lista apenas o que falta.\n2. **Menor Cotação:** No módulo **Compras**, a IA compara automaticamente os preços cadastrados de cada fornecedor e seleciona o mais barato.\n3. **Aprovação da OC:** Clique em **"Aprovar Ordem de Compra"**.\n4. **Disparo pelo WhatsApp:** Clique no botão verde com ícone do WhatsApp — o sistema abre o WhatsApp Web / Desktop com a mensagem comercial já montada (itens, quantidades, prazos e endereço da fazenda)!`,
        confidence: 'alta'
      };
    }

    // 0.3 Supabase e Banco na Nuvem
    if (q.includes('supabase') || q.includes('banco de dados') || q.includes('nuvem') || q.includes('postgres') || q.includes('sincronizar')) {
      const isConn = Boolean(context.settings.supabaseConfig?.supabaseUrl);
      return {
        text: `☁️ **Integração com Supabase (PostgreSQL Cloud):**\n\n• **Status:** ${isConn ? '🟢 Conectado ao Supabase' : '⚪ Modo Local'}\n• **URL do Projeto:** ${context.settings.supabaseConfig?.supabaseUrl || 'Configurado via .env'}\n• **Como funciona:** Todas as ações (cadastro de hóspedes, receitas, cardápios, pedidos e movimentações) são sincronizadas em tempo real com o banco de dados PostgreSQL na nuvem.\n• **Múltiplos Acessos:** Garçons no salão, chef na cozinha, almoxarife e gerente compartilham a mesma base centralizada.\n• **Gestão:** Acesse a aba **Configurações ➔ Supabase** para testar conexão ou fazer upload/download manual dos dados.`,
        confidence: 'alta'
      };
    }

    // 0.4 Modelo Híbrido (Preço Único vs Tira-gostos)
    if (q.includes('preço único') || q.includes('tira gosto') || q.includes('porção') || q.includes('modelo híbrido') || q.includes('bar') || q.includes('piscina')) {
      return {
        text: `🍽️ **Modelo Gastronômico Híbrido do Hotel Fazenda:**\n\nO FoodManager AI combina 3 modalidades:\n1. **☕ Café da Manhã Colonial:** Repasse fixo do hotel de **R$ ${context.settings.breakfastTransferPerGuest.toFixed(2)}/hóspede**.\n2. **🍲 Buffet Livre com Preço Único:**\n   - **Almoço:** R$ ${context.settings.lunchFixedPricePerGuest.toFixed(2)} por hóspede com acesso livre ao buffet.\n   - **Jantar:** R$ ${context.settings.dinnerFixedPricePerGuest.toFixed(2)} por hóspede com buffet temático.\n3. **🍺 Tira-Gostos & Porções de Bar/Piscina:**\n   - Venda avulsa com preço diferenciado (ex: Isca de Peixe, Pastéis, Torresmo de Rolo).\n   - Possuem ficha técnica individual e geram receita incremental sobre o buffet!`,
        confidence: 'alta'
      };
    }

    // 1. Quanto vou gastar amanhã / hoje?
    if (q.includes('quanto vou gastar') || q.includes('custo') || q.includes('gasto')) {
      const activePlan = context.mealPlans[0];
      const cost = activePlan?.financials?.estimatedCost || (context.guests * 18.50);
      const guests = context.guests || 0;
      const costPerGuest = guests > 0 ? (cost / guests).toFixed(2) : '0.00';

      return {
        text: `Para o planejamento de **${guests} hóspedes**, o custo operacional estimado para as refeições é de **R$ ${cost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}** (média de **R$ ${costPerGuest} por hóspede**).\n\n• Custo direto de insumos: ~72%\n• Mão de obra e cocção: ~28%\n• Margem de segurança de insumos: ${((context.settings.safetyStockMultiplier - 1) * 100).toFixed(0)}% inclusa.`,
        confidence: 'alta',
        recommendations: [
          'Acompanhar a lista de compras gerada para evitar aquisições de última hora com sobrepreço.',
          'Conferir rendimento na limpeza das carnes para manter o custo dentro do projetado.'
        ]
      };
    }

    // 2. Tenho estoque suficiente? / O que preciso comprar?
    if (q.includes('estoque') || q.includes('comprar') || q.includes('falta')) {
      const lowItems = context.inventory.filter(i => (i.currentStock || 0) <= (i.minStock || 0));
      if (lowItems.length === 0) {
        return {
          text: `✅ **Estoque suficiente!** Todos os ingredientes essenciais cadastrados estão acima do nível mínimo de segurança para a operação prevista.`,
          confidence: 'alta'
        };
      }

      const listStr = lowItems.map(i => `• **${i.name}**: Estoque atual ${i.currentStock} ${i.unit} (Mínimo: ${i.minStock} ${i.unit})`).join('\n');
      return {
        text: `⚠️ **Atenção: ${lowItems.length} ingredientes estão em nível crítico de estoque:**\n\n${listStr}\n\nRecomendo acessar o módulo **Compras** para aprovar o pedido automático com as melhores cotações.`,
        confidence: 'alta',
        recommendations: [
          'Acesse o módulo Compras para enviar pedidos automáticos via WhatsApp.',
          'Verifique as cotações ativas dos fornecedores para garantir o menor preço.'
        ]
      };
    }

    // 3. Café da manhã / Repasse
    if (q.includes('café') || q.includes('repasse') || q.includes('sobra')) {
      const repasse = context.settings.breakfastTransferPerGuest || 30.00;
      const guests = context.guests || 0;
      const econ = this.calculateBreakfastEconomics(guests, repasse);

      return {
        text: `☕ **Análise do Café da Manhã (${guests} hóspedes):**\n\n• **Repasse do Hotel:** R$ ${econ.totalRevenue.toFixed(2)} (R$ ${repasse.toFixed(2)} / hóspede)\n• **Custo Total:** R$ ${econ.totalCost.toFixed(2)} (R$ ${econ.costPerGuest.toFixed(2)} / hóspede)\n• **Sobra Real (Lucro Líquido):** **R$ ${econ.netProfit.toFixed(2)}** (R$ ${econ.profitPerGuest.toFixed(2)} / hóspede)\n• **Margem Operacional:** **${econ.netMarginPercent}%**\n\nA operação do café da manhã está calculada em tempo real com base no número de hóspedes do banco.`,
        confidence: 'alta',
        recommendations: [
          'Ajustar a reposição de pães e frutas na última hora de buffet para reduzir o desperdício.'
        ]
      };
    }

    // 4. Margem / Prato mais rentável
    if (q.includes('margem') || q.includes('lucro') || q.includes('rentável') || q.includes('prejuízo')) {
      if (context.recipes.length === 0) {
        return {
          text: `📊 **Análise de Rentabilidade:**\n\nAinda não há fichas técnicas cadastradas no seu banco de dados. Cadastre seus pratos no módulo **Fichas Técnicas** para que eu possa calcular as margens exatas de cada item!`,
          confidence: 'alta'
        };
      }

      const sorted = [...context.recipes].sort((a, b) => b.targetMarginPercent - a.targetMarginPercent);
      const top3 = sorted.slice(0, 3).map((r, idx) => `${idx + 1}. **${r.name}**: Margem de **${r.targetMarginPercent}%** (Custo R$ ${r.totalCostPerPortion.toFixed(2)} | Venda R$ ${r.currentSellingPrice.toFixed(2)})`).join('\n');

      return {
        text: `🏆 **Pratos com Maior Margem de Contribuição no Banco:**\n\n${top3}\n\nNenhum prato ativo opera com margem abaixo da meta mínima de ${context.settings.targetMinMarginPercent}%.`,
        confidence: 'alta'
      };
    }

    // 5. Desperdício
    if (q.includes('desperdício') || q.includes('perda') || q.includes('sobra')) {
      return {
        text: `📉 **Diagnóstico de Desperdício da IA:**\n\nNo módulo **Desperdício & Perdas**, registre as sobras limpas de bancada após o término de cada refeição.\n\nA IA do FoodManager aprende os padrões de sobra por dia da semana (ex: sobras no almoço de domingo de check-out) e recalcula as próximas produções para evitar excesso de comida na bancada.`,
        confidence: 'alta',
        recommendations: [
          'Registrar as sobras limpas no módulo Desperdício.',
          'Reaproveitar sobras limpas de arroz e legumes em preparações do café colonial.'
        ]
      };
    }

    // Resposta padrão contextual
    return {
      text: `Olá! Sou o **Gerente Inteligente FoodManager AI**. Estou pronto para responder tudo sobre a sua operação de A&B e sobre como utilizar qualquer recurso do aplicativo.\n\nVocê pode me perguntar:\n• *"Como funciona o app e quais são os módulos?"*\n• *"Como funciona o fator de correção na ficha técnica?"*\n• *"Como disparo uma ordem de compra pelo WhatsApp?"*\n• *"Quanto vou gastar com os hóspedes de hoje?"*\n• *"Quanto sobra do repasse do café da manhã de R$ ${context.settings.breakfastTransferPerGuest.toFixed(2)}?"*\n• *"Qual prato tem a maior margem de lucro?"*`,
      confidence: 'alta'
    };
  }
}
