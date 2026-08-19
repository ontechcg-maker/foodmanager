export type UserRole = 'admin' | 'gerente' | 'cozinha' | 'estoque' | 'financeiro' | 'consulta';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export type GuestType = 'individual' | 'familia' | 'grupo' | 'evento';

export interface Guest {
  id: string;
  name: string;
  document?: string;
  phone?: string;
  email?: string;
  adultsCount: number;
  childrenCount: number;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  roomNumber: string;
  guestType: GuestType;
  dietaryRestrictions?: string[];
  notes?: string;
  status: 'reservado' | 'hospedado' | 'finalizado' | 'cancelado';
}

export interface DailyOccupancy {
  date: string;
  totalGuests: number;
  adults: number;
  children: number;
  checkInsCount: number;
  checkOutsCount: number;
  occupancyRatePercent: number;
}

export type UnitOfMeasure = 'kg' | 'g' | 'l' | 'ml' | 'un' | 'cx' | 'pct' | 'dz';

export type IngredientCategory = 
  | 'carnes_aves' 
  | 'peixes_frutos_mar' 
  | 'hortifruti' 
  | 'laticinios_frios' 
  | 'graos_cereais' 
  | 'padaria_confeitaria' 
  | 'temperos_molhos' 
  | 'bebidas' 
  | 'outros';

export interface Ingredient {
  id: string;
  code: string;
  name: string;
  category: IngredientCategory;
  unit: UnitOfMeasure;
  currentStock: number;
  minStock: number;
  safetyStock: number;
  maxStock: number;
  currentPrice: number; // Preço atual por unidade
  avgPrice: number; // Preço médio ponderado
  yieldFactor: number; // 0.85 = 85% utilizável (15% perda na limpeza)
  expirationDate?: string;
  defaultSupplierId?: string;
  packageSize?: number; // Ex: pacote de 5kg ou fardo de 12
  isDemo?: boolean;
}

export interface RecipeIngredient {
  ingredientId: string;
  grossQuantity: number; // Quantidade bruta necessária
  netQuantity: number; // Quantidade líquida utilizada
  unit: UnitOfMeasure;
  unitCost: number; // Custo unitário no momento
  calculatedCost: number; // (grossQuantity * unitCost)
}

export interface IndirectCostConfig {
  laborCostPerPortion: number; // Mão de obra rateada
  gasEnergyPerPortion: number; // Gás e energia
  packagingPerPortion: number; // Embalagem / descartáveis
  indirectExpensesRate: number; // % sobre custo direto
}

export interface RecipeCard {
  id: string;
  code: string;
  name: string;
  category: 'entrada' | 'proteina' | 'acompanhamento' | 'sobremesa' | 'bebida' | 'cafe_item' | 'tira_gosto_porcao';
  portions: number; // Rendimento em porções da receita base
  prepTimeMinutes: number;
  instructions?: string;
  ingredients: RecipeIngredient[];
  indirectCosts: IndirectCostConfig;
  directCostTotal: number;
  indirectCostTotal: number;
  totalCostPerPortion: number;
  suggestedMinPrice: number;
  suggestedIdealPrice: number;
  suggestedPremiumPrice: number;
  currentSellingPrice: number;
  targetMarginPercent: number;
  photoUrl?: string;
  isDemo?: boolean;
}

export type MealType = 'cafe' | 'almoco' | 'jantar' | 'evento' | 'outro';

export interface MenuItemRef {
  recipeId: string;
  isHighlight?: boolean;
  historicalPreferenceWeight?: number; // Ex: 0.45 = 45% dos hóspedes escolhem
}

export interface Menu {
  id: string;
  name: string;
  description: string;
  mealType: MealType;
  seasonOrPeriod: 'geral' | 'alta_temporada' | 'baixa_temporada' | 'fim_de_semana' | 'feriado' | 'especial';
  status: 'ativo' | 'inativo' | 'rascunho';
  directSalePrice?: number; // Preço do buffet / prato fechado se aplicável
  items: {
    entradas: MenuItemRef[];
    proteinas: MenuItemRef[];
    acompanhamentos: MenuItemRef[];
    sobremesas: MenuItemRef[];
    bebidas: MenuItemRef[];
    tiraGostos?: MenuItemRef[];
  };
  isDemo?: boolean;
}

