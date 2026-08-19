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
  SystemSettings, 
  AuditLog, 
  PurchaseOrder,
  UserRole
} from '../types';

import { 
  INITIAL_SETTINGS, 
  SEED_GUESTS, 
  SEED_SUPPLIERS, 
  SEED_INGREDIENTS, 
  SEED_SUPPLIER_PRICES, 
  SEED_RECIPES, 
  SEED_MENUS, 
  SEED_MEAL_PLANS, 
  SEED_WASTE_RECORDS, 
  SEED_FORECAST_FEEDBACK, 
  SEED_MOVEMENTS 
} from './seedData';

const STORAGE_KEYS = {
  SETTINGS: 'fm_settings',
  GUESTS: 'fm_guests',
  INGREDIENTS: 'fm_ingredients',
  RECIPES: 'fm_recipes',
  MENUS: 'fm_menus',
  MEAL_PLANS: 'fm_meal_plans',
  SUPPLIERS: 'fm_suppliers',
  SUPPLIER_PRICES: 'fm_supplier_prices',
  PURCHASE_ORDERS: 'fm_purchase_orders',
  INVENTORY_MOVEMENTS: 'fm_inventory_movements',
  WASTE_RECORDS: 'fm_waste_records',
  FORECAST_FEEDBACK: 'fm_forecast_feedback',
  AUDIT_LOGS: 'fm_audit_logs',
  ACTIVE_ROLE: 'fm_active_role'
};

