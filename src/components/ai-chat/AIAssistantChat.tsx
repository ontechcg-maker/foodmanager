import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  User, 
  ShieldCheck, 
  Settings as SettingsIcon, 
  Key, 
  Cpu, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  ChevronDown,
  Globe
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LLMProvider } from '../../types';

export const AIAssistantChat: React.FC = () => {
  const { 
    chatMessages, 
    sendChatMessage, 
    totalGuestsToday, 
    settings, 
    updateSettings,
    showToast 
  } = useApp();

  const [inputText, setInputText] = useState('');
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Form State do LLM Config
  const [provider, setProvider] = useState<LLMProvider>(settings.llmConfig?.provider || 'local');
  const [geminiKey, setGeminiKey] = useState(settings.llmConfig?.geminiApiKey || '');
  const [geminiModel, setGeminiModel] = useState(settings.llmConfig?.geminiModel || 'gemini-2.5-flash');
  const [openRouterKey, setOpenRouterKey] = useState(settings.llmConfig?.openRouterApiKey || '');
  const [openRouterModel, setOpenRouterModel] = useState(settings.llmConfig?.openRouterModel || 'anthropic/claude-3.7-sonnet');

  const popularOpenRouterModels = [
    'anthropic/claude-3.7-sonnet',
    'anthropic/claude-3.5-haiku',
    'openai/gpt-4o',
    'openai/gpt-4o-mini',
    'deepseek/deepseek-r1',
    'deepseek/deepseek-chat',
    'google/gemini-2.0-flash-001',
    'google/gemini-pro-1.5',
    'meta-llama/llama-3.3-70b-instruct',
    'mistralai/mistral-large-2411'
  ];

  const popularGeminiModels = [
    'gemini-2.5-flash',
    'gemini-1.5-pro',
    'gemini-1.5-flash',
    'gemini-2.0-flash'
  ];

  const quickPrompts = [
    { label: '🌾 Como funciona o app e os módulos?', query: 'Me explique como funciona o FoodManager AI e quais são os módulos disponíveis?' },
    { label: '📋 Como usar o Fator de Correção?', query: 'Como funciona o Fator de Correção e Rendimento nas Fichas Técnicas?' },
    { label: '📱 Como disparar pedido no WhatsApp?', query: 'Como faço para enviar uma ordem de compra pelo WhatsApp para o fornecedor?' },
    { label: '🍽️ Como funciona o Buffet de Preço Único?', query: 'Como funciona o modelo de Buffet Livre com Preço Único e tira-gostos avulsos?' },
    { label: '💰 Quanto vou gastar com os hóspedes de hoje?', query: 'Quanto vou gastar com as refeições previstas para hoje?' },
    { label: '☕ Quanto sobra do café (R$ 30)?', query: 'Quanto sobra do repasse de R$ 30 do café da manhã?' },
    { label: '☁️ Como funciona a sincronização no Supabase?', query: 'Como o FoodManager sincroniza com o banco de dados Supabase na nuvem?' }
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    const q = inputText;
    setInputText('');
    setIsLoading(true);
    await sendChatMessage(q);
    setIsLoading(false);
  };

  const handleQuickPrompt = async (q: string) => {
    if (isLoading) return;
    setIsLoading(true);
    await sendChatMessage(q);
    setIsLoading(false);
  };

  const handleSaveLLMConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      llmConfig: {
        provider,
        geminiApiKey: geminiKey,
        geminiModel,
        openRouterApiKey: openRouterKey,
        openRouterModel
      }
    });
    setIsConfigModalOpen(false);
    showToast(`Provedor de IA configurado: ${provider.toUpperCase()}`);
  };

  const activeProviderLabel = provider === 'gemini' 
    ? `Gemini (${geminiModel})` 
    : provider === 'openrouter' 
      ? `OpenRouter (${openRouterModel})` 
      : 'Motor Local (Offline)';

  return (
    <div className="space-y-4 pb-20 lg:pb-8 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="glass-panel p-4 rounded-2xl border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-gold flex items-center justify-center shadow-lg shadow-amber-950/40 shrink-0">
            <Bot className="w-6 h-6 text-gray-950 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif font-bold text-base text-white">FoodManager AI Assistant</h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Online
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Conectado ao modelo: <strong className="text-amber-300">{activeProviderLabel}</strong>
            </p>
          </div>
        </div>

        {/* Model Selector & Config Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsConfigModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-gray-200 transition-colors"
          >
            <Cpu className="w-3.5 h-3.5 text-amber-400" />
            <span>Configurar Provedor / Modelo</span>
          </button>
        </div>
      </div>

      {/* Quick Prompts Carousel */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleQuickPrompt(p.query)}
            disabled={isLoading}
            className="shrink-0 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-amber-500/20 border border-white/10 hover:border-amber-500/40 text-gray-300 hover:text-amber-300 text-xs font-medium transition-all disabled:opacity-50"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Chat Messages Box */}
      <div className="glass-panel p-4 rounded-3xl border-white/10 min-h-[420px] max-h-[500px] overflow-y-auto space-y-4">
        {chatMessages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 text-xs sm:text-sm ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-xl gradient-gold flex items-center justify-center shrink-0 mt-0.5 shadow-md">
                  <Bot className="w-4 h-4 text-gray-950" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-4 space-y-2 leading-relaxed ${
                  isUser 
                    ? 'bg-amber-500 text-gray-950 font-medium rounded-tr-none' 
                    : 'glass-panel-warm border border-amber-500/20 text-gray-200 rounded-tl-none'
                }`}
              >
                {/* Message Header */}
                <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-1 mb-1">
                  <span className={`font-bold text-[11px] ${isUser ? 'text-gray-950' : 'text-amber-300'}`}>
                    {isUser ? 'Você (Gestor)' : 'FoodManager AI'}
                  </span>
                  <div className="flex items-center gap-2">
                    {msg.modelUsed && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-gray-300 font-mono">
                        {msg.modelUsed}
                      </span>
                    )}
                    {msg.confidence && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                        {msg.confidence.toUpperCase()}
                      </span>
                    )}
                    <span className={`text-[10px] ${isUser ? 'text-gray-900/60' : 'text-gray-500'}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                </div>

                {/* Message Body */}
                <div className="whitespace-pre-line text-xs sm:text-sm">
                  {msg.text.split('**').map((part, i) => 
                    i % 2 === 1 ? <strong key={i} className={isUser ? 'text-black' : 'text-white font-bold'}>{part}</strong> : part
                  )}
                </div>
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-amber-600 flex items-center justify-center shrink-0 mt-0.5 text-white">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Bubble */}
        {isLoading && (
          <div className="flex gap-3 justify-start items-center text-xs text-amber-300">
            <div className="w-8 h-8 rounded-xl gradient-gold flex items-center justify-center shrink-0 shadow-md">
              <Bot className="w-4 h-4 text-gray-950 animate-bounce" />
            </div>
            <div className="glass-panel-warm px-4 py-3 rounded-2xl border border-amber-500/30 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
              <span>Analisando dados com <strong>{activeProviderLabel}</strong>...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Box */}
      <form onSubmit={handleSend} className="glass-panel p-2 rounded-2xl border-white/15 flex items-center gap-2">
        <input 
          type="text"
          placeholder="Pergunte ao FoodManager AI (ex: 'Quanto vou gastar no sábado?', 'Qual o estoque de carne?')..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
          className="flex-1 bg-transparent px-3 py-2 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:hover:bg-amber-500 text-gray-950 font-bold transition-all shrink-0 active:scale-95"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* MODAL CONFIGURAÇÃO DO MODELO DE IA (Gemini / OpenRouter com modelo manual) */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-3xl p-6 w-full max-w-lg space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-amber-400" />
                <h3 className="font-serif font-bold text-base text-amber-200">
                  Configuração de Provedor & Modelo de IA
                </h3>
              </div>
            </div>

            <form onSubmit={handleSaveLLMConfig} className="space-y-4 text-xs">
              
              {/* Escolha do Provedor */}
              <div>
                <label className="block text-gray-300 font-bold mb-1.5">Selecione o Provedor de IA:</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setProvider('local')}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      provider === 'local' 
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold' 
                        : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    <span className="block font-semibold">Motor Local</span>
                    <span className="text-[10px] text-gray-500">Offline / Grátis</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProvider('gemini')}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      provider === 'gemini' 
                        ? 'bg-blue-500/20 border-blue-500 text-blue-300 font-bold' 
                        : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    <span className="block font-semibold">Google Gemini</span>
                    <span className="text-[10px] text-gray-500">API Oficial</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProvider('openrouter')}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      provider === 'openrouter' 
                        ? 'bg-purple-500/20 border-purple-500 text-purple-300 font-bold' 
                        : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    <span className="block font-semibold">OpenRouter</span>
                    <span className="text-[10px] text-gray-500">Qualquer Modelo</span>
                  </button>
                </div>
              </div>

              {/* Opções Gemini */}
              {provider === 'gemini' && (
                <div className="p-4 rounded-2xl bg-blue-950/20 border border-blue-500/30 space-y-3">
                  <div>
                    <label className="block text-gray-300 font-medium mb-1 flex items-center justify-between">
                      <span>Gemini API Key:</span>
                      <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-[10px] text-blue-400 hover:underline flex items-center gap-0.5">
                        Obter chave no Google AI Studio <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </label>
                    <input
                      type="password"
                      placeholder="AIzaSy..."
                      value={geminiKey}
                      onChange={(e) => setGeminiKey(e.target.value)}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 font-medium mb-1">Modelo do Gemini (Selecione ou digite manualmente):</label>
                    <div className="space-y-1.5">
                      <select
                        value={geminiModel}
                        onChange={(e) => setGeminiModel(e.target.value)}
                        className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none text-xs"
                      >
                        {popularGeminiModels.map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Ou digite o nome do modelo (ex: gemini-2.5-flash)"
                        value={geminiModel}
                        onChange={(e) => setGeminiModel(e.target.value)}
                        className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-1.5 text-white font-mono text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Opções OpenRouter */}
              {provider === 'openrouter' && (
                <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/30 space-y-3">
                  <div>
                    <label className="block text-gray-300 font-medium mb-1 flex items-center justify-between">
                      <span>OpenRouter API Key:</span>
                      <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer" className="text-[10px] text-purple-400 hover:underline flex items-center gap-0.5">
                        Obter chave no OpenRouter <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </label>
                    <input
                      type="password"
                      placeholder="sk-or-v1-..."
                      value={openRouterKey}
                      onChange={(e) => setOpenRouterKey(e.target.value)}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 font-medium mb-1">Modelo OpenRouter (Manual ou Lista):</label>
                    <div className="space-y-1.5">
                      <select
                        value={openRouterModel}
                        onChange={(e) => setOpenRouterModel(e.target.value)}
                        className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none text-xs"
                      >
                        {popularOpenRouterModels.map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Ou digite QUALQUER modelo (ex: anthropic/claude-3.7-sonnet, deepseek/deepseek-r1)"
                        value={openRouterModel}
                        onChange={(e) => setOpenRouterModel(e.target.value)}
                        className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-1.5 text-white font-mono text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsConfigModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-semibold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs shadow-md"
                >
                  Salvar Configuração
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
