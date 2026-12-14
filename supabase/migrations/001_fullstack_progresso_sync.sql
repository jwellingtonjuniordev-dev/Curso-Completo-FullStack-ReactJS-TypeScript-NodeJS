-- =====================================================================
-- Sincronização do progresso do site entre dispositivos
-- Correr uma vez no Supabase: SQL Editor → New query → colar → Run.
-- =====================================================================
-- Cada linha guarda o progresso (JSON) associado a um código secreto.
-- A tabela fica fechada (RLS ligado e sem políticas): o site só lhe
-- acede através das duas funções abaixo, que exigem o código exato.
-- Assim ninguém consegue listar os códigos nem ler o progresso de outros.
--
-- Pode ser corrido num projeto Supabase já usado por outra aplicação:
-- só cria objetos novos com o prefixo "fullstack_" e não altera nada existente.

create table if not exists public.fullstack_progresso_sync (
  codigo        text primary key check (codigo ~ '^[A-Z0-9]{5}(-[A-Z0-9]{5}){3}$'),
  dados         jsonb not null,
  atualizado_em timestamptz not null default now()
);

alter table public.fullstack_progresso_sync enable row level security;
revoke all on public.fullstack_progresso_sync from anon, authenticated;

-- Lê o progresso de um código (null se ainda não existir).
create or replace function public.fullstack_obter_progresso(p_codigo text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select dados from public.fullstack_progresso_sync where codigo = p_codigo;
$$;

-- Grava (cria ou substitui) o progresso de um código.
create or replace function public.fullstack_guardar_progresso(p_codigo text, p_dados jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_codigo !~ '^[A-Z0-9]{5}(-[A-Z0-9]{5}){3}$' then
    raise exception 'Código de sincronização inválido';
  end if;
  if jsonb_typeof(p_dados) <> 'object' or pg_column_size(p_dados) > 512 * 1024 then
    raise exception 'Dados de progresso inválidos ou demasiado grandes';
  end if;

  insert into public.fullstack_progresso_sync as p (codigo, dados, atualizado_em)
  values (p_codigo, p_dados, now())
  on conflict (codigo) do update
    set dados = excluded.dados, atualizado_em = now();
end;
$$;

revoke all on function public.fullstack_obter_progresso(text) from public;
revoke all on function public.fullstack_guardar_progresso(text, jsonb) from public;
grant execute on function public.fullstack_obter_progresso(text) to anon, authenticated;
grant execute on function public.fullstack_guardar_progresso(text, jsonb) to anon, authenticated;