export class StorageService {
  private static get<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      if (!data) return defaultValue;
      return JSON.parse(data) as T;
    } catch (e) {
      console.error(`Erro ao ler ${key} do LocalStorage`, e);
      return defaultValue;
    }
  }

  private static set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Erro ao salvar ${key} no LocalStorage`, e);
    }
  }

  static getSettings(): SystemSettings {
    return this.get<SystemSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
  }

  static saveSettings(settings: SystemSettings): void {
    this.set(STORAGE_KEYS.SETTINGS, settings);
  }

  static getGuests(): Guest[] {
    return this.get<Guest[]>(STORAGE_KEYS.GUESTS, SEED_GUESTS);
  }

  static saveGuests(guests: Guest[]): void {
    this.set(STORAGE_KEYS.GUESTS, guests);
  }

  static getIngredients(): Ingredient[] {
    return this.get<Ingredient[]>(STORAGE_KEYS.INGREDIENTS, SEED_INGREDIENTS);
  }

  static saveIngredients(ingredients: Ingredient[]): void {
    this.set(STORAGE_KEYS.INGREDIENTS, ingredients);
  }

  static getRecipes(): RecipeCard[] {
    return this.get<RecipeCard[]>(STORAGE_KEYS.RECIPES, SEED_RECIPES);
  }

  static saveRecipes(recipes: RecipeCard[]): void {
    this.set(STORAGE_KEYS.RECIPES, recipes);
  }

  static getMenus(): Menu[] {
    return this.get<Menu[]>(STORAGE_KEYS.MENUS, SEED_MENUS);
  }

  static saveMenus(menus: Menu[]): void {
    this.set(STORAGE_KEYS.MENUS, menus);
  }

  static getMealPlans(): MealPlan[] {
    return this.get<MealPlan[]>(STORAGE_KEYS.MEAL_PLANS, SEED_MEAL_PLANS);
  }

  static saveMealPlans(plans: MealPlan[]): void {
    this.set(STORAGE_KEYS.MEAL_PLANS, plans);
  }

  static getSuppliers(): Supplier[] {
    return this.get<Supplier[]>(STORAGE_KEYS.SUPPLIERS, SEED_SUPPLIERS);
  }

  static saveSuppliers(suppliers: Supplier[]): void {
    this.set(STORAGE_KEYS.SUPPLIERS, suppliers);
  }

  static getSupplierPrices(): SupplierPriceRecord[] {
    return this.get<SupplierPriceRecord[]>(STORAGE_KEYS.SUPPLIER_PRICES, SEED_SUPPLIER_PRICES);
  }

  static saveSupplierPrices(prices: SupplierPriceRecord[]): void {
    this.set(STORAGE_KEYS.SUPPLIER_PRICES, prices);
  }

  static getPurchaseOrders(): PurchaseOrder[] {
    return this.get<PurchaseOrder[]>(STORAGE_KEYS.PURCHASE_ORDERS, []);
  }

  static savePurchaseOrders(orders: PurchaseOrder[]): void {
    this.set(STORAGE_KEYS.PURCHASE_ORDERS, orders);
  }

  static getInventoryMovements(): InventoryMovement[] {
    return this.get<InventoryMovement[]>(STORAGE_KEYS.INVENTORY_MOVEMENTS, SEED_MOVEMENTS);
  }

  static saveInventoryMovements(movements: InventoryMovement[]): void {
    this.set(STORAGE_KEYS.INVENTORY_MOVEMENTS, movements);
  }

  static getWasteRecords(): WasteRecord[] {
    return this.get<WasteRecord[]>(STORAGE_KEYS.WASTE_RECORDS, SEED_WASTE_RECORDS);
  }

  static saveWasteRecords(records: WasteRecord[]): void {
    this.set(STORAGE_KEYS.WASTE_RECORDS, records);
  }

  static getForecastFeedback(): ForecastFeedback[] {
    return this.get<ForecastFeedback[]>(STORAGE_KEYS.FORECAST_FEEDBACK, SEED_FORECAST_FEEDBACK);
  }

  static saveForecastFeedback(feedbacks: ForecastFeedback[]): void {
    this.set(STORAGE_KEYS.FORECAST_FEEDBACK, feedbacks);
  }

  static getAuditLogs(): AuditLog[] {
    return this.get<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, [
      {
        id: 'aud-01',
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
        userId: 'usr-admin',
        userName: 'Gestor Geral (Admin)',
        action: 'setting_change',
        entityType: 'settings',
        entityId: 'settings-root',
        entityName: 'Repasse Café da Manhã',
        previousValue: 'R$ 28,00',
        newValue: 'R$ 30,00',
        details: 'Reajuste do valor repassado pelo hotel por diária'
      }
    ]);
  }

  static saveAuditLogs(logs: AuditLog[]): void {
    this.set(STORAGE_KEYS.AUDIT_LOGS, logs);
  }

  static logAction(
    action: AuditLog['action'],
    entityType: AuditLog['entityType'],
    entityId: string,
    entityName: string,
    previousValue?: string,
    newValue?: string,
    details?: string,
    user: { id: string; name: string } = { id: 'usr-admin', name: 'Gestor (Admin)' }
  ): void {
    const logs = this.getAuditLogs();
    const newLog: AuditLog = {
      id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      userId: user.id,
      userName: user.name,
      action,
      entityType,
      entityId,
      entityName,
      previousValue,
      newValue,
      details
    };
    logs.unshift(newLog);
    // Limita aos últimos 200 registros de auditoria
    if (logs.length > 200) logs.pop();
    this.saveAuditLogs(logs);
  }

  static getActiveRole(): UserRole {
    return this.get<UserRole>(STORAGE_KEYS.ACTIVE_ROLE, 'admin');
  }

  static saveActiveRole(role: UserRole): void {
    this.set(STORAGE_KEYS.ACTIVE_ROLE, role);
  }

  static resetToSeedData(): void {
    this.saveSettings(INITIAL_SETTINGS);
    this.saveGuests(SEED_GUESTS);
    this.saveSuppliers(SEED_SUPPLIERS);
    this.saveIngredients(SEED_INGREDIENTS);
    this.saveSupplierPrices(SEED_SUPPLIER_PRICES);
    this.saveRecipes(SEED_RECIPES);
    this.saveMenus(SEED_MENUS);
    this.saveMealPlans(SEED_MEAL_PLANS);
    this.saveWasteRecords(SEED_WASTE_RECORDS);
    this.saveForecastFeedback(SEED_FORECAST_FEEDBACK);
    this.saveInventoryMovements(SEED_MOVEMENTS);
    this.savePurchaseOrders([]);
    this.logAction('demo_reset', 'settings', 'all', 'Dados de Demonstração', undefined, 'Restaurados', 'Banco de dados restaurado para estado modelo');
  }

  static clearDemoData(): void {
    this.saveGuests([]);
    this.saveIngredients([]);
    this.saveRecipes([]);
    this.saveMenus([]);
    this.saveMealPlans([]);
    this.saveSuppliers([]);
    this.saveSupplierPrices([]);
    this.saveWasteRecords([]);
    this.saveForecastFeedback([]);
    this.saveInventoryMovements([]);
    this.savePurchaseOrders([]);
    this.logAction('delete', 'settings', 'all', 'Dados de Demonstração', 'Com dados', 'Vazio', 'Dados de demonstração removidos para uso em produção');
  }

  static exportDatabaseJSON(): string {
    const bundle = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      settings: this.getSettings(),
      guests: this.getGuests(),
      ingredients: this.getIngredients(),
      recipes: this.getRecipes(),
      menus: this.getMenus(),
      mealPlans: this.getMealPlans(),
      suppliers: this.getSuppliers(),
      supplierPrices: this.getSupplierPrices(),
      purchaseOrders: this.getPurchaseOrders(),
      inventoryMovements: this.getInventoryMovements(),
      wasteRecords: this.getWasteRecords(),
      forecastFeedback: this.getForecastFeedback(),
      auditLogs: this.getAuditLogs()
    };
    return JSON.stringify(bundle, null, 2);
  }

  static importDatabaseJSON(jsonStr: string): boolean {
    try {
      const bundle = JSON.parse(jsonStr);
      if (bundle.settings) this.saveSettings(bundle.settings);
      if (bundle.guests) this.saveGuests(bundle.guests);
      if (bundle.ingredients) this.saveIngredients(bundle.ingredients);
      if (bundle.recipes) this.saveRecipes(bundle.recipes);
      if (bundle.menus) this.saveMenus(bundle.menus);
      if (bundle.mealPlans) this.saveMealPlans(bundle.mealPlans);
      if (bundle.suppliers) this.saveSuppliers(bundle.suppliers);
      if (bundle.supplierPrices) this.saveSupplierPrices(bundle.supplierPrices);
      if (bundle.purchaseOrders) this.savePurchaseOrders(bundle.purchaseOrders);
      if (bundle.inventoryMovements) this.saveInventoryMovements(bundle.inventoryMovements);
      if (bundle.wasteRecords) this.saveWasteRecords(bundle.wasteRecords);
      if (bundle.forecastFeedback) this.saveForecastFeedback(bundle.forecastFeedback);
      if (bundle.auditLogs) this.saveAuditLogs(bundle.auditLogs);
      return true;
    } catch (e) {
      console.error('Falha ao importar JSON', e);
      return false;
    }
  }
}