export interface DishDemandEstimate {
  recipeId: string;
  recipeName: string;
  category: string;
  estimatedPortions: number;
  confidenceLevel: 'alta' | 'media' | 'baixa';
  preferenceRate: number; // %
}

export interface ProductionRequirement {
  ingredientId: string;
  ingredientName: string;
  unit: UnitOfMeasure;
  requiredNetQty: number;
  requiredGrossQty: number;
  currentStock: number;
  safetyBufferQty: number;
  isSufficient: boolean;
  missingQty: number;
  estimatedCost: number;
}

export interface MealPlan {
  id: string;
  date: string; // YYYY-MM-DD
  mealType: MealType;
  menuId: string;
  menuName: string;
  totalGuests: number;
  adherenceRatePercent: number; // Ex: 74% de adesão
  estimatedMealsCount: number; // 80 * 0.74 = 59
  status: 'planejado' | 'em_producao' | 'concluido' | 'cancelado';
  dishEstimates: DishDemandEstimate[];
  productionRequirements: ProductionRequirement[];
  financials: {
    estimatedRevenue: number;
    estimatedCost: number;
    estimatedProfit: number;
    estimatedMarginPercent: number;
  };
  aiRecommendations: string[];
  actualMealsServed?: number;
  actualRevenue?: number;
  actualCost?: number;
  notes?: string;
  isDemo?: boolean;
}

export type MovementType = 'entrada' | 'saida_producao' | 'perda' | 'desperdicio' | 'ajuste';

export interface InventoryMovement {
  id: string;
  date: string;
  ingredientId: string;
  ingredientName: string;
  type: MovementType;
  quantity: number;
  unit: UnitOfMeasure;
  unitPrice: number;
  totalValue: number;
  reason?: string;
  userId: string;
  userName: string;
  isDemo?: boolean;
}

export interface Supplier {
  id: string;
  name: string;
  tradingName?: string;
  cnpj?: string;
  phone: string;
  email?: string;
  categories: IngredientCategory[];
  deliveryLeadTimeDays: number;
  minOrderValue: number;
  paymentTerms: string;
  rating: number; // 1 a 5
  notes?: string;
  isDemo?: boolean;
}

export interface SupplierPriceRecord {
  id: string;
  supplierId: string;
  supplierName: string;
  ingredientId: string;
  ingredientName: string;
  price: number;
  unit: UnitOfMeasure;
  date: string;
  packageDescription?: string;
}

export interface PurchaseItem {
  ingredientId: string;
  ingredientName: string;
  unit: UnitOfMeasure;
  quantityNeeded: number;
  quantityToOrder: number; // Arredondado p/ embalagem mínima
  suggestedSupplierId: string;
  suggestedSupplierName: string;
  unitPrice: number;
  totalPrice: number;
  status: 'pendente' | 'comprado' | 'recebido';
}

export interface PurchaseOrder {
  id: string;
  code: string;
  date: string;
  supplierId?: string;
  supplierName?: string;
  supplierPhone?: string;
  items: PurchaseItem[];
  totalAmount: number;
  status: 'rascunho' | 'aprovado' | 'enviado' | 'recebido' | 'cancelado';
  generatedByMealPlanId?: string;
  notes?: string;
  isDemo?: boolean;
}

export type WasteReason = 'pre_preparo' | 'sobra_buffet' | 'validade' | 'rejeicao_cliente' | 'queima_erro' | 'outro';

export interface WasteRecord {
  id: string;
  date: string;
  ingredientId?: string;
  recipeId?: string;
  itemName: string;
  quantity: number;
  unit: UnitOfMeasure;
  totalCost: number;
  reason: WasteReason;
  mealType?: MealType;
  dayOfWeek: string;
  notes?: string;
  isDemo?: boolean;
}

