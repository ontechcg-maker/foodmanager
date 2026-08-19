import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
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
  UserRole,
  AIChatMessage
} from '../types';
import { StorageService } from '../services/storage';
import { AIEngine } from '../services/aiEngine';
import { LLMService } from '../services/llmService';
import { PMSService } from '../services/pmsService';
import { SupabaseService } from '../services/supabaseService';
import { isSupabaseConfigured, testSupabaseConnection } from '../services/supabaseClient';

export type AppView = 
  | 'dashboard'
  | 'today'
  | 'planning'
  | 'guests'
  | 'menus'
  | 'recipes'
  | 'pricing'
  | 'breakfast'
  | 'inventory'
  | 'purchases'
  | 'waste'
  | 'ai-learning'
  | 'ai-chat'
  | 'simulator'
  | 'reports'
  | 'settings';

interface AppContextType {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  
  // Supabase State & Actions
  isSupabaseConnected: boolean;
  supabaseSyncStatus: 'connected' | 'disconnected' | 'syncing' | 'error';
  syncToSupabase: () => Promise<boolean>;
  fetchFromSupabase: () => Promise<boolean>;
  testSupabase: () => Promise<{ success: boolean; message: string }>;
  
  // Data
  guests: Guest[];
  ingredients: Ingredient[];
  recipes: RecipeCard[];
  menus: Menu[];
  mealPlans: MealPlan[];
  suppliers: Supplier[];
  supplierPrices: SupplierPriceRecord[];
  purchaseOrders: PurchaseOrder[];
  inventoryMovements: InventoryMovement[];
  wasteRecords: WasteRecord[];
  forecastFeedback: ForecastFeedback[];
  settings: SystemSettings;
  auditLogs: AuditLog[];
  chatMessages: AIChatMessage[];

  // Computed Summaries
  totalGuestsToday: number;
  totalGuestsTomorrow: number;
  totalGuestsNext7Days: number;
  criticalInventoryCount: number;
  pendingPurchasesCount: number;
  todayBreakfastCount: number;
  todayLunchCount: number;
  todayDinnerCount: number;
  isDemoDataActive: boolean;

  // Actions
  addGuest: (guest: Omit<Guest, 'id'>) => void;
  updateGuest: (id: string, guest: Partial<Guest>) => void;
  deleteGuest: (id: string) => void;

  addIngredient: (ingredient: Omit<Ingredient, 'id'>) => void;
  updateIngredient: (id: string, ingredient: Partial<Ingredient>) => void;
  deleteIngredient: (id: string) => void;
  adjustStock: (ingredientId: string, quantity: number, type: 'entrada' | 'saida_producao' | 'perda' | 'desperdicio' | 'ajuste', reason?: string) => void;

  addRecipe: (recipe: Omit<RecipeCard, 'id' | 'code'>) => void;
  updateRecipe: (id: string, recipe: Partial<RecipeCard>) => void;
  deleteRecipe: (id: string) => void;

  addMenu: (menu: Omit<Menu, 'id'>) => void;
  updateMenu: (id: string, menu: Partial<Menu>) => void;
  deleteMenu: (id: string) => void;

  createMealPlan: (plan: Omit<MealPlan, 'id'>) => void;
  updateMealPlan: (id: string, plan: Partial<MealPlan>) => void;

  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  updateSupplier: (id: string, supplier: Partial<Supplier>) => void;
  addSupplierPrice: (price: Omit<SupplierPriceRecord, 'id'>) => void;

  createPurchaseOrder: (order: Omit<PurchaseOrder, 'id' | 'code'>) => void;
  updatePurchaseOrderStatus: (id: string, status: PurchaseOrder['status']) => void;

  addWasteRecord: (waste: Omit<WasteRecord, 'id'>) => void;
  addForecastFeedback: (fb: Omit<ForecastFeedback, 'id'>) => void;

  updateSettings: (settings: Partial<SystemSettings>) => void;
  sendChatMessage: (text: string) => void;
  syncPMSData: () => void;

  resetDemoData: () => void;
  clearDemoData: () => void;
  exportData: () => void;
  importData: (jsonStr: string) => boolean;

  // Toast / Notification
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [activeRole, setActiveRoleState] = useState<UserRole>(() => StorageService.getActiveRole());
  
