# 🌾 FOODMANAGER AI
> **Sistema Inteligente de Gestão de Restaurante e A&B para Hotel Fazenda**

![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)

---

## 📖 Visão Geral

O **FOODMANAGER AI** foi desenvolvido sob medida para a dinâmica gastronômica e operacional de **Hotéis Fazenda, Pousadas de Campo e Resorts Rurais**. O sistema resolve o maior gargalo do setor: a volatilidade de hóspedes entre dias de semana e fins de semana, prevenindo desperdícios de alimentos e maximizando a rentabilidade do A&B.

---

## 🍽️ Modelo Gastronômico Híbrido

```
☕ CAFÉ DA MANHÃ COLONIAL (Repasse Hotelaria R$ 30,00/pax)
     ➕
🍲 BUFFET LIVRE COM PREÇO ÚNICO (Almoço R$ 68,00/pax | Jantar R$ 55,00/pax)
     ➕
🍺 TIRA-GOSTOS & PETISCOS AVULSOS (Bar & Piscina com Ficha Técnica Própria)
```

---

## ✨ Principais Funcionalidades

* 🧠 **IA Heurística & LLM (Google Gemini & OpenRouter)**: Motor preditivo de escolhas de pratos por histórico de consumo e chat com assistente gastronômico executivo.
* 🏨 **Sincronização PMS (Property Management System)**: Importação de hóspedes, adultos, crianças e restrições alimentares (intolerâncias/alergias).
* 📋 **Fichas Técnicas Operacionais A&B**: Custos diretos (insumos com fator de correção/rendimento), rateio indireto (mão de obra, energia/gás) e matriz de precificação (Markup Mínimo, Ideal e Premium).
* 🍲 **Planejamento de Produção & Mise en Place**: Cálculo de kg brutos necessários com margem de segurança configurável.
* 📱 **Disparo Comercial via WhatsApp**: Geração e envio de ordens de compra formatadas para os fornecedores com melhor cotação.
* 🖨️ **Layout de Impressão A4 Profissional**:
  * Ordem de Produção e Checklist da Cozinha `[ ]`.
  * Ficha Técnica Operacional A&B.
  * DRE Executivo do Restaurante.
  * Ordem de Compra para Fornecedores.
* ☁️ **Supabase PostgreSQL Cloud**: Sincronização em tempo real para múltiplos dispositivos (garçons, cozinha, almoxarifado e gerência).

---

## 🚀 Como Executar

### 💻 Desenvolvimento Local
```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente (.env)
cp .env.example .env

# 3. Iniciar servidor Vite
npm run dev
```
Acesse: `http://localhost:5173/`

---

### 🐳 Execução via Docker / Docker Compose
```bash
docker compose up -d --build
```
Acesse: `http://localhost:8080/`

---

## 🗄️ Configuração do Banco de Dados (Supabase)

1. Crie seu projeto em [Supabase](https://supabase.com).
2. Abra o **SQL Editor** no painel do Supabase.
3. Execute o script [`supabase_schema.sql`](./supabase_schema.sql).
4. Copie a **Project URL** e a chave **anon public** para o seu arquivo `.env` ou configure direto na aba **Configurações → Supabase** do sistema.

---

## 🛠️ Stack Tecnológica

* **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Canvas Confetti.
* **Backend & Database**: Supabase (PostgreSQL), Row Level Security (RLS).
* **IA & LLM**: Google Gemini API, OpenRouter API (Claude 3.7, GPT-4o, DeepSeek R1).
* **Infraestrutura**: Docker Multi-stage, Nginx Alpine, Vercel/Netlify Ready.

---

## 📄 Licença
Distribuído sob licença proprietária para Ontech Maker / FoodManager AI.
