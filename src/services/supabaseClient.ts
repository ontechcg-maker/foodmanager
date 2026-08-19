import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { StorageService } from './storage';

let cachedClient: SupabaseClient | null = null;
let currentConfigKey: string = '';

export function getSupabaseCredentials(): { url: string; anonKey: string } {
  // 1. Prioridade: Variáveis de Ambiente do Vite (.env)
  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey };
  }

  // 2. Configurações salvas no LocalStorage pelo usuário na aba Configurações
  const settings = StorageService.getSettings();
  const dynamicUrl = settings?.supabaseConfig?.supabaseUrl || '';
  const dynamicKey = settings?.supabaseConfig?.supabaseAnonKey || '';

  return { url: dynamicUrl, anonKey: dynamicKey };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseCredentials();
  return Boolean(url && anonKey && url.startsWith('http') && anonKey.length > 20);
}

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseCredentials();

  if (!url || !anonKey || !url.startsWith('http')) {
    return null;
  }

  const keySignature = `${url}:${anonKey}`;
  if (cachedClient && currentConfigKey === keySignature) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true
      }
    });
    currentConfigKey = keySignature;
    return cachedClient;
  } catch (error) {
    console.error('Erro ao inicializar Supabase Client:', error);
    return null;
  }
}

export async function testSupabaseConnection(): Promise<{ success: boolean; message: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { 
      success: false, 
      message: 'Credenciais do Supabase não configuradas. Preencha a URL e a Anon Key.' 
    };
  }

  try {
    const { data, error } = await client.from('hotel_settings').select('id').limit(1);
    if (error) {
      // Se a tabela ainda não existir, o erro pode ser relation does not exist
      if (error.code === '42P01') {
        return {
          success: false,
          message: 'Conectado ao Supabase, mas as tabelas ainda não foram criadas. Execute o arquivo supabase_schema.sql no SQL Editor do Supabase.'
        };
      }
      return { success: false, message: `Erro do Supabase: ${error.message}` };
    }
    return { success: true, message: 'Conexão com Supabase PostgreSQL estabelecida com sucesso!' };
  } catch (err: any) {
    return { success: false, message: `Falha de rede ao conectar com Supabase: ${err?.message || err}` };
  }
}