  const [settings, setSettingsState] = useState<SystemSettings>(() => StorageService.getSettings());
  const [guests, setGuestsState] = useState<Guest[]>(() => StorageService.getGuests());
  const [ingredients, setIngredientsState] = useState<Ingredient[]>(() => StorageService.getIngredients());
  const [recipes, setRecipesState] = useState<RecipeCard[]>(() => StorageService.getRecipes());
  const [menus, setMenusState] = useState<Menu[]>(() => StorageService.getMenus());
  const [mealPlans, setMealPlansState] = useState<MealPlan[]>(() => StorageService.getMealPlans());
  const [suppliers, setSuppliersState] = useState<Supplier[]>(() => StorageService.getSuppliers());
  const [supplierPrices, setSupplierPricesState] = useState<SupplierPriceRecord[]>(() => StorageService.getSupplierPrices());
  const [purchaseOrders, setPurchaseOrdersState] = useState<PurchaseOrder[]>(() => StorageService.getPurchaseOrders());
  const [inventoryMovements, setInventoryMovementsState] = useState<InventoryMovement[]>(() => StorageService.getInventoryMovements());
  const [wasteRecords, setWasteRecordsState] = useState<WasteRecord[]>(() => StorageService.getWasteRecords());
  const [forecastFeedback, setForecastFeedbackState] = useState<ForecastFeedback[]>(() => StorageService.getForecastFeedback());
  const [auditLogs, setAuditLogsState] = useState<AuditLog[]>(() => StorageService.getAuditLogs());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(false);
  const [supabaseSyncStatus, setSupabaseSyncStatus] = useState<'connected' | 'disconnected' | 'syncing' | 'error'>('disconnected');

  // Supabase Initial Check & Auto-fetch
  useEffect(() => {
    if (isSupabaseConfigured()) {
      testSupabaseConnection().then(res => {
        if (res.success) {
          setIsSupabaseConnected(true);
          setSupabaseSyncStatus('connected');
          // Carrega dados mais recentes do Supabase
          fetchFromSupabase(true);
        } else {
          setIsSupabaseConnected(false);
          setSupabaseSyncStatus('error');
        }
      });
    } else {
      setIsSupabaseConnected(false);
      setSupabaseSyncStatus('disconnected');
    }
  }, []);

  const testSupabase = async () => {
    setSupabaseSyncStatus('syncing');
    const res = await testSupabaseConnection();
    if (res.success) {
      setIsSupabaseConnected(true);
      setSupabaseSyncStatus('connected');
    } else {
      setIsSupabaseConnected(false);
      setSupabaseSyncStatus('error');
    }
    return res;
  };

  const syncToSupabase = async (): Promise<boolean> => {
    setSupabaseSyncStatus('syncing');
    const res = await SupabaseService.syncAllLocalToSupabase({
      settings,
      guests,
      ingredients,
      recipes,
      menus,
      mealPlans,
      suppliers,
      purchaseOrders
    });

    if (res.success) {
      setIsSupabaseConnected(true);
      setSupabaseSyncStatus('connected');
      showToast('Dados sincronizados com o Supabase com sucesso!');
      return true;
    } else {
      setSupabaseSyncStatus('error');
      showToast(res.message);
      return false;
    }
  };

