import { 
  Guest, 
  Ingredient, 
  RecipeCard, 
  Menu, 
  Supplier, 
  SupplierPriceRecord, 
  MealPlan, 
  InventoryMovement, 
  WasteRecord, 
  ForecastFeedback, 
  SystemSettings 
} from '../types';

export const INITIAL_SETTINGS: SystemSettings = {
  hotelName: 'Hotel Fazenda Vale dos Eucaliptos',
  restaurantName: 'Restaurante Sabor da Terra',
  breakfastTransferPerGuest: 30.00, // Repasse configurável inicial do café por hóspede
  lunchFixedPricePerGuest: 68.00, // Preço único do buffet livre de Almoço por hóspede
  dinnerFixedPricePerGuest: 55.00, // Preço único do buffet livre de Jantar por hóspede
  appetizerOrderRatePercent: 35, // 35% dos hóspedes consomem porções/tira-gostos no bar e piscina
  targetMinMarginPercent: 45,
  targetIdealMarginPercent: 62,
  targetPremiumMarginPercent: 75,
  defaultLunchAdherencePercent: 74, // 74% de adesão histórica almoço de sábado
  defaultDinnerAdherencePercent: 78,
  safetyStockMultiplier: 1.10, // 10% margem de segurança
  fixedCostsMonthly: 12500.00,
  laborCostRatePerHour: 22.50,
  gasAndEnergyMonthlyEstimate: 3200.00,
  currency: 'BRL',
  enableAIAssistant: true,
  isOnboarded: true
};

export const SEED_GUESTS: Guest[] = [
  {
    id: 'g-001',
    name: 'Família Albuquerque (Dr. Roberto)',
    adultsCount: 4,
    childrenCount: 2,
    checkIn: '2026-08-21',
    checkOut: '2026-08-24',
    roomNumber: 'Chalé Master 01',
    guestType: 'familia',
    dietaryRestrictions: ['1 intolerante a lactose'],
    notes: 'Comemoração de aniversário no sábado à noite',
    status: 'hospedado'
  },
  {
    id: 'g-002',
    name: 'Grupo Corporativo AgroTech Brasil',
    adultsCount: 28,
    childrenCount: 0,
    checkIn: '2026-08-21',
    checkOut: '2026-08-23',
    roomNumber: 'Bloco A (Apts 101-114)',
    guestType: 'grupo',
    notes: 'Refeições integradas com sala de convenções',
    status: 'hospedado'
  },
  {
    id: 'g-003',
    name: 'Casal Mendonça (Lua de Mel)',
    adultsCount: 2,
    childrenCount: 0,
    checkIn: '2026-08-20',
    checkOut: '2026-08-25',
    roomNumber: 'Bangalô das Flores 03',
    guestType: 'individual',
    dietaryRestrictions: ['Sem frutos do mar'],
    status: 'hospedado'
  },
  {
    id: 'g-004',
    name: 'Família Silveira & Amigos',
    adultsCount: 8,
    childrenCount: 4,
    checkIn: '2026-08-22',
    checkOut: '2026-08-23',
    roomNumber: 'Chalés 05 e 06',
    guestType: 'familia',
    status: 'reservado'
  },
  {
    id: 'g-005',
    name: 'Excursão Ecoturismo Mantiqueira',
    adultsCount: 22,
    childrenCount: 0,
    checkIn: '2026-08-21',
    checkOut: '2026-08-23',
    roomNumber: 'Bloco B (Apts 201-211)',
    guestType: 'grupo',
    status: 'hospedado'
  },
  {
    id: 'g-006',
    name: 'Hóspedes Individuais e Casais Diversos',
    adultsCount: 8,
    childrenCount: 2,
    checkIn: '2026-08-22',
    checkOut: '2026-08-24',
    roomNumber: 'Suítes Rústicas 07-11',
    guestType: 'individual',
    status: 'reservado'
  }
];

