# Curso Completo Fullstack: React + TypeScript + Node.js

Site de acompanhamento do curso (React + TypeScript + Vite, mobile first, PT-PT).

- **Progresso:** anel de percentagem, mapa dos módulos e avaliações comparadas com o objetivo de 80%.
- **Módulos:** resumo, importância, analogia e conceitos-chave.
- **Fluxos:** fluxogramas animados, um por módulo.
- **Praticar:** três modos, sempre com perguntas e opções sorteadas por ordem aleatória:
  - **Exercícios** com dicas progressivas;
  - **Revisão** das perguntas que erraste da última vez;
  - **Avaliação** de treino com 5 perguntas, sem dicas, correção no fim e comparação com os 80%.
- **Cartões:** flashcards baralhados, com filtro por módulo e progresso guardado.
- **Sincronização entre dispositivos:** o progresso (cartões, exercícios, revisões e avaliações de treino) é sincronizado através do Supabase com um código secreto.

Todos os dados estão em [`src/data.ts`](src/data.ts), alimentado pelos documentos de acompanhamento em [`docs/`](docs).

## Correr localmente

```bash
npm install
npm run dev
```

## Sincronização entre dispositivos (Supabase)

1. Cria um projeto gratuito em [supabase.com](https://supabase.com), ou reutiliza um que já tenhas (o SQL só cria objetos novos com o prefixo `fullstack_`).
2. No **SQL Editor**, corre o ficheiro [`supabase/migrations/001_fullstack_progresso_sync.sql`](supabase/migrations/001_fullstack_progresso_sync.sql).
   Cria a tabela `fullstack_progresso_sync` (fechada com RLS) e as funções `fullstack_obter_progresso` e `fullstack_guardar_progresso`.
3. Em **Project Settings → API Keys**, copia o *Project URL* e a **Publishable key** (`sb_publishable_…`).
   Nunca uses a *secret key* no site.
4. Na Vercel, em **Settings → Environment Variables**, cria `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`
   e volta a fazer deploy. Para testar localmente, copia `.env.example` para `.env.local`.
5. No site, separador **Progresso → Sincronização**: "Criar código" no primeiro dispositivo e
   "Copiar ligação" para abrir no segundo.

Como funciona: cada alteração tem a hora em que foi feita; ao sincronizar, o site junta o progresso local com o
guardado no Supabase e fica com a versão mais recente de cada cartão/exercício. Sincroniza ao abrir o site,
ao voltar ao separador, 2 segundos depois de cada alteração e no botão "Sincronizar agora".

## Deploy

Site: **https://curso-completo-full-stack-react-js.vercel.app**

Publicado na Vercel; cada push para `main` gera uma nova versão.

> Repositório público: nunca colocar aqui soluções de avaliações pendentes, credenciais, chaves ou IPs reais.
