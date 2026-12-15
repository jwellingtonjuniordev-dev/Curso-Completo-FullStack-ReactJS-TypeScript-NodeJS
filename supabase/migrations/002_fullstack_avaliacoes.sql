-- =====================================================================
-- Avaliações oficiais dentro do site, com correção no servidor
-- Correr uma vez no Supabase (SQL Editor), depois do 001.
-- =====================================================================
-- As perguntas estão em src/data.ts (repositório público). As soluções e as
-- explicações ficam SÓ aqui, na tabela fullstack_avaliacoes_chave, que está
-- fechada (RLS ligado e sem políticas). O site só lhes chega através de
-- fullstack_entregar_avaliacao, que primeiro regista a entrega e só depois
-- devolve a correção. Só conta a primeira entrega de cada avaliação.
--
-- As soluções de cada avaliação NUNCA vão para o repositório: o professor
-- insere-as diretamente no Supabase, por exemplo:
--
--   insert into public.fullstack_avaliacoes_chave (prova_id, corretas, explicacoes)
--   values ('1.2-T1', '{0,2,3,1,2}',
--     '[{"porque":"…","outras":"…","rever":"…"}, … 5 entradas …]');
--
-- Só cria objetos novos com o prefixo "fullstack_".

create table if not exists public.fullstack_avaliacoes_chave (
  prova_id    text primary key check (prova_id ~ '^[0-9]+\.[0-9]+-T[0-9]+$'),
  corretas    smallint[] not null check (cardinality(corretas) = 5 and 0 <= all(corretas) and 3 >= all(corretas)),
  -- Uma entrada por pergunta: {"porque": "...", "outras": "...", "rever": "..."}
  explicacoes jsonb not null check (jsonb_typeof(explicacoes) = 'array' and jsonb_array_length(explicacoes) = 5),
  criada_em   timestamptz not null default now()
);

create table if not exists public.fullstack_avaliacoes_entregas (
  prova_id    text primary key references public.fullstack_avaliacoes_chave (prova_id),
  respostas   smallint[] not null,
  certas      smallint not null,
  total       smallint not null,
  nota        smallint not null,
  entregue_em timestamptz not null default now()
);

alter table public.fullstack_avaliacoes_chave enable row level security;
alter table public.fullstack_avaliacoes_entregas enable row level security;
revoke all on public.fullstack_avaliacoes_chave from anon, authenticated;
revoke all on public.fullstack_avaliacoes_entregas from anon, authenticated;

-- Entrega as respostas (0 = A … 3 = D) e devolve a correção.
-- Se a avaliação já tiver sido entregue, ignora as respostas novas e devolve a
-- correção da primeira entrega (as tentativas antigas nunca são substituídas).
create or replace function public.fullstack_entregar_avaliacao(p_prova text, p_respostas smallint[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_chave   public.fullstack_avaliacoes_chave;
  v_entrega public.fullstack_avaliacoes_entregas;
  v_certas  smallint := 0;
begin
  select * into v_chave from public.fullstack_avaliacoes_chave where prova_id = p_prova;
  if not found then
    raise exception 'Esta avaliação ainda não tem correção registada';
  end if;

  select * into v_entrega from public.fullstack_avaliacoes_entregas where prova_id = p_prova;
  if not found then
    if p_respostas is null or cardinality(p_respostas) <> 5
       or not (0 <= all(p_respostas) and 3 >= all(p_respostas)) then
      raise exception 'Respostas inválidas: são precisas 5 respostas entre 0 (A) e 3 (D)';
    end if;
    for i in 1..5 loop
      if p_respostas[i] = v_chave.corretas[i] then
        v_certas := v_certas + 1;
      end if;
    end loop;
    insert into public.fullstack_avaliacoes_entregas (prova_id, respostas, certas, total, nota)
    values (p_prova, p_respostas, v_certas, 5, round(v_certas * 100.0 / 5))
    returning * into v_entrega;
  end if;

  return jsonb_build_object(
    'respostas',   to_jsonb(v_entrega.respostas),
    'corretas',    to_jsonb(v_chave.corretas),
    'explicacoes', v_chave.explicacoes,
    'certas',      v_entrega.certas,
    'total',       v_entrega.total,
    'nota',        v_entrega.nota,
    'entregue_em', v_entrega.entregue_em
  );
end;
$$;

revoke all on function public.fullstack_entregar_avaliacao(text, smallint[]) from public;
grant execute on function public.fullstack_entregar_avaliacao(text, smallint[]) to anon, authenticated;