export const SEED_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-01',
    name: 'Distribuidora Alimentos da Serra Ltda',
    tradingName: 'Serra Alimentos',
    phone: '(19) 99876-1122',
    email: 'pedidos@serraalimentos.com.br',
    categories: ['carnes_aves', 'peixes_frutos_mar', 'graos_cereais'],
    deliveryLeadTimeDays: 2,
    minOrderValue: 400.00,
    paymentTerms: '21 dias faturado',
    rating: 4.8,
    notes: 'Excelente pontualidade nas carnes bovinas e de aves',
    isDemo: true
  },
  {
    id: 'sup-02',
    name: 'Frigorífico Boi Gordo & Cortes Especiais',
    tradingName: 'Boi Gordo Carnes',
    phone: '(19) 98711-4433',
    email: 'vendas@frigorificoboigordo.com.br',
    categories: ['carnes_aves'],
    deliveryLeadTimeDays: 1,
    minOrderValue: 500.00,
    paymentTerms: '14 dias ou PIX com 3% desc.',
    rating: 4.6,
    notes: 'Carnes maturadas e cortes padronizados para porcionamento',
    isDemo: true
  },
  {
    id: 'sup-03',
    name: 'Horta Orgânica do Vale & Produtores Locais',
    tradingName: 'Horta do Vale',
    phone: '(19) 99122-8877',
    email: 'contato@hortadovale.agr.br',
    categories: ['hortifruti'],
    deliveryLeadTimeDays: 1,
    minOrderValue: 150.00,
    paymentTerms: 'Semanal na entrega',
    rating: 4.9,
    notes: 'Folhas colhidas no dia, altíssimo frescor e menor perda',
    isDemo: true
  },
  {
    id: 'sup-04',
    name: 'Laticínios Fazenda Velha & Derivados',
    tradingName: 'Laticínios Velha Fazenda',
    phone: '(35) 99234-5566',
    email: 'comercial@velhafazenda.com.br',
    categories: ['laticinios_frios', 'padaria_confeitaria'],
    deliveryLeadTimeDays: 2,
    minOrderValue: 250.00,
    paymentTerms: '28 dias',
    rating: 4.7,
    notes: 'Queijo coalho, queijo minas curado e manteiga artesanal',
    isDemo: true
  },
  {
    id: 'sup-05',
    name: 'Atacadão Regional Mantiqueira',
    tradingName: 'Atacadão da Mantiqueira',
    phone: '(19) 3890-5000',
    email: 'televendas@atacadaomantiqueira.com.br',
    categories: ['graos_cereais', 'temperos_molhos', 'bebidas', 'outros'],
    deliveryLeadTimeDays: 3,
    minOrderValue: 600.00,
    paymentTerms: 'Boleto 30 dias',
    rating: 4.3,
    notes: 'Bom preço para volumes grandes de secos e molhos',
    isDemo: true
  }
];

