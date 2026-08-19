import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';
import { 
  Guest, 
  Ingredient, 
  RecipeCard, 
  Menu, 
  Supplier, 
  SupplierPriceRecord, 
  MealPlan, 
  PurchaseOrder, 
  WasteRecord, 
  InventoryMovement, 
  AuditLog, 
  SystemSettings 
} from '../types';

export class SupabaseService {

  // ==========================================
  // CONFIGURAÇÕES DO HOTEL
  // ==========================================
  static async fetchSettings(): Promise<SystemSettings | null> {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client.from('hotel_settings').select('*').eq('id', 'global').maybeSingle();
      if (error || !data) return null;
      return {
        ...data.raw_data,
        hotelName: data.hotel_name || data.raw_data?.hotelName,
        restaurantName: data.restaurant_name || data.raw_data?.restaurantName,
        breakfastTransferPerGuest: Number(data.breakfast_transfer) || data.raw_data?.breakfastTransferPerGuest,
        lunchFixedPricePerGuest: Number(data.lunch_fixed_price) || data.raw_data?.lunchFixedPricePerGuest,
        dinnerFixedPricePerGuest: Number(data.dinner_fixed_price) || data.raw_data?.dinnerFixedPricePerGuest,
        appetizerOrderRatePercent: Number(data.appetizer_rate) || data.raw_data?.appetizerOrderRatePercent
      };
    } catch (e) {
      console.warn('Erro ao buscar configurações no Supabase:', e);
      return null;
    }
  }

  static async saveSettings(settings: SystemSettings): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('hotel_settings').upsert({
        id: 'global',
        hotel_name: settings.hotelName,
        restaurant_name: settings.restaurantName,
        breakfast_transfer: settings.breakfastTransferPerGuest,
        lunch_fixed_price: settings.lunchFixedPricePerGuest,
        dinner_fixed_price: settings.dinnerFixedPricePerGuest,
        appetizer_rate: settings.appetizerOrderRatePercent,
        raw_data: settings,
        updated_at: new Date().toISOString()
      });
      return !error;
    } catch (e) {
      console.warn('Erro ao salvar configurações no Supabase:', e);
      return false;
    }
  }

  // ==========================================
  // HÓSPEDES & RESERVAS
  // ==========================================
  static async fetchGuests(): Promise<Guest[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client.from('guests').select('*');
      if (error || !data) return null;
      return data.map(row => ({
        ...row.raw_data,
        id: row.id,
        name: row.name,
        adultsCount: row.adults_count,
        childrenCount: row.children_count,
        checkIn: row.check_in,
        checkOut: row.check_out,
        roomNumber: row.room_number,
        guestType: row.guest_type,
        dietaryRestrictions: row.dietary_restrictions || [],
        notes: row.notes,
        status: row.status
      }));
    } catch (e) {
      console.warn('Erro ao buscar hóspedes no Supabase:', e);
      return null;
    }
  }

  static async upsertGuest(guest: Guest): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('guests').upsert({
        id: guest.id,
        name: guest.name,
        adults_count: guest.adultsCount,
        children_count: guest.childrenCount,
        check_in: guest.checkIn,
        check_out: guest.checkOut,
        room_number: guest.roomNumber,
        guest_type: guest.guestType,
        dietary_restrictions: guest.dietaryRestrictions || [],
        notes: guest.notes,
        status: guest.status,
        raw_data: guest,
        updated_at: new Date().toISOString()
      });
      return !error;
    } catch (e) {
      console.warn('Erro ao salvar hóspede no Supabase:', e);
      return false;
    }
  }

  static async deleteGuest(guestId: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    try {
      const { error } = await client.from('guests').delete().eq('id', guestId);
      return !error;
    } catch (e) {
      return false;
    }
  }

  // ==========================================
  // INSUMOS & ESTOQUE
  // ==========================================
  static async fetchIngredients(): Promise<Ingredient[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client.from('ingredients').select('*');
      if (error || !data) return null;
      return data.map(row => ({
        ...row.raw_data,
        id: row.id,
        code: row.code,
        name: row.name,
        category: row.category,
        unit: row.unit,
        currentPrice: Number(row.current_price),
        minStock: Number(row.min_stock),
        currentStock: Number(row.current_stock),
        defaultSupplierId: row.primary_supplier_id,
        yieldFactor: Number(row.yield_factor)
      }));
    } catch (e) {
      console.warn('Erro ao buscar ingredientes no Supabase:', e);
      return null;
    }
  }

  static async upsertIngredient(ing: Ingredient): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('ingredients').upsert({
        id: ing.id,
        code: ing.code,
        name: ing.name,
        category: ing.category,
        unit: ing.unit,
        current_price: ing.currentPrice,
        min_stock: ing.minStock,
        current_stock: ing.currentStock,
        primary_supplier_id: ing.defaultSupplierId,
        yield_factor: ing.yieldFactor,
        raw_data: ing,
        updated_at: new Date().toISOString()
      });
      return !error;
    } catch (e) {
      console.warn('Erro ao salvar insumo no Supabase:', e);
      return false;
    }
  }

  static async deleteIngredient(ingredientId: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    try {
      const { error } = await client.from('ingredients').delete().eq('id', ingredientId);
      return !error;
    } catch (e) {
      return false;
    }
  }

  // ==========================================
  // FICHAS TÉCNICAS (RECEITAS)
  // ==========================================
  static async fetchRecipes(): Promise<RecipeCard[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client.from('recipes').select('*');
      if (error || !data) return null;
      return data.map(row => ({
        ...row.raw_data,
        id: row.id,
        code: row.code,
        name: row.name,
        category: row.category,
        portions: Number(row.portions),
        prepTimeMinutes: row.prep_time_minutes,
        totalCostPerPortion: Number(row.total_cost_per_portion),
        currentSellingPrice: Number(row.current_selling_price),
        targetMarginPercent: Number(row.target_margin_percent)
      }));
    } catch (e) {
      console.warn('Erro ao buscar receitas no Supabase:', e);
      return null;
    }
  }

  static async upsertRecipe(recipe: RecipeCard): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('recipes').upsert({
        id: recipe.id,
        code: recipe.code,
        name: recipe.name,
        category: recipe.category,
        portions: recipe.portions,
        prep_time_minutes: recipe.prepTimeMinutes,
        direct_cost: recipe.directCostTotal,
        indirect_cost: recipe.indirectCostTotal,
        total_cost_per_portion: recipe.totalCostPerPortion,
        current_selling_price: recipe.currentSellingPrice,
        target_margin_percent: recipe.targetMarginPercent,
        raw_data: recipe,
        updated_at: new Date().toISOString()
      });
      return !error;
    } catch (e) {
      console.warn('Erro ao salvar receita no Supabase:', e);
      return false;
    }
  }

  static async deleteRecipe(recipeId: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    try {
      const { error } = await client.from('recipes').delete().eq('id', recipeId);
      return !error;
    } catch (e) {
      return false;
    }
  }

  // ==========================================
  // CARDÁPIOS
  // ==========================================
  static async fetchMenus(): Promise<Menu[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client.from('menus').select('*');
      if (error || !data) return null;
      return data.map(row => ({
        ...row.raw_data,
        id: row.id,
        name: row.name,
        description: row.description,
        mealType: row.meal_type,
        seasonOrPeriod: row.season_or_period,
        status: row.status,
        directSalePrice: row.direct_sale_price ? Number(row.direct_sale_price) : undefined,
        items: row.items || row.raw_data?.items
      }));
    } catch (e) {
      console.warn('Erro ao buscar cardápios no Supabase:', e);
      return null;
    }
  }

  static async upsertMenu(menu: Menu): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('menus').upsert({
        id: menu.id,
        name: menu.name,
        description: menu.description,
        meal_type: menu.mealType,
        season_or_period: menu.seasonOrPeriod,
        status: menu.status,
        direct_sale_price: menu.directSalePrice,
        items: menu.items,
        raw_data: menu,
        updated_at: new Date().toISOString()
      });
      return !error;
    } catch (e) {
      console.warn('Erro ao salvar cardápio no Supabase:', e);
      return false;
    }
  }

  static async deleteMenu(menuId: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    try {
      const { error } = await client.from('menus').delete().eq('id', menuId);
      return !error;
    } catch (e) {
      return false;
    }
  }

  // ==========================================
  // PLANEJAMENTO DE REFEIÇÕES (MEAL PLANS)
  // ==========================================
  static async fetchMealPlans(): Promise<MealPlan[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client.from('meal_plans').select('*');
      if (error || !data) return null;
      return data.map(row => ({
        ...row.raw_data,
        id: row.id,
        date: row.date,
        mealType: row.meal_type,
        menuId: row.menu_id,
        menuName: row.menu_name,
        totalGuests: row.total_guests,
        adherenceRatePercent: Number(row.adherence_rate_percent),
        estimatedMealsCount: row.estimated_meals_count,
        status: row.status,
        dishEstimates: row.dish_estimates || [],
        productionRequirements: row.production_requirements || [],
        financials: row.financials || {}
      }));
    } catch (e) {
      console.warn('Erro ao buscar planejamentos no Supabase:', e);
      return null;
    }
  }

  static async upsertMealPlan(plan: MealPlan): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('meal_plans').upsert({
        id: plan.id,
        date: plan.date,
        meal_type: plan.mealType,
        menu_id: plan.menuId,
        menu_name: plan.menuName,
        total_guests: plan.totalGuests,
        adherence_rate_percent: plan.adherenceRatePercent,
        estimated_meals_count: plan.estimatedMealsCount,
        status: plan.status,
        dish_estimates: plan.dishEstimates,
        production_requirements: plan.productionRequirements,
        financials: plan.financials,
        raw_data: plan,
        updated_at: new Date().toISOString()
      });
      return !error;
    } catch (e) {
      console.warn('Erro ao salvar planejamento no Supabase:', e);
      return false;
    }
  }

  static async deleteMealPlan(planId: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    try {
      const { error } = await client.from('meal_plans').delete().eq('id', planId);
      return !error;
    } catch (e) {
      return false;
    }
  }

  // ==========================================
  // FORNECEDORES & COTAÇÕES
  // ==========================================
  static async fetchSuppliers(): Promise<Supplier[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client.from('suppliers').select('*');
      if (error || !data) return null;
      return data.map(row => ({
        ...row.raw_data,
        id: row.id,
        name: row.trade_name || row.name,
        tradingName: row.trade_name,
        cnpj: row.cnpj,
        phone: row.phone,
        email: row.contact_person
      }));
    } catch (e) {
      console.warn('Erro ao buscar fornecedores no Supabase:', e);
      return null;
    }
  }

  static async upsertSupplier(sup: Supplier): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('suppliers').upsert({
        id: sup.id,
        trade_name: sup.tradingName || sup.name,
        legal_name: sup.name,
        cnpj: sup.cnpj,
        phone: sup.phone,
        whatsapp: sup.phone,
        contact_person: sup.email,
        raw_data: sup,
        updated_at: new Date().toISOString()
      });
      return !error;
    } catch (e) {
      console.warn('Erro ao salvar fornecedor no Supabase:', e);
      return false;
    }
  }

  static async deleteSupplier(supplierId: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    try {
      const { error } = await client.from('suppliers').delete().eq('id', supplierId);
      return !error;
    } catch (e) {
      return false;
    }
  }

  static async fetchSupplierPrices(): Promise<SupplierPriceRecord[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client.from('supplier_prices').select('*');
      if (error || !data) return null;
      return data.map(row => ({
        ...row.raw_data,
        id: row.id,
        supplierId: row.supplier_id,
        ingredientId: row.ingredient_id,
        price: Number(row.quoted_price),
        date: row.raw_data?.date || new Date().toISOString().split('T')[0]
      }));
    } catch (e) {
      return null;
    }
  }

  static async upsertSupplierPrice(price: SupplierPriceRecord): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('supplier_prices').upsert({
        id: price.id,
        supplier_id: price.supplierId,
        ingredient_id: price.ingredientId,
        quoted_price: price.price,
        raw_data: price,
        updated_at: new Date().toISOString()
      });
      return !error;
    } catch (e) {
      return false;
    }
  }

  // ==========================================
  // ORDENS DE COMPRA
  // ==========================================
  static async fetchPurchaseOrders(): Promise<PurchaseOrder[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client.from('purchase_orders').select('*');
      if (error || !data) return null;
      return data.map(row => ({
        ...row.raw_data,
        id: row.id,
        code: row.order_number || row.id,
        supplierId: row.supplier_id,
        supplierName: row.supplier_name,
        totalAmount: Number(row.total_amount),
        status: row.status,
        items: row.items || []
      }));
    } catch (e) {
      console.warn('Erro ao buscar ordens de compra no Supabase:', e);
      return null;
    }
  }

  static async upsertPurchaseOrder(order: PurchaseOrder): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('purchase_orders').upsert({
        id: order.id,
        order_number: order.code,
        supplier_id: order.supplierId || '',
        supplier_name: order.supplierName || '',
        total_amount: order.totalAmount,
        status: order.status,
        items: order.items,
        raw_data: order,
        updated_at: new Date().toISOString()
      });
      return !error;
    } catch (e) {
      console.warn('Erro ao salvar ordem de compra no Supabase:', e);
      return false;
    }
  }

  // ==========================================
  // MOVIMENTAÇÕES DE ESTOQUE & DESPERDÍCIO
  // ==========================================
  static async fetchInventoryMovements(): Promise<InventoryMovement[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    try {
      const { data, error } = await client.from('inventory_movements').select('*').order('date', { ascending: false });
      if (error || !data) return null;
      return data.map(row => ({
        ...row.raw_data,
        id: row.id,
        date: row.date,
        ingredientId: row.ingredient_id,
        type: row.movement_type,
        quantity: Number(row.quantity),
        unitPrice: Number(row.unit_price),
        totalValue: Number(row.total_value),
        reason: row.notes || row.raw_data?.reason
      }));
    } catch (e) {
      return null;
    }
  }

  static async insertInventoryMovement(mov: InventoryMovement): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('inventory_movements').insert({
        id: mov.id,
        date: mov.date,
        ingredient_id: mov.ingredientId,
        movement_type: mov.type,
        quantity: mov.quantity,
        unit_price: mov.unitPrice,
        total_value: mov.totalValue,
        notes: mov.reason,
        raw_data: mov
      });
      return !error;
    } catch (e) {
      return false;
    }
  }

  static async fetchWasteRecords(): Promise<WasteRecord[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    try {
      const { data, error } = await client.from('waste_records').select('*').order('date', { ascending: false });
      if (error || !data) return null;
      return data.map(row => ({
        ...row.raw_data,
        id: row.id,
        date: row.date,
        totalCost: Number(row.total_cost_loss)
      }));
    } catch (e) {
      return null;
    }
  }

  static async insertWasteRecord(waste: WasteRecord): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('waste_records').insert({
        id: waste.id,
        date: waste.date,
        total_cost_loss: waste.totalCost,
        raw_data: waste
      });
      return !error;
    } catch (e) {
      return false;
    }
  }

  static async fetchAuditLogs(): Promise<AuditLog[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    try {
      const { data, error } = await client.from('audit_logs').select('*').order('timestamp', { ascending: false }).limit(100);
      if (error || !data) return null;
      return data.map(row => ({
        ...row.raw_data,
        id: row.id,
        timestamp: row.timestamp,
        userId: row.user_id,
        userName: row.user_name,
        action: row.action,
        entityType: row.entity_type,
        entityId: row.entity_id,
        entityName: row.entity_name,
        previousValue: row.previous_value,
        newValue: row.new_value,
        details: row.details
      }));
    } catch (e) {
      return null;
    }
  }

  static async insertAuditLog(log: AuditLog): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('audit_logs').insert({
        id: log.id,
        timestamp: log.timestamp,
        user_id: log.userId,
        user_name: log.userName,
        action: log.action,
        entity_type: log.entityType,
        entity_id: log.entityId,
        entity_name: log.entityName,
        previous_value: log.previousValue,
        new_value: log.newValue,
        details: log.details,
        raw_data: log
      });
      return !error;
    } catch (e) {
      return false;
    }
  }

  // ==========================================
  // SINCRONIZAÇÃO COMPLETA BIDIRECIONAL
  // ==========================================
  static async syncAllLocalToSupabase(bundle: {
    settings: SystemSettings;
    guests: Guest[];
    ingredients: Ingredient[];
    recipes: RecipeCard[];
    menus: Menu[];
    mealPlans: MealPlan[];
    suppliers: Supplier[];
    purchaseOrders: PurchaseOrder[];
  }): Promise<{ success: boolean; message: string }> {
    const client = getSupabaseClient();
    if (!client) {
      return { success: false, message: 'Supabase não conectado.' };
    }

    try {
      await this.saveSettings(bundle.settings);
      for (const g of bundle.guests) await this.upsertGuest(g);
      for (const i of bundle.ingredients) await this.upsertIngredient(i);
      for (const r of bundle.recipes) await this.upsertRecipe(r);
      for (const m of bundle.menus) await this.upsertMenu(m);
      for (const p of bundle.mealPlans) await this.upsertMealPlan(p);
      for (const s of bundle.suppliers) await this.upsertSupplier(s);
      for (const o of bundle.purchaseOrders) await this.upsertPurchaseOrder(o);

      return { 
        success: true, 
        message: 'Todos os dados foram sincronizados no Supabase com sucesso!' 
      };
    } catch (e: any) {
      return { success: false, message: `Erro na sincronização: ${e?.message || e}` };
    }
  }
}
