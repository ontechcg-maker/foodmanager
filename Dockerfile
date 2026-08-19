# ==============================================================================
# FOODMANAGER AI — DOCKERFILE MULTI-STAGE (PRODUÇÃO OTIMIZADA)
# ==============================================================================

# ESTÁGIO 1: Build da Aplicação React / Vite
FROM node:22-alpine AS builder

WORKDIR /app

# Instalação de dependências
COPY package.json package-lock.json ./
RUN npm ci

# Variáveis de Build para o Vite
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_GEMINI_API_KEY
ARG VITE_OPENROUTER_API_KEY

ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY
ENV VITE_GEMINI_API_KEY=$VITE_GEMINI_API_KEY
ENV VITE_OPENROUTER_API_KEY=$VITE_OPENROUTER_API_KEY

# Cópia do código-fonte e compilação de produção
COPY . .
RUN npm run build

# ESTÁGIO 2: Servidor Nginx Leve de Produção
FROM nginx:alpine AS runner

# Remove a configuração padrão do Nginx
RUN rm -rf /etc/nginx/conf.d/*

# Copia a configuração customizada do Nginx com suporte a SPA e Gzip
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia os arquivos compilados do estágio anterior
COPY --from=builder /app/dist /usr/share/nginx/html

# Exposição da porta padrão web
EXPOSE 80

# Inicialização do Nginx
CMD ["nginx", "-g", "daemon off;"]