export const SEED_INGREDIENTS: Ingredient[] = [
  {
    id: 'ing-01',
    code: 'CAR-01',
    name: 'Carne Bovina (Contra-filé / Carne de Sol)',
    category: 'carnes_aves',
    unit: 'kg',
    currentStock: 1.5, // Estoque propositalmente baixo para demonstrar IA
    minStock: 3.0,
    safetyStock: 2.0,
    maxStock: 25.0,
    currentPrice: 38.50,
    avgPrice: 37.80,
    yieldFactor: 0.85, // 85% utilizável (15% limpeza de gordura e aparas)
    expirationDate: '2026-08-28',
    defaultSupplierId: 'sup-01',
    packageSize: 5,
    isDemo: true
  },
  {
    id: 'ing-02',
    code: 'AVE-01',
    name: 'Peito de Frango Resfriado (Filé)',
    category: 'carnes_aves',
    unit: 'kg',
    currentStock: 7.0, // Suficiente para o sábado
    minStock: 4.0,
    safetyStock: 3.0,
    maxStock: 30.0,
    currentPrice: 17.80,
    avgPrice: 18.20,
    yieldFactor: 0.90, // 90% utilizável
    expirationDate: '2026-08-26',
    defaultSupplierId: 'sup-01',
    packageSize: 2,
    isDemo: true
  },
  {
    id: 'ing-03',
    code: 'PXI-01',
    name: 'Filé de Truta / Tilápia Fresca',
    category: 'peixes_frutos_mar',
    unit: 'kg',
    currentStock: 1.2, // Baixo
    minStock: 2.5,
    safetyStock: 1.5,
    maxStock: 15.0,
    currentPrice: 34.00,
    avgPrice: 33.50,
    yieldFactor: 0.92,
    expirationDate: '2026-08-25',
    defaultSupplierId: 'sup-01',
    packageSize: 2,
    isDemo: true
  },
  {
    id: 'ing-04',
    code: 'GRO-01',
    name: 'Arroz Tipo 1 Selecionado',
    category: 'graos_cereais',
    unit: 'kg',
    currentStock: 18.0,
    minStock: 10.0,
    safetyStock: 5.0,
    maxStock: 60.0,
    currentPrice: 6.20,
    avgPrice: 5.95,
    yieldFactor: 1.0, // Arroz cru rende ~2.4x na cocção
    expirationDate: '2026-12-30',
    defaultSupplierId: 'sup-05',
    packageSize: 5,
    isDemo: true
  },
  {
    id: 'ing-05',
    code: 'GRO-02',
    name: 'Feijão Carioca da Fazenda',
    category: 'graos_cereais',
    unit: 'kg',
    currentStock: 12.0,
    minStock: 8.0,
    safetyStock: 4.0,
    maxStock: 40.0,
    currentPrice: 8.40,
    avgPrice: 8.10,
    yieldFactor: 1.0,
    expirationDate: '2026-11-20',
    defaultSupplierId: 'sup-05',
    packageSize: 1,
    isDemo: true
  },
  {
    id: 'ing-06',
    code: 'HOR-01',
    name: 'Mix de Folhas Nobres Orgânicas',
    category: 'hortifruti',
    unit: 'kg',
    currentStock: 2.0,
    minStock: 3.0,
    safetyStock: 2.0,
    maxStock: 10.0,
    currentPrice: 14.50,
    avgPrice: 14.00,
    yieldFactor: 0.88,
    expirationDate: '2026-08-24',
    defaultSupplierId: 'sup-03',
    packageSize: 1,
    isDemo: true
  },
  {
    id: 'ing-07',
    code: 'LAT-01',
    name: 'Queijo Coalho Artesanal',
    category: 'laticinios_frios',
    unit: 'kg',
    currentStock: 3.5,
    minStock: 2.0,
    safetyStock: 1.5,
    maxStock: 15.0,
    currentPrice: 42.00,
    avgPrice: 41.50,
    yieldFactor: 0.98,
    expirationDate: '2026-09-15',
    defaultSupplierId: 'sup-04',
    packageSize: 1,
    isDemo: true
  },
  {
    id: 'ing-08',
    code: 'LAT-02',
    name: 'Ovos Caipiras da Região',
    category: 'laticinios_frios',
    unit: 'dz',
    currentStock: 10.0, // 120 ovos
    minStock: 12.0,
    safetyStock: 6.0,
    maxStock: 40.0,
    currentPrice: 12.50,
    avgPrice: 12.00,
    yieldFactor: 0.95,
    expirationDate: '2026-09-05',
    defaultSupplierId: 'sup-03',
    packageSize: 3,
    isDemo: true
  },
  {
    id: 'ing-09',
    code: 'PAD-01',
    name: 'Pão Francês & Artesanal Assado',
    category: 'padaria_confeitaria',
    unit: 'un',
    currentStock: 40.0,
    minStock: 80.0,
    safetyStock: 50.0,
    maxStock: 300.0,
    currentPrice: 0.85,
    avgPrice: 0.82,
    yieldFactor: 1.0,
    expirationDate: '2026-08-23',
    defaultSupplierId: 'sup-04',
    packageSize: 50,
    isDemo: true
  },
  {
    id: 'ing-10',
    code: 'BEB-01',
    name: 'Café Especial Grão Torrado Fazenda',
    category: 'bebidas',
    unit: 'kg',
    currentStock: 6.0,
    minStock: 4.0,
    safetyStock: 2.0,
    maxStock: 20.0,
    currentPrice: 48.00,
    avgPrice: 46.50,
    yieldFactor: 1.0,
    expirationDate: '2027-02-10',
    defaultSupplierId: 'sup-04',
    packageSize: 1,
    isDemo: true
  },
  {
    id: 'ing-11',
    code: 'LAT-03',
    name: 'Leite Integral Tipo A da Fazenda',
    category: 'laticinios_frios',
    unit: 'l',
    currentStock: 15.0,
    minStock: 20.0,
    safetyStock: 10.0,
    maxStock: 60.0,
    currentPrice: 5.40,
    avgPrice: 5.20,
    yieldFactor: 1.0,
    expirationDate: '2026-08-27',
    defaultSupplierId: 'sup-04',
    packageSize: 12,
    isDemo: true
  },
  {
    id: 'ing-12',
    code: 'HOR-02',
    name: 'Frutas da Estação (Mamão, Melão, Melancia, Banana)',
    category: 'hortifruti',
    unit: 'kg',
    currentStock: 14.0,
    minStock: 12.0,
    safetyStock: 8.0,
    maxStock: 40.0,
    currentPrice: 7.90,
    avgPrice: 7.60,
    yieldFactor: 0.75, // Cascas e sementes
    expirationDate: '2026-08-25',
    defaultSupplierId: 'sup-03',
    packageSize: 5,
    isDemo: true
  },
  {
    id: 'ing-13',
    code: 'LAT-04',
    name: 'Leite Condensado Moça / Piracanjuba',
    category: 'laticinios_frios',
    unit: 'un',
    currentStock: 8.0,
    minStock: 6.0,
    safetyStock: 4.0,
    maxStock: 24.0,
    currentPrice: 6.80,
    avgPrice: 6.50,
    yieldFactor: 1.0,
    expirationDate: '2027-01-15',
    defaultSupplierId: 'sup-05',
    packageSize: 6,
    isDemo: true
  }
];

export const SEED_SUPPLIER_PRICES: SupplierPriceRecord[] = [
  {
    id: 'sp-01',
    supplierId: 'sup-01',
    supplierName: 'Distribuidora Alimentos da Serra',
    ingredientId: 'ing-01',
    ingredientName: 'Carne Bovina (Contra-filé / Carne de Sol)',
    price: 38.50,
    unit: 'kg',
    date: '2026-08-15',
    packageDescription: 'Pacote a vácuo 5kg'
  },
  {
    id: 'sp-02',
    supplierId: 'sup-02',
    supplierName: 'Frigorífico Boi Gordo',
    ingredientId: 'ing-01',
    ingredientName: 'Carne Bovina (Contra-filé / Carne de Sol)',
    price: 36.90, // Mais barato!
    unit: 'kg',
    date: '2026-08-18',
    packageDescription: 'Peça limpa 4-6kg'
  },
  {
    id: 'sp-03',
    supplierId: 'sup-01',
    supplierName: 'Distribuidora Alimentos da Serra',
    ingredientId: 'ing-02',
    ingredientName: 'Peito de Frango Resfriado (Filé)',
    price: 17.80, // Mais barato!
    unit: 'kg',
    date: '2026-08-16',
    packageDescription: 'Bandeja 2kg'
  },
  {
    id: 'sp-04',
    supplierId: 'sup-02',
    supplierName: 'Frigorífico Boi Gordo',
    ingredientId: 'ing-02',
    ingredientName: 'Peito de Frango Resfriado (Filé)',
    price: 18.90,
    unit: 'kg',
    date: '2026-08-17',
    packageDescription: 'Caixa 10kg'
  },
  {
    id: 'sp-05',
    supplierId: 'sup-05',
    supplierName: 'Atacadão Regional Mantiqueira',
    ingredientId: 'ing-02',
    ingredientName: 'Peito de Frango Resfriado (Filé)',
    price: 19.20,
    unit: 'kg',
    date: '2026-08-14',
    packageDescription: 'Congelado I.Q.F. 2kg'
  }
];

