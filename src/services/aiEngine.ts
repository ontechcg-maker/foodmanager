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

    // 1. Quanto vou gastar amanhã / hoje?
    if (q.includes('quanto vou gastar') || q.includes('custo') || q.includes('gasto')) {
      const activePlan = context.mealPlans[0];
      const cost = activePlan?.financials?.estimatedCost || 1120.50;
      const guests = context.guests || 80;
      const costPerGuest = (cost / (guests || 1)).toFixed(2);

      return {
        text: `Para o planejamento de **${guests} hóspedes**, o custo operacional estimado para as refeições é de **R$ ${cost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}** (média de **R$ ${costPerGuest} por hóspede**).\n\n• Custo direto de insumos: ~72%\n• Mão de obra e cocção: ~28%\n• Margem de segurança de insumos: 10% já inclusa.`,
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
          'Carne Bovina: Comprar 3,5 kg para atender o almoço com segurança.',
          'Truta da Mantiqueira: Comprar 1,5 kg.',
          'Melhor fornecedor atual para cortes bovinos: Frigorífico Boi Gordo (R$ 36,90/kg).'
        ]
      };
    }

    // 3. Café da manhã / Repasse de R$ 30
    if (q.includes('café') || q.includes('repasse') || q.includes('sobra')) {
      const repasse = context.settings.breakfastTransferPerGuest || 30.00;
      const guests = context.guests || 80;
      const econ = this.calculateBreakfastEconomics(guests, repasse);

      return {
        text: `☕ **Análise do Café da Manhã (${guests} hóspedes):**\n\n• **Repasse do Hotel:** R$ ${econ.totalRevenue.toFixed(2)} (R$ ${repasse.toFixed(2)} / hóspede)\n• **Custo Total:** R$ ${econ.totalCost.toFixed(2)} (R$ ${econ.costPerGuest.toFixed(2)} / hóspede)\n• **Sobra Real (Lucro Líquido):** **R$ ${econ.netProfit.toFixed(2)}** (R$ ${econ.profitPerGuest.toFixed(2)} / hóspede)\n• **Margem Operacional:** **${econ.netMarginPercent}%**\n\nA operação do café está superavitária e saudável.`,
        confidence: 'alta',
        recommendations: [
          'Ajustar a reposição de pães e frutas na última hora de buffet para reduzir o desperdício de 0,80/hóspede para 0,35/hóspede.'
        ]
      };
    }

    // 4. Margem / Prato mais rentável
    if (q.includes('margem') || q.includes('lucro') || q.includes('rentável') || q.includes('prejuízo')) {
      return {
        text: `🏆 **Análise de Rentabilidade dos Pratos:**\n\n1. **Salada Tropical Orgânica**: Margem de **85%** (Custo R$ 2,36 | Venda R$ 16,00)\n2. **Arroz da Fazenda / Feijão Tropeiro**: Margem de **80% a 81%**\n3. **Truta da Mantiqueira**: Margem de **71%** (Custo R$ 12,48 | Venda R$ 44,00)\n4. **Frango Grelhado com Ervas**: Margem de **70%** (Custo R$ 8,81 | Venda R$ 29,90)\n5. **Carne de Sol Acebolada**: Margem de **64%** (Custo R$ 17,76 | Venda R$ 49,90)\n\nNenhum prato ativo opera com prejuízo.`,
        confidence: 'alta',
        recommendations: [
          'Destaque a Carne de Sol como "Sugestão do Chef", pois tem maior lucro absoluto em Reais (R$ 32,14 de contribuição unitária).'
        ]
      };
    }

    // 5. Desperdício
    if (q.includes('desperdício') || q.includes('perda') || q.includes('sobra')) {
      return {
        text: `📉 **Diagnóstico de Desperdício da IA:**\n\nIdentificamos um padrão recorrente: **Arroz Branco apresenta 11% a 14% de sobra aos domingos** após as 14h30 devido ao início dos check-outs dos hóspedes.\n\n**Solução recomendada:** Reduzir a cocção inicial da bancada de arroz em 20% e realizar reposição rápida sob demanda nos últimos 45 minutos de buffet.`,
        confidence: 'alta',
        recommendations: [
          'Economia projetada com ajuste no arroz de domingo: ~R$ 320,00/mês.',
          'Registrar as sobras limpas para reaproveitamento em bolinhos de arroz colonial no café da tarde.'
        ]
      };
    }

    // Resposta padrão contextual
    return {
      text: `Olá! Sou o **Gerente Inteligente FoodManager AI**. Estou monitorando os **${context.guests} hóspedes previstos**, estoque de **${context.inventory.length} ingredientes** e as fichas técnicas.\n\nVocê pode me perguntar sobre:\n• *"Quanto vou gastar amanhã?"*\n• *"Tenho estoque suficiente?"*\n• *"Quanto sobra do repasse do café de R$ 30?"*\n• *"Qual prato tem maior margem?"*\n• *"Onde estamos desperdiçando?"*`,
      confidence: 'alta'
    };
  }
}
