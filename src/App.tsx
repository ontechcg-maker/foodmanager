import React from 'react';
import { useApp } from './context/AppContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { BottomNav } from './components/common/BottomNav';

import { ExecutiveDashboard } from './components/dashboard/ExecutiveDashboard';
import { TodayOperation } from './components/dashboard/TodayOperation';
import { MealPlanning } from './components/planning/MealPlanning';
import { GuestsReservations } from './components/guests/GuestsReservations';
import { MenuManagement } from './components/menu/MenuManagement';
import { RecipeTechnicalCards } from './components/recipes/RecipeTechnicalCards';
import { SmartPricing } from './components/pricing/SmartPricing';
import { BreakfastModule } from './components/breakfast/BreakfastModule';
import { InventoryManagement } from './components/inventory/InventoryManagement';
import { PurchasesManagement } from './components/purchases/PurchasesManagement';
import { WasteLearning } from './components/waste/WasteLearning';
import { AILearningModule } from './components/ai-learning/AILearningModule';
import { AIAssistantChat } from './components/ai-chat/AIAssistantChat';
import { OperationSimulator } from './components/simulator/OperationSimulator';
import { ReportsModule } from './components/reports/ReportsModule';
import { SettingsModule } from './components/settings/SettingsModule';
import { Bot, Sparkles, CheckCircle2 } from 'lucide-react';

export const App: React.FC = () => {
  const { activeView, setActiveView, toastMessage } = useApp();

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <ExecutiveDashboard />;
      case 'today':
        return <TodayOperation />;
      case 'planning':
        return <MealPlanning />;
      case 'guests':
        return <GuestsReservations />;
      case 'menus':
        return <MenuManagement />;
      case 'recipes':
        return <RecipeTechnicalCards />;
      case 'pricing':
        return <SmartPricing />;
      case 'breakfast':
        return <BreakfastModule />;
      case 'inventory':
        return <InventoryManagement />;
      case 'purchases':
        return <PurchasesManagement />;
      case 'waste':
        return <WasteLearning />;
      case 'ai-learning':
        return <AILearningModule />;
      case 'ai-chat':
        return <AIAssistantChat />;
      case 'simulator':
        return <OperationSimulator />;
      case 'reports':
        return <ReportsModule />;
      case 'settings':
        return <SettingsModule />;
      default:
        return <ExecutiveDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0e12] text-[#f3f4f6] flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      
      {/* Top Navbar */}
      <Navbar />

      {/* Main Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        
        {/* Desktop Sidebar */}
        <Sidebar />

        {/* Dynamic Content View Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 max-w-full overflow-x-hidden">
          {renderActiveView()}
        </main>
      </div>

      {/* Floating AI Chat Trigger on Desktop (if not already in ai-chat) */}
      {activeView !== 'ai-chat' && (
        <button
          onClick={() => setActiveView('ai-chat')}
          className="hidden lg:flex fixed bottom-6 right-6 z-40 items-center gap-2.5 px-4 py-3 rounded-2xl gradient-gold text-gray-950 font-bold text-xs shadow-2xl shadow-amber-950/80 hover:scale-105 active:scale-95 transition-all group"
        >
          <div className="w-6 h-6 rounded-lg bg-gray-950/20 flex items-center justify-center">
            <Bot className="w-4 h-4 text-gray-950 stroke-[2.5]" />
          </div>
          <span>Perguntar ao FoodManager AI</span>
          <span className="w-2 h-2 rounded-full bg-emerald-800 animate-pulse"></span>
        </button>
      )}

      {/* Mobile-First Persistent Bottom Navigation */}
      <BottomNav />

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 right-4 z-50 animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="glass-dropdown px-4 py-2.5 rounded-2xl border border-amber-500/40 text-amber-200 text-xs font-semibold shadow-2xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

    </div>
  );
};