export const SEED_RECIPES: RecipeCard[] = [
  {
    id: 'rec-01',
    code: 'PRT-01',
    name: 'Frango Grelhado com Ervas da Horta',
    category: 'proteina',
    portions: 1,
    prepTimeMinutes: 20,
    instructions: 'Grelhar o filé temperado com alho e alecrim até dourar de ambos os lados.',
    ingredients: [
      {
        ingredientId: 'ing-02',
        grossQuantity: 0.22, // 220g bruto para 200g líquido
        netQuantity: 0.20,
        unit: 'kg',
        unitCost: 17.80,
        calculatedCost: 3.92
      }
    ],
    indirectCosts: {
      laborCostPerPortion: 2.80,
      gasEnergyPerPortion: 1.20,
      packagingPerPortion: 0.50,
      indirectExpensesRate: 0.10
    },
    directCostTotal: 3.92,
    indirectCostTotal: 4.89,
    totalCostPerPortion: 8.81,
    suggestedMinPrice: 22.00,
    suggestedIdealPrice: 28.90,
    suggestedPremiumPrice: 34.90,
    currentSellingPrice: 29.90,
    targetMarginPercent: 70,
    isDemo: true
  },
  {
    id: 'rec-02',
    code: 'PRT-02',
    name: 'Carne de Sol Acebolada com Queijo Coalho',
    category: 'proteina',
    portions: 1,
    prepTimeMinutes: 25,
    instructions: 'Dessalgar suavemente, selar na chapa quente e finalizar com cebola roxa e fatias de queijo coalho tostadas.',
    ingredients: [
      {
        ingredientId: 'ing-01',
        grossQuantity: 0.235, // 235g bruto para 200g líquido (fator de rendimento 0.85)
        netQuantity: 0.20,
        unit: 'kg',
        unitCost: 38.50,
        calculatedCost: 9.05
      },
      {
        ingredientId: 'ing-07',
        grossQuantity: 0.05,
        netQuantity: 0.05,
        unit: 'kg',
        unitCost: 42.00,
        calculatedCost: 2.10
      }
    ],
    indirectCosts: {
      laborCostPerPortion: 3.50,
      gasEnergyPerPortion: 1.50,
      packagingPerPortion: 0.50,
      indirectExpensesRate: 0.10
    },
    directCostTotal: 11.15,
    indirectCostTotal: 6.61,
    totalCostPerPortion: 17.76,
    suggestedMinPrice: 39.90,
    suggestedIdealPrice: 49.90,
    suggestedPremiumPrice: 59.90,
    currentSellingPrice: 49.90,
    targetMarginPercent: 64,
    isDemo: true
  },
  {
    id: 'rec-03',
    code: 'PRT-03',
    name: 'Truta da Mantiqueira Grelhada',
    category: 'proteina',
    portions: 1,
    prepTimeMinutes: 20,
    instructions: 'Selar a truta com azeite e amêndoas laminadas, servir com molho de manteiga e limão cravo.',
    ingredients: [
      {
        ingredientId: 'ing-03',
        grossQuantity: 0.20,
        netQuantity: 0.18,
        unit: 'kg',
        unitCost: 34.00,
        calculatedCost: 6.80
      }
    ],
    indirectCosts: {
      laborCostPerPortion: 3.20,
      gasEnergyPerPortion: 1.30,
      packagingPerPortion: 0.50,
      indirectExpensesRate: 0.10
    },
    directCostTotal: 6.80,
    indirectCostTotal: 5.68,
    totalCostPerPortion: 12.48,
    suggestedMinPrice: 32.00,
    suggestedIdealPrice: 42.00,
    suggestedPremiumPrice: 52.00,
    currentSellingPrice: 44.00,
    targetMarginPercent: 71,
    isDemo: true
  },
  {
    id: 'rec-04',
    code: 'ACP-01',
    name: 'Arroz Branco da Fazenda',
    category: 'acompanhamento',
    portions: 1,
    prepTimeMinutes: 25,
    instructions: 'Refogar com alho picado e cebola, cozinhar até soltinho.',
    ingredients: [
      {
        ingredientId: 'ing-04',
        grossQuantity: 0.07, // 70g cru rende ~150g cozido
        netQuantity: 0.07,
        unit: 'kg',
        unitCost: 6.20,
        calculatedCost: 0.43
      }
    ],
    indirectCosts: {
      laborCostPerPortion: 0.50,
      gasEnergyPerPortion: 0.40,
      packagingPerPortion: 0.10,
      indirectExpensesRate: 0.10
    },
    directCostTotal: 0.43,
    indirectCostTotal: 1.04,
    totalCostPerPortion: 1.47,
    suggestedMinPrice: 5.00,
    suggestedIdealPrice: 8.00,
    suggestedPremiumPrice: 12.00,
    currentSellingPrice: 8.00,
    targetMarginPercent: 81,
    isDemo: true
  },
  {
    id: 'rec-05',
    code: 'ACP-02',
    name: 'Feijão Tropeiro Mineiro',
    category: 'acompanhamento',
    portions: 1,
    prepTimeMinutes: 35,
    instructions: 'Feijão carioca al dente refogado com couve fresca, ovos caipiras e farinha de milho.',
    ingredients: [
      {
        ingredientId: 'ing-05',
        grossQuantity: 0.06,
        netQuantity: 0.06,
        unit: 'kg',
        unitCost: 8.40,
        calculatedCost: 0.50
      },
      {
        ingredientId: 'ing-08',
        grossQuantity: 0.04, // ~0.5 ovo
        netQuantity: 0.04,
        unit: 'dz',
        unitCost: 12.50,
        calculatedCost: 0.50
      }
    ],
    indirectCosts: {
      laborCostPerPortion: 1.00,
      gasEnergyPerPortion: 0.60,
      packagingPerPortion: 0.10,
      indirectExpensesRate: 0.10
    },
    directCostTotal: 1.00,
    indirectCostTotal: 1.80,
    totalCostPerPortion: 2.80,
    suggestedMinPrice: 9.00,
    suggestedIdealPrice: 14.00,
    suggestedPremiumPrice: 18.00,
    currentSellingPrice: 14.00,
    targetMarginPercent: 80,
    isDemo: true
  },
  {
    id: 'rec-06',
    code: 'ENT-01',
    name: 'Salada Tropical Orgânica',
    category: 'entrada',
    portions: 1,
    prepTimeMinutes: 15,
    instructions: 'Mix de folhas verdes, lascas de manga e queijo da fazenda.',
    ingredients: [
      {
        ingredientId: 'ing-06',
        grossQuantity: 0.09,
        netQuantity: 0.08,
        unit: 'kg',
        unitCost: 14.50,
        calculatedCost: 1.30
      }
    ],
    indirectCosts: {
      laborCostPerPortion: 0.80,
      gasEnergyPerPortion: 0.10,
      packagingPerPortion: 0.10,
      indirectExpensesRate: 0.05
    },
    directCostTotal: 1.30,
    indirectCostTotal: 1.06,
    totalCostPerPortion: 2.36,
    suggestedMinPrice: 8.00,
    suggestedIdealPrice: 15.00,
    suggestedPremiumPrice: 20.00,
    currentSellingPrice: 16.00,
    targetMarginPercent: 85,
    isDemo: true
  },
  {
    id: 'rec-07',
    code: 'SOB-01',
    name: 'Pudim de Leite Condensado Colonial',
    category: 'sobremesa',
    portions: 1,
    prepTimeMinutes: 50,
    instructions: 'Pudim clássico com calda de caramelo dourado sem furinhos.',
    ingredients: [
      {
        ingredientId: 'ing-13',
        grossQuantity: 0.12, // 1/8 de lata por porção
        netQuantity: 0.12,
        unit: 'un',
        unitCost: 6.80,
        calculatedCost: 0.82
      },
      {
        ingredientId: 'ing-11',
        grossQuantity: 0.05,
        netQuantity: 0.05,
        unit: 'l',
        unitCost: 5.40,
        calculatedCost: 0.27
      },
      {
        ingredientId: 'ing-08',
        grossQuantity: 0.04,
        netQuantity: 0.04,
        unit: 'dz',
        unitCost: 12.50,
        calculatedCost: 0.50
      }
    ],
    indirectCosts: {
      laborCostPerPortion: 1.20,
      gasEnergyPerPortion: 0.80,
      packagingPerPortion: 0.20,
      indirectExpensesRate: 0.10
    },
    directCostTotal: 1.59,
    indirectCostTotal: 2.36,
    totalCostPerPortion: 3.95,
    suggestedMinPrice: 10.00,
    suggestedIdealPrice: 16.00,
    suggestedPremiumPrice: 22.00,
    currentSellingPrice: 16.00,
    targetMarginPercent: 75,
    isDemo: true
  },
  {
    id: 'rec-tg-01',
    code: 'TG-01',
    name: 'Isca de Peixe Frito com Batata Frita & Tártaro',
    category: 'tira_gosto_porcao',
    portions: 1, // Porção generosa para 2 a 3 pessoas (450g)
    prepTimeMinutes: 18,
    instructions: 'Iscas de tilápia fresca empanadas em farinha especial crocante, servidas com batata frita rústica, gomos de limão taiti e molho tártaro artesanal.',
    ingredients: [
      {
        ingredientId: 'ing-03', // Peixe / Truta / Tilápia
        grossQuantity: 0.35,
        netQuantity: 0.30,
        unit: 'kg',
        unitCost: 34.00,
        calculatedCost: 11.90
      },
      {
        ingredientId: 'ing-06', // Legumes / Batata / Acompanhamentos
        grossQuantity: 0.25,
        netQuantity: 0.25,
        unit: 'kg',
        unitCost: 11.60,
        calculatedCost: 2.90
      }
    ],
    indirectCosts: {
      laborCostPerPortion: 2.00,
      gasEnergyPerPortion: 1.00,
      packagingPerPortion: 0.40,
      indirectExpensesRate: 0.05
    },
    directCostTotal: 14.80,
    indirectCostTotal: 3.40,
    totalCostPerPortion: 18.20,
    suggestedMinPrice: 48.00,
    suggestedIdealPrice: 65.00,
    suggestedPremiumPrice: 79.00,
    currentSellingPrice: 65.00,
    targetMarginPercent: 72,
    isDemo: true
  },
  {
    id: 'rec-tg-02',
    code: 'TG-02',
    name: 'Porção de Pasteizinhos da Fazenda (10 un)',
    category: 'tira_gosto_porcao',
    portions: 1, // Porção de 10 pastéis (5 queijo canastra e 5 carne seca desfiada)
    prepTimeMinutes: 15,
    instructions: 'Massa caseira fininha e crocante, recheada com queijo canastra artesanal e carne seca desfiada na manteiga de garrafa.',
    ingredients: [
      {
        ingredientId: 'ing-07', // Queijo
        grossQuantity: 0.15,
        netQuantity: 0.15,
        unit: 'kg',
        unitCost: 42.00,
        calculatedCost: 6.30
      },
      {
        ingredientId: 'ing-01', // Carne
        grossQuantity: 0.06,
        netQuantity: 0.06,
        unit: 'kg',
        unitCost: 38.50,
        calculatedCost: 2.31
      }
    ],
    indirectCosts: {
      laborCostPerPortion: 1.80,
      gasEnergyPerPortion: 0.80,
      packagingPerPortion: 0.40,
      indirectExpensesRate: 0.05
    },
    directCostTotal: 8.61,
    indirectCostTotal: 3.00,
    totalCostPerPortion: 11.61,
    suggestedMinPrice: 32.00,
    suggestedIdealPrice: 42.00,
    suggestedPremiumPrice: 52.00,
    currentSellingPrice: 42.00,
    targetMarginPercent: 72,
    isDemo: true
  },
  {
    id: 'rec-tg-03',
    code: 'TG-03',
    name: 'Torresmo de Rolo com Mandioca na Manteiga',
    category: 'tira_gosto_porcao',
    portions: 1, // Porção de 400g
    prepTimeMinutes: 20,
    instructions: 'Barriga suína crocante e pururucada, acompanhada de mandioca cozida e passada na manteiga de garrafa com cebolinha.',
    ingredients: [
      {
        ingredientId: 'ing-05', // Toucinho / Carnes
        grossQuantity: 0.28,
        netQuantity: 0.25,
        unit: 'kg',
        unitCost: 28.00,
        calculatedCost: 7.84
      },
      {
        ingredientId: 'ing-06', // Mandioca / Hortifruti
        grossQuantity: 0.25,
        netQuantity: 0.20,
        unit: 'kg',
        unitCost: 11.60,
        calculatedCost: 2.90
      }
    ],
    indirectCosts: {
      laborCostPerPortion: 1.80,
      gasEnergyPerPortion: 1.20,
      packagingPerPortion: 0.40,
      indirectExpensesRate: 0.05
    },
    directCostTotal: 10.74,
    indirectCostTotal: 3.40,
    totalCostPerPortion: 14.14,
    suggestedMinPrice: 38.00,
    suggestedIdealPrice: 48.00,
    suggestedPremiumPrice: 58.00,
    currentSellingPrice: 48.00,
    targetMarginPercent: 71,
    isDemo: true
  }
];