  const fetchFromSupabase = async (silent = false): Promise<boolean> => {
    if (!isSupabaseConfigured()) return false;
    setSupabaseSyncStatus('syncing');

    try {
      const [
        sbSettings,
        sbGuests,
        sbIngredients,
        sbRecipes,
        sbMenus,
        sbPlans,
        sbSuppliers,
        sbOrders,
        sbPrices,
        sbWaste,
        sbMovements,
        sbAudit
      ] = await Promise.all([
        SupabaseService.fetchSettings(),
        SupabaseService.fetchGuests(),
        SupabaseService.fetchIngredients(),
        SupabaseService.fetchRecipes(),
        SupabaseService.fetchMenus(),
        SupabaseService.fetchMealPlans(),
        SupabaseService.fetchSuppliers(),
        SupabaseService.fetchPurchaseOrders(),
        SupabaseService.fetchSupplierPrices(),
        SupabaseService.fetchWasteRecords(),
        SupabaseService.fetchInventoryMovements(),
        SupabaseService.fetchAuditLogs()
      ]);

      if (sbSettings) {
        setSettingsState(sbSettings);
        StorageService.saveSettings(sbSettings);
      }
      if (sbGuests) {
        setGuestsState(sbGuests);
        StorageService.saveGuests(sbGuests);
      }
      if (sbIngredients) {
        setIngredientsState(sbIngredients);
        StorageService.saveIngredients(sbIngredients);
      }
      if (sbRecipes) {
        setRecipesState(sbRecipes);
        StorageService.saveRecipes(sbRecipes);
      }
      if (sbMenus) {
        setMenusState(sbMenus);
        StorageService.saveMenus(sbMenus);
      }
      if (sbPlans) {
        setMealPlansState(sbPlans);
        StorageService.saveMealPlans(sbPlans);
      }
      if (sbSuppliers) {
        setSuppliersState(sbSuppliers);
        StorageService.saveSuppliers(sbSuppliers);
      }
      if (sbOrders) {
        setPurchaseOrdersState(sbOrders);
        StorageService.savePurchaseOrders(sbOrders);
      }
      if (sbPrices) {
        setSupplierPricesState(sbPrices);
        StorageService.saveSupplierPrices(sbPrices);
      }
      if (sbWaste) {
        setWasteRecordsState(sbWaste);
        StorageService.saveWasteRecords(sbWaste);
      }
      if (sbMovements) {
        setInventoryMovementsState(sbMovements);
        StorageService.saveInventoryMovements(sbMovements);
      }
      if (sbAudit) {
        setAuditLogsState(sbAudit);
        StorageService.saveAuditLogs(sbAudit);
      }

      setIsSupabaseConnected(true);
      setSupabaseSyncStatus('connected');
      if (!silent) showToast('Dados atualizados a partir do Supabase!');
      return true;
    } catch (e) {
      setSupabaseSyncStatus('error');
      if (!silent) showToast('Erro ao buscar dados do Supabase.');
      return false;
    }
  };