export interface ForecastFeedback {
  id: string;
  mealPlanId: string;
  date: string;
  mealType: MealType;
  predictedCount: number;
  actualCount: number;
  difference: number;
  feedbackType: 'acertou' | 'produziu_mais' | 'produziu_menos' | 'compra_excessiva' | 'compra_insuficiente' | 'ajustado_manual';
  managerNotes?: string;
}

export interface MenuEngineeringItem {
  recipeId: string;
  recipeName: string;
  salesCount: number;
  popularityRatePercent: number;
  costPerPortion: number;
  sellingPrice: number;
  marginContribution: number;
  marginPercent: number;
  classification: 'estrela' | 'cavalo_de_batalha' | 'quebra_cabeca' | 'cao';
  recommendation: string;
}

export type LLMProvider = 'local' | 'gemini' | 'openrouter';

export interface LLMConfig {
  provider: LLMProvider;
  geminiApiKey?: string;
  geminiModel?: string; // ex: 'gemini-2.5-flash', 'gemini-1.5-pro', etc. ou custom
  openRouterApiKey?: string;
  openRouterModel?: string; // ex: 'anthropic/claude-3.7-sonnet', 'openai/gpt-4o', 'deepseek/deepseek-r1', etc.
  temperature?: number;
}

export type PMSProvider = 'totvs' | 'desbravador' | 'cloudbeds' | 'omnibees' | 'manual_json';

export interface PMSConfig {
  provider: PMSProvider;
  apiEndpoint?: string;
  apiToken?: string;
  hotelPropertyId?: string;
  lastSyncTimestamp?: string;
  autoSyncEnabled?: boolean;
}

export interface SupabaseConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  autoSync: boolean;
  lastSyncTimestamp?: string;
  syncStatus?: 'connected' | 'disconnected' | 'error' | 'syncing';
}

export interface SystemSettings {
  hotelName: string;
  restaurantName: string;
  breakfastTransferPerGuest: number; // R$ repasse do café por hóspede (ex: R$ 30,00)
  lunchFixedPricePerGuest: number; // R$ Preço único do Buffet de Almoço por hóspede (ex: R$ 68,00)
  dinnerFixedPricePerGuest: number; // R$ Preço único do Buffet de Jantar por hóspede (ex: R$ 55,00)
  appetizerOrderRatePercent: number; // % Estimativa de hóspedes que pedem tira-gostos/porções por dia (ex: 35%)
  targetMinMarginPercent: number; // Ex: 45%
  targetIdealMarginPercent: number; // Ex: 60%
  targetPremiumMarginPercent: number; // Ex: 75%
  defaultLunchAdherencePercent: number; // Ex: 70%
  defaultDinnerAdherencePercent: number; // Ex: 75%
  safetyStockMultiplier: number; // Ex: 1.10 (10% margem de segurança na produção)
  fixedCostsMonthly: number;
  laborCostRatePerHour: number;
  gasAndEnergyMonthlyEstimate: number;
  currency: string;
  enableAIAssistant: boolean;
  isOnboarded: boolean;
  llmConfig?: LLMConfig;
  pmsConfig?: PMSConfig;
  supabaseConfig?: SupabaseConfig;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: 'create' | 'update' | 'delete' | 'price_change' | 'stock_adjustment' | 'setting_change' | 'order_create' | 'demo_reset';
  entityType: 'ingredient' | 'recipe' | 'menu' | 'meal_plan' | 'inventory' | 'supplier' | 'purchase' | 'settings' | 'guest';
  entityId: string;
  entityName: string;
  previousValue?: string;
  newValue?: string;
  details?: string;
}

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  confidence?: 'alta' | 'media' | 'baixa';
  modelUsed?: string;
  contextData?: {
    type?: 'financial' | 'inventory' | 'forecast' | 'waste' | 'menu';
    metrics?: Record<string, string | number>;
    recommendationList?: string[];
  };
}