export const SEED_MENUS: Menu[] = [
  {
    id: 'menu-01',
    name: 'Almoço Especial de Sábado na Fazenda (Buffet Livre)',
    description: 'Buffet livre completo servido aos sábados com as especialidades da casa incluso no preço único por hóspede.',
    mealType: 'almoco',
    seasonOrPeriod: 'fim_de_semana',
    status: 'ativo',
    directSalePrice: 68.00,
    items: {
      entradas: [{ recipeId: 'rec-06', isHighlight: true, historicalPreferenceWeight: 0.80 }],
      proteinas: [
        { recipeId: 'rec-01', isHighlight: false, historicalPreferenceWeight: 0.48 },
        { recipeId: 'rec-02', isHighlight: true, historicalPreferenceWeight: 0.32 },
        { recipeId: 'rec-03', isHighlight: false, historicalPreferenceWeight: 0.20 }
      ],
      acompanhamentos: [
        { recipeId: 'rec-04', isHighlight: false, historicalPreferenceWeight: 0.95 },
        { recipeId: 'rec-05', isHighlight: true, historicalPreferenceWeight: 0.85 }
      ],
      sobremesas: [
        { recipeId: 'rec-07', isHighlight: true, historicalPreferenceWeight: 0.70 }
      ],
      bebidas: [],
      tiraGostos: [
        { recipeId: 'rec-tg-01', isHighlight: true, historicalPreferenceWeight: 0.35 },
        { recipeId: 'rec-tg-02', isHighlight: true, historicalPreferenceWeight: 0.40 },
        { recipeId: 'rec-tg-03', isHighlight: false, historicalPreferenceWeight: 0.25 }
      ]
    },
    isDemo: true
  },
  {
    id: 'menu-02',
    name: 'Café da Manhã Colonial Fazenda',
    description: 'Buffet colonial completo incluído na diária com repasse da hotelaria.',
    mealType: 'cafe',
    seasonOrPeriod: 'geral',
    status: 'ativo',
    directSalePrice: 30.00,
    items: {
      entradas: [],
      proteinas: [],
      acompanhamentos: [],
      sobremesas: [],
      bebidas: []
    },
    isDemo: true
  },
  {
    id: 'menu-03',
    name: 'Jantar Rústico à Luz de Velas',
    description: 'Pratos aconchegantes com opções leves e fondues/grelhados.',
    mealType: 'jantar',
    seasonOrPeriod: 'fim_de_semana',
    status: 'ativo',
    directSalePrice: 70.00,
    items: {
      entradas: [{ recipeId: 'rec-06', isHighlight: false, historicalPreferenceWeight: 0.60 }],
      proteinas: [
        { recipeId: 'rec-02', isHighlight: true, historicalPreferenceWeight: 0.55 },
        { recipeId: 'rec-01', isHighlight: false, historicalPreferenceWeight: 0.45 }
      ],
      acompanhamentos: [
        { recipeId: 'rec-04', isHighlight: false, historicalPreferenceWeight: 0.90 }
      ],
      sobremesas: [
        { recipeId: 'rec-07', isHighlight: true, historicalPreferenceWeight: 0.70 }
      ],
      bebidas: []
    },
    isDemo: true
  }
];