  const [chatMessages, setChatMessages] = useState<AIChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'ai',
      text: 'Olá! Sou o **FoodManager AI**, seu gerente inteligente de restaurante para hotel fazenda. Como posso apoiar sua operação hoje?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      confidence: 'alta'
    }
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const setActiveRole = (role: UserRole) => {
    setActiveRoleState(role);
    StorageService.saveActiveRole(role);
    StorageService.logAction('update', 'settings', 'role', 'Perfil Ativo', activeRole, role, `Usuário alternou perfil para ${role.toUpperCase()}`);
    showToast(`Perfil alterado para ${role.toUpperCase()}`);
  };

  // Computed Summaries
  const totalGuestsToday = useMemo(() => {
    return guests.reduce((acc, g) => acc + (g.adultsCount || 0) + (g.childrenCount || 0), 0);
  }, [guests]);

  const totalGuestsTomorrow = useMemo(() => {
    // Estimativa com base em check-ins
    return Math.round(totalGuestsToday * 0.95);
  }, [totalGuestsToday]);

  const totalGuestsNext7Days = useMemo(() => {
    return totalGuestsToday * 6;
  }, [totalGuestsToday]);

  const criticalInventoryCount = useMemo(() => {
    return ingredients.filter(i => (i.currentStock || 0) <= (i.minStock || 0)).length;
  }, [ingredients]);

  const pendingPurchasesCount = useMemo(() => {
    return purchaseOrders.filter(p => p.status === 'rascunho' || p.status === 'aprovado' || p.status === 'enviado').length;
  }, [purchaseOrders]);

  const todayBreakfastCount = totalGuestsToday;
  const todayLunchCount = Math.round((totalGuestsToday * settings.defaultLunchAdherencePercent) / 100);
  const todayDinnerCount = Math.round((totalGuestsToday * settings.defaultDinnerAdherencePercent) / 100);

  const isDemoDataActive = useMemo(() => {
    return ingredients.some(i => i.isDemo) || recipes.some(r => r.isDemo);
  }, [ingredients, recipes]);

  // Guest Actions
  const addGuest = (guestData: Omit<Guest, 'id'>) => {
    const newGuest: Guest = {
      ...guestData,
      id: `g-${Date.now()}`
    };
    const updated = [newGuest, ...guests];
    setGuestsState(updated);
    StorageService.saveGuests(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.upsertGuest(newGuest).catch(e => console.warn('Falha Supabase guest', e));
    }
    StorageService.logAction('create', 'guest', newGuest.id, newGuest.name, undefined, `${newGuest.adultsCount}A + ${newGuest.childrenCount}C`);
    showToast('Hóspede cadastrado com sucesso!');
  };

  const updateGuest = (id: string, patch: Partial<Guest>) => {
    const updated = guests.map(g => g.id === id ? { ...g, ...patch } : g);
    setGuestsState(updated);
    StorageService.saveGuests(updated);
    const target = updated.find(g => g.id === id);
    if (target && isSupabaseConfigured()) {
      SupabaseService.upsertGuest(target).catch(e => console.warn('Falha Supabase guest update', e));
    }
    StorageService.logAction('update', 'guest', id, patch.name || 'Hóspede');
    showToast('Hóspede atualizado!');
  };

  const deleteGuest = (id: string) => {
    const target = guests.find(g => g.id === id);
    const updated = guests.filter(g => g.id !== id);
    setGuestsState(updated);
    StorageService.saveGuests(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.deleteGuest(id).catch(e => console.warn('Falha Supabase guest delete', e));
    }
    if (target) {
      StorageService.logAction('delete', 'guest', id, target.name);
    }
    showToast('Hóspede removido.');
  };

  // Ingredient Actions
  const addIngredient = (ingData: Omit<Ingredient, 'id'>) => {
    const newIng: Ingredient = {
      ...ingData,
      id: `ing-${Date.now()}`
    };
    const updated = [...ingredients, newIng];
    setIngredientsState(updated);
    StorageService.saveIngredients(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.upsertIngredient(newIng).catch(e => console.warn('Falha Supabase ingredient', e));
    }
    StorageService.logAction('create', 'ingredient', newIng.id, newIng.name, undefined, `Preço: R$ ${newIng.currentPrice}`);
    showToast('Ingrediente cadastrado!');
  };

  const updateIngredient = (id: string, patch: Partial<Ingredient>) => {
    const prev = ingredients.find(i => i.id === id);
    const updated = ingredients.map(i => i.id === id ? { ...i, ...patch } : i);
    setIngredientsState(updated);
    StorageService.saveIngredients(updated);
    const target = updated.find(i => i.id === id);
    if (target && isSupabaseConfigured()) {
      SupabaseService.upsertIngredient(target).catch(e => console.warn('Falha Supabase ingredient update', e));
    }
    if (prev && patch.currentPrice && patch.currentPrice !== prev.currentPrice) {
      StorageService.logAction('price_change', 'ingredient', id, prev.name, `R$ ${prev.currentPrice}`, `R$ ${patch.currentPrice}`, 'Alteração no preço de compra do ingrediente');
    } else {
      StorageService.logAction('update', 'ingredient', id, prev?.name || 'Ingrediente');
    }
    showToast('Ingrediente atualizado!');
  };

  const deleteIngredient = (id: string) => {
    const target = ingredients.find(i => i.id === id);
    const updated = ingredients.filter(i => i.id !== id);
    setIngredientsState(updated);
    StorageService.saveIngredients(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.deleteIngredient(id).catch(e => console.warn('Falha Supabase ingredient delete', e));
    }
    if (target) {
      StorageService.logAction('delete', 'ingredient', id, target.name);
    }
    showToast('Ingrediente excluído.');
  };

  const adjustStock = (
    ingredientId: string, 
    quantity: number, 
    type: 'entrada' | 'saida_producao' | 'perda' | 'desperdicio' | 'ajuste', 
    reason: string = 'Ajuste operacional'
  ) => {
    const target = ingredients.find(i => i.id === ingredientId);
    if (!target) return;

    let newStock = target.currentStock;
    if (type === 'entrada') {
      newStock += quantity;
    } else if (type === 'ajuste') {
      newStock = quantity;
    } else {
      newStock = Math.max(0, newStock - quantity);
    }

    const updatedIngs = ingredients.map(i => i.id === ingredientId ? { ...i, currentStock: Number(newStock.toFixed(2)) } : i);
    setIngredientsState(updatedIngs);
    StorageService.saveIngredients(updatedIngs);

    const movement: InventoryMovement = {
      id: `mov-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      ingredientId: target.id,
      ingredientName: target.name,
      type,
      quantity,
      unit: target.unit,
      unitPrice: target.currentPrice,
      totalValue: Number((quantity * target.currentPrice).toFixed(2)),
      reason,
      userId: `usr-${activeRole}`,
      userName: `Usuário (${activeRole.toUpperCase()})`
    };

    const updatedMovs = [movement, ...inventoryMovements];
    setInventoryMovementsState(updatedMovs);
    StorageService.saveInventoryMovements(updatedMovs);

    if (isSupabaseConfigured()) {
      const updatedTarget = updatedIngs.find(i => i.id === ingredientId);
      if (updatedTarget) SupabaseService.upsertIngredient(updatedTarget).catch(() => {});
      SupabaseService.insertInventoryMovement(movement).catch(() => {});
    }

    StorageService.logAction('stock_adjustment', 'inventory', target.id, target.name, `${target.currentStock} ${target.unit}`, `${newStock} ${target.unit}`, `Movimentação do tipo: ${type}. Motivo: ${reason}`);
    showToast(`Estoque de ${target.name} atualizado para ${newStock} ${target.unit}`);
  };

  // Recipe Actions
  const addRecipe = (recipeData: Omit<RecipeCard, 'id' | 'code'>) => {
    const code = `PRT-${String(recipes.length + 1).padStart(2, '0')}`;
    const newRecipe: RecipeCard = {
      ...recipeData,
      id: `rec-${Date.now()}`,
      code
    };
    const updated = [...recipes, newRecipe];
    setRecipesState(updated);
    StorageService.saveRecipes(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.upsertRecipe(newRecipe).catch(e => console.warn('Falha Supabase recipe', e));
    }
    StorageService.logAction('create', 'recipe', newRecipe.id, newRecipe.name, undefined, `Custo: R$ ${newRecipe.totalCostPerPortion}`);
    showToast('Ficha Técnica criada com sucesso!');
  };

  const updateRecipe = (id: string, patch: Partial<RecipeCard>) => {
    const prev = recipes.find(r => r.id === id);
    const updated = recipes.map(r => r.id === id ? { ...r, ...patch } : r);
    setRecipesState(updated);
    StorageService.saveRecipes(updated);
    const target = updated.find(r => r.id === id);
    if (target && isSupabaseConfigured()) {
      SupabaseService.upsertRecipe(target).catch(e => console.warn('Falha Supabase recipe update', e));
    }
    StorageService.logAction('update', 'recipe', id, prev?.name || 'Receita', undefined, undefined, 'Ficha técnica recalculada');
    showToast('Ficha Técnica atualizada!');
  };

  const deleteRecipe = (id: string) => {
    const target = recipes.find(r => r.id === id);
    const updated = recipes.filter(r => r.id !== id);
    setRecipesState(updated);
    StorageService.saveRecipes(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.deleteRecipe(id).catch(e => console.warn('Falha Supabase recipe delete', e));
    }
    if (target) {
      StorageService.logAction('delete', 'recipe', id, target.name);
    }
    showToast('Ficha Técnica excluída.');
  };

  // Menu Actions
  const addMenu = (menuData: Omit<Menu, 'id'>) => {
    const newMenu: Menu = {
      ...menuData,
      id: `menu-${Date.now()}`
    };
    const updated = [...menus, newMenu];
    setMenusState(updated);
    StorageService.saveMenus(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.upsertMenu(newMenu).catch(e => console.warn('Falha Supabase menu', e));
    }
    StorageService.logAction('create', 'menu', newMenu.id, newMenu.name);
    showToast('Cardápio criado!');
  };

  const updateMenu = (id: string, patch: Partial<Menu>) => {
    const prev = menus.find(m => m.id === id);
    const updated = menus.map(m => m.id === id ? { ...m, ...patch } : m);
    setMenusState(updated);
    StorageService.saveMenus(updated);
    const target = updated.find(m => m.id === id);
    if (target && isSupabaseConfigured()) {
      SupabaseService.upsertMenu(target).catch(e => console.warn('Falha Supabase menu update', e));
    }
    StorageService.logAction('update', 'menu', id, prev?.name || 'Cardápio');
    showToast('Cardápio atualizado!');
  };

  const deleteMenu = (id: string) => {
    const target = menus.find(m => m.id === id);
    const updated = menus.filter(m => m.id !== id);
    setMenusState(updated);
    StorageService.saveMenus(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.deleteMenu(id).catch(e => console.warn('Falha Supabase menu delete', e));
    }
    if (target) {
      StorageService.logAction('delete', 'menu', id, target.name);
    }
    showToast('Cardápio excluído.');
  };

  // Meal Plan Actions
  const createMealPlan = (planData: Omit<MealPlan, 'id'>) => {
    const newPlan: MealPlan = {
      ...planData,
      id: `mp-${Date.now()}`
    };
    const updated = [newPlan, ...mealPlans];
    setMealPlansState(updated);
    StorageService.saveMealPlans(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.upsertMealPlan(newPlan).catch(e => console.warn('Falha Supabase meal plan', e));
    }
    StorageService.logAction('create', 'meal_plan', newPlan.id, `${newPlan.menuName} (${newPlan.date})`, undefined, `${newPlan.estimatedMealsCount} refeições previstas`);
    showToast('Planejamento de Refeição gerado pela IA!');
  };

  const updateMealPlan = (id: string, patch: Partial<MealPlan>) => {
    const updated = mealPlans.map(mp => mp.id === id ? { ...mp, ...patch } : mp);
    setMealPlansState(updated);
    StorageService.saveMealPlans(updated);
    const target = updated.find(mp => mp.id === id);
    if (target && isSupabaseConfigured()) {
      SupabaseService.upsertMealPlan(target).catch(e => console.warn('Falha Supabase meal plan update', e));
    }
    StorageService.logAction('update', 'meal_plan', id, 'Planejamento de Refeição');
    showToast('Planejamento atualizado!');
  };

  // Supplier Actions
  const addSupplier = (supData: Omit<Supplier, 'id'>) => {
    const newSup: Supplier = {
      ...supData,
      id: `sup-${Date.now()}`
    };
    const updated = [...suppliers, newSup];
    setSuppliersState(updated);
    StorageService.saveSuppliers(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.upsertSupplier(newSup).catch(e => console.warn('Falha Supabase supplier', e));
    }
    StorageService.logAction('create', 'supplier', newSup.id, newSup.name);
    showToast('Fornecedor cadastrado!');
  };

  const updateSupplier = (id: string, patch: Partial<Supplier>) => {
    const updated = suppliers.map(s => s.id === id ? { ...s, ...patch } : s);
    setSuppliersState(updated);
    StorageService.saveSuppliers(updated);
    const target = updated.find(s => s.id === id);
    if (target && isSupabaseConfigured()) {
      SupabaseService.upsertSupplier(target).catch(e => console.warn('Falha Supabase supplier update', e));
    }
    showToast('Fornecedor atualizado!');
  };

  const addSupplierPrice = (priceData: Omit<SupplierPriceRecord, 'id'>) => {
    const newPrice: SupplierPriceRecord = {
      ...priceData,
      id: `sp-${Date.now()}`
    };
    const updated = [newPrice, ...supplierPrices];
    setSupplierPricesState(updated);
    StorageService.saveSupplierPrices(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.upsertSupplierPrice(newPrice).catch(e => console.warn('Falha Supabase supplier price', e));
    }
    showToast('Cotação de preço registrada!');
  };

  // Purchase Actions
  const createPurchaseOrder = (orderData: Omit<PurchaseOrder, 'id' | 'code'>) => {
    const code = `OC-${new Date().getFullYear()}-${String(purchaseOrders.length + 1).padStart(3, '0')}`;
    const newOrder: PurchaseOrder = {
      ...orderData,
      id: `po-${Date.now()}`,
      code
    };
    const updated = [newOrder, ...purchaseOrders];
    setPurchaseOrdersState(updated);
    StorageService.savePurchaseOrders(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.upsertPurchaseOrder(newOrder).catch(e => console.warn('Falha Supabase purchase order', e));
    }
    StorageService.logAction('order_create', 'purchase', newOrder.id, newOrder.code, undefined, `R$ ${newOrder.totalAmount}`, 'Ordem de compra gerada a partir da lista recomendada');
    showToast(`Ordem de Compra ${newOrder.code} gerada com sucesso!`);
  };

  const updatePurchaseOrderStatus = (id: string, status: PurchaseOrder['status']) => {
    const updated = purchaseOrders.map(po => po.id === id ? { ...po, status } : po);
    setPurchaseOrdersState(updated);
    StorageService.savePurchaseOrders(updated);
    const target = updated.find(po => po.id === id);
    if (target && isSupabaseConfigured()) {
      SupabaseService.upsertPurchaseOrder(target).catch(e => console.warn('Falha Supabase po status update', e));
    }
    StorageService.logAction('update', 'purchase', id, 'Ordem de Compra', undefined, status, `Status alterado para ${status}`);
    showToast(`Status da Ordem de Compra atualizado para ${status}`);
  };

  // Waste & Feedback
  const addWasteRecord = (wasteData: Omit<WasteRecord, 'id'>) => {
    const newWaste: WasteRecord = {
      ...wasteData,
      id: `wst-${Date.now()}`
    };
    const updated = [newWaste, ...wasteRecords];
    setWasteRecordsState(updated);
    StorageService.saveWasteRecords(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.insertWasteRecord(newWaste).catch(e => console.warn('Falha Supabase waste record', e));
    }
    StorageService.logAction('create', 'inventory', newWaste.id, newWaste.itemName, undefined, `Perda: R$ ${newWaste.totalCost}`, `Motivo: ${newWaste.reason}`);
    showToast('Registro de desperdício adicionado para aprendizado da IA.');
  };

  const addForecastFeedback = (fbData: Omit<ForecastFeedback, 'id'>) => {
    const newFb: ForecastFeedback = {
      ...fbData,
      id: `fb-${Date.now()}`
    };
    const updated = [newFb, ...forecastFeedback];
    setForecastFeedbackState(updated);
    StorageService.saveForecastFeedback(updated);
    showToast('Feedback registrado! A IA ajustará futuras projeções.');
  };

  // Settings
  const updateSettings = (patch: Partial<SystemSettings>) => {
    const updated = { ...settings, ...patch };
    setSettingsState(updated);
    StorageService.saveSettings(updated);
    if (isSupabaseConfigured()) {
      SupabaseService.saveSettings(updated).catch(e => console.warn('Falha ao salvar settings no Supabase', e));
    }
    StorageService.logAction('setting_change', 'settings', 'general', 'Configurações Globais', undefined, undefined, 'Parâmetros operacionais e financeiros atualizados');
    showToast('Configurações salvas!');
  };

  // AI Chat Assistant
  const sendChatMessage = async (userText: string) => {
    if (!userText.trim()) return;

    const userMsg: AIChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newChat = [...chatMessages, userMsg];
    setChatMessages(newChat);

    try {
      const response = await LLMService.queryAI(
        userText,
        {
          guests: totalGuestsToday,
          occupancyPercent: totalGuestsToday > 0 ? Math.min(100, Math.round((totalGuestsToday / 150) * 100)) : 0,
          mealPlans,
          inventory: ingredients,
          recipes,
          settings,
          suppliers,
          wasteRecords
        },
        settings.llmConfig
      );

      const aiMsg: AIChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        confidence: response.confidence,
        modelUsed: response.modelUsed
      };

      setChatMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const fallbackMsg: AIChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: 'Não foi possível processar a consulta via API externa. O motor heurístico local foi mantido ativo.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        confidence: 'baixa',
        modelUsed: 'Fallback Local'
      };
      setChatMessages(prev => [...prev, fallbackMsg]);
    }
  };

  // PMS Sync
  const syncPMSData = () => {
    const mockPms = PMSService.getMockPMSSyncData();
    const newGuests = PMSService.mapPMSToGuests(mockPms);
    const merged = [...newGuests, ...guests.filter(g => !g.id.startsWith('pms-'))];
    setGuestsState(merged);
    StorageService.saveGuests(merged);
    StorageService.logAction('update', 'guest', 'pms-sync', 'Sincronização PMS', undefined, `${newGuests.length} novas reservas`, 'Sincronização automática com Property Management System do Hotel');
    showToast(`PMS Sincronizado: ${newGuests.length} reservas importadas com sucesso!`);
  };

  // Reset / Clear / Backup
  const resetDemoData = () => {
    StorageService.resetToSeedData();
    setSettingsState(StorageService.getSettings());
    setGuestsState(StorageService.getGuests());
    setIngredientsState(StorageService.getIngredients());
    setRecipesState(StorageService.getRecipes());
    setMenusState(StorageService.getMenus());
    setMealPlansState(StorageService.getMealPlans());
    setSuppliersState(StorageService.getSuppliers());
    setSupplierPricesState(StorageService.getSupplierPrices());
    setPurchaseOrdersState(StorageService.getPurchaseOrders());
    setInventoryMovementsState(StorageService.getInventoryMovements());
    setWasteRecordsState(StorageService.getWasteRecords());
    setForecastFeedbackState(StorageService.getForecastFeedback());
    setAuditLogsState(StorageService.getAuditLogs());
    showToast('Dados de Demonstração restaurados com sucesso!');
  };

  const clearDemoData = () => {
    StorageService.clearDemoData();
    setGuestsState([]);
    setIngredientsState([]);
    setRecipesState([]);
    setMenusState([]);
    setMealPlansState([]);
    setSuppliersState([]);
    setSupplierPricesState([]);
    setPurchaseOrdersState([]);
    setInventoryMovementsState([]);
    setWasteRecordsState([]);
    setForecastFeedbackState([]);
    setAuditLogsState(StorageService.getAuditLogs());
    showToast('Dados de demonstração removidos.');
  };

  const exportData = () => {
    const jsonStr = StorageService.exportDatabaseJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foodmanager_ai_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exportado!');
  };

  const importData = (jsonStr: string): boolean => {
    const ok = StorageService.importDatabaseJSON(jsonStr);
    if (ok) {
      setSettingsState(StorageService.getSettings());
      setGuestsState(StorageService.getGuests());
      setIngredientsState(StorageService.getIngredients());
      setRecipesState(StorageService.getRecipes());
      setMenusState(StorageService.getMenus());
      setMealPlansState(StorageService.getMealPlans());
      setSuppliersState(StorageService.getSuppliers());
      setSupplierPricesState(StorageService.getSupplierPrices());
      setPurchaseOrdersState(StorageService.getPurchaseOrders());
      setInventoryMovementsState(StorageService.getInventoryMovements());
      setWasteRecordsState(StorageService.getWasteRecords());
      setForecastFeedbackState(StorageService.getForecastFeedback());
      setAuditLogsState(StorageService.getAuditLogs());
      showToast('Dados importados com sucesso!');
      return true;
    } else {
      showToast('Erro ao importar arquivo JSON.');
      return false;
    }
  };

  return (
    <AppContext.Provider value={{
      activeView,
      setActiveView,
      activeRole,
      setActiveRole,
      isSupabaseConnected,
      supabaseSyncStatus,
      syncToSupabase,
      fetchFromSupabase,
      testSupabase,
      guests,
      ingredients,
      recipes,
      menus,
      mealPlans,
      suppliers,
      supplierPrices,
      purchaseOrders,
      inventoryMovements,
      wasteRecords,
      forecastFeedback,
      settings,
      auditLogs,
      chatMessages,
      totalGuestsToday,
      totalGuestsTomorrow,
      totalGuestsNext7Days,
      criticalInventoryCount,
      pendingPurchasesCount,
      todayBreakfastCount,
      todayLunchCount,
      todayDinnerCount,
      isDemoDataActive,
      addGuest,
      updateGuest,
      deleteGuest,
      addIngredient,
      updateIngredient,
      deleteIngredient,
      adjustStock,
      addRecipe,
      updateRecipe,
      deleteRecipe,
      addMenu,
      updateMenu,
      deleteMenu,
      createMealPlan,
      updateMealPlan,
      addSupplier,
      updateSupplier,
      addSupplierPrice,
      createPurchaseOrder,
      updatePurchaseOrderStatus,
      addWasteRecord,
      addForecastFeedback,
      updateSettings,
      sendChatMessage,
      syncPMSData,
      resetDemoData,
      clearDemoData,
      exportData,
      importData,
      toastMessage,
      showToast
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp deve ser utilizado dentro de um AppProvider');
  }
  return context;
};