export const SEED_MEAL_PLANS: MealPlan[] = [
  {
    id: 'mp-today-lunch',
    date: '2026-08-22', // Sábado modelo
    mealType: 'almoco',
    menuId: 'menu-01',
    menuName: 'Almoço Especial de Sábado na Fazenda',
    totalGuests: 80,
    adherenceRatePercent: 74, // Histórico de 74% no sábado
    estimatedMealsCount: 59,  // 80 * 0.74 = 59.2 -> 59
    status: 'planejado',
    dishEstimates: [
      {
        recipeId: 'rec-01',
        recipeName: 'Frango Grelhado com Ervas da Horta',
        category: 'proteina',
        estimatedPortions: 28, // 48% de 59
        confidenceLevel: 'alta',
        preferenceRate: 48
      },
      {
        recipeId: 'rec-02',
        recipeName: 'Carne de Sol Acebolada com Queijo Coalho',
        category: 'proteina',
        estimatedPortions: 19, // 32% de 59
        confidenceLevel: 'alta',
        preferenceRate: 32
      },
      {
        recipeId: 'rec-03',
        recipeName: 'Truta da Mantiqueira Grelhada',
        category: 'proteina',
        estimatedPortions: 12, // 20% de 59
        confidenceLevel: 'alta',
        preferenceRate: 20
      },
      {
        recipeId: 'rec-04',
        recipeName: 'Arroz Branco da Fazenda',
        category: 'acompanhamento',
        estimatedPortions: 56,
        confidenceLevel: 'alta',
        preferenceRate: 95
      },
      {
        recipeId: 'rec-05',
        recipeName: 'Feijão Tropeiro Mineiro',
        category: 'acompanhamento',
        estimatedPortions: 50,
        confidenceLevel: 'alta',
        preferenceRate: 85
      }
    ],
    productionRequirements: [
      {
        ingredientId: 'ing-02',
        ingredientName: 'Peito de Frango Resfriado (Filé)',
        unit: 'kg',
        requiredNetQty: 5.6,
        requiredGrossQty: 6.2,
        currentStock: 7.0,
        safetyBufferQty: 0.6,
        isSufficient: true,
        missingQty: 0,
        estimatedCost: 110.36
      },
      {
        ingredientId: 'ing-01',
        ingredientName: 'Carne Bovina (Contra-filé / Carne de Sol)',
        unit: 'kg',
        requiredNetQty: 3.8,
        requiredGrossQty: 4.5,
        currentStock: 1.5, // Insuficiente!
        safetyBufferQty: 0.5,
        isSufficient: false,
        missingQty: 3.5, // Precisa comprar!
        estimatedCost: 173.25
      },
      {
        ingredientId: 'ing-03',
        ingredientName: 'Filé de Truta / Tilápia Fresca',
        unit: 'kg',
        requiredNetQty: 2.16,
        requiredGrossQty: 2.35,
        currentStock: 1.2, // Insuficiente!
        safetyBufferQty: 0.3,
        isSufficient: false,
        missingQty: 1.45,
        estimatedCost: 79.90
      },
      {
        ingredientId: 'ing-04',
        ingredientName: 'Arroz Tipo 1 Selecionado',
        unit: 'kg',
        requiredNetQty: 3.92,
        requiredGrossQty: 3.92,
        currentStock: 18.0,
        safetyBufferQty: 0.4,
        isSufficient: true,
        missingQty: 0,
        estimatedCost: 24.30
      }
    ],
    financials: {
      estimatedRevenue: 3835.00, // 59 * R$ 65
      estimatedCost: 1120.50,
      estimatedProfit: 2714.50,
      estimatedMarginPercent: 70.8
    },
    aiRecommendations: [
      'Para sábado com 80 hóspedes, a previsão baseada nos últimos 12 sábados indica 59 refeições no almoço (adesão de 74%).',
      '⚠️ O estoque atual de Carne Bovina (1,5 kg) é insuficiente para a demanda projetada (4,5 kg brutos). Recomendada compra de 3,5 kg.',
      '💡 O Fornecedor "Frigorífico Boi Gordo" está com menor cotação de Contra-filé (R$ 36,90 vs R$ 38,50 da Serra Alimentos), gerando economia de R$ 5,60 nesta ordem.',
      '🟢 Nível de confiança da previsão: ALTA (histórico robusto de fins de semana).'
    ],
    isDemo: true
  }
];

export const SEED_WASTE_RECORDS: WasteRecord[] = [
  {
    id: 'wst-01',
    date: '2026-08-16',
    ingredientId: 'ing-04',
    itemName: 'Arroz Branco Cozido (Sobra de Buffet)',
    quantity: 1.8,
    unit: 'kg',
    totalCost: 11.16,
    reason: 'sobra_buffet',
    mealType: 'almoco',
    dayOfWeek: 'Domingo',
    notes: 'Excesso de produção na bancada no final do almoço de domingo.',
    isDemo: true
  },
  {
    id: 'wst-02',
    date: '2026-08-09',
    ingredientId: 'ing-04',
    itemName: 'Arroz Branco Cozido (Sobra de Buffet)',
    quantity: 2.1,
    unit: 'kg',
    totalCost: 13.02,
    reason: 'sobra_buffet',
    mealType: 'almoco',
    dayOfWeek: 'Domingo',
    notes: 'Padrão recorrente de sobra de arroz aos domingos detectado pela IA.',
    isDemo: true
  },
  {
    id: 'wst-03',
    date: '2026-08-18',
    ingredientId: 'ing-06',
    itemName: 'Mix de Folhas (Validade / Murcha)',
    quantity: 0.6,
    unit: 'kg',
    totalCost: 8.70,
    reason: 'validade',
    mealType: 'almoco',
    dayOfWeek: 'Terça-feira',
    notes: 'Folhas não utilizadas da remessa anterior.',
    isDemo: true
  }
];

export const SEED_FORECAST_FEEDBACK: ForecastFeedback[] = [
  {
    id: 'fb-01',
    mealPlanId: 'mp-past-01',
    date: '2026-08-15',
    mealType: 'almoco',
    predictedCount: 52,
    actualCount: 55,
    difference: 3,
    feedbackType: 'acertou',
    managerNotes: 'Previsão muito precisa, margem de variação de apenas 3 refeições.'
  },
  {
    id: 'fb-02',
    mealPlanId: 'mp-past-02',
    date: '2026-08-08',
    mealType: 'almoco',
    predictedCount: 60,
    actualCount: 58,
    difference: -2,
    feedbackType: 'acertou',
    managerNotes: 'Excelente planejamento de produção, sobra mínima.'
  }
];

export const SEED_MOVEMENTS: InventoryMovement[] = [
  {
    id: 'mov-01',
    date: '2026-08-20',
    ingredientId: 'ing-02',
    ingredientName: 'Peito de Frango Resfriado (Filé)',
    type: 'entrada',
    quantity: 10,
    unit: 'kg',
    unitPrice: 17.80,
    totalValue: 178.00,
    reason: 'Compra NF 4529 - Serra Alimentos',
    userId: 'u-admin',
    userName: 'Carlos Mendes (Admin)',
    isDemo: true
  },
  {
    id: 'mov-02',
    date: '2026-08-21',
    ingredientId: 'ing-01',
    ingredientName: 'Carne Bovina (Contra-filé)',
    type: 'saida_producao',
    quantity: 3.5,
    unit: 'kg',
    unitPrice: 38.50,
    totalValue: 134.75,
    reason: 'Produção Jantar de Sexta',
    userId: 'u-chef',
    userName: 'Chef Rogério (Cozinha)',
    isDemo: true
  }
];
