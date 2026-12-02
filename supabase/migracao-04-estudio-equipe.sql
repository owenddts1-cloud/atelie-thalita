-- =====================================================================
-- Migração 04: "Ateliê" vira "Estúdio" nos textos salvos e profissionais no atendimento
-- Pode rodar mais de uma vez.
-- =====================================================================
alter table public.agenda add column if not exists profissionais jsonb not null default '[]'::jsonb;

-- textos salvos no banco (site, mensagens, local dos atendimentos)
update public.config set valor = replace(replace(replace(valor::text, 'Ateliê', 'Estúdio'), 'ateliê', 'estúdio'), 'ATELIÊ', 'ESTÚDIO')::jsonb
  where valor::text ~* 'ateliê';
update public.mensagens set titulo = replace(replace(titulo, 'Ateliê', 'Estúdio'), 'ateliê', 'estúdio'),
                            texto = replace(replace(texto, 'Ateliê', 'Estúdio'), 'ateliê', 'estúdio')
  where titulo ~* 'ateliê' or texto ~* 'ateliê';
update public.mensagens set texto = replace(texto, 'no Estúdio Thalita Gabriela.', 'no Estúdio Thalita Gabriela, com #{profissionais}.')
  where titulo = 'Confirmação de agendamento' and texto not like '%#{profissionais}%';
update public.agenda set local = 'Estúdio' where local = 'Ateliê';
update public.servicos set descricao = replace(replace(descricao, 'Ateliê', 'Estúdio'), 'ateliê', 'estúdio') where descricao ~* 'ateliê';
update public.fotos set legenda = replace(replace(legenda, 'Ateliê', 'Estúdio'), 'ateliê', 'estúdio') where legenda ~* 'ateliê';

-- calendário do iPhone/Google com as profissionais
drop function if exists public.agenda_ics(text);
create function public.agenda_ics(chave text)
returns table(id uuid, tipo text, data date, hora text, hora_fim text, titulo text, servico text,
              cliente text, telefone text, status text, local text, obs text, valor numeric, sinal numeric, pago numeric,
              profissionais jsonb, atualizado_em timestamptz)
language sql stable security definer set search_path = public
as $$
  select a.id, a.tipo, a.data, a.hora, a.hora_fim, a.titulo, a.servico,
         c.nome, c.telefone, a.status, a.local, a.obs, a.valor, a.sinal, a.pago, a.profissionais, a.atualizado_em
  from public.agenda a
  left join public.clientes c on c.id = a.cliente_id
  where length(coalesce(chave, '')) >= 24
    and chave = (select valor->>'ics_token' from public.config where config.chave = 'atelie')
    and a.tipo in ('atendimento', 'bloqueio')
    and a.status <> 'cancelado'
    and a.data >= current_date - 120
  order by a.data, a.hora;
$$;
revoke all on function public.agenda_ics(text) from public;
grant execute on function public.agenda_ics(text) to anon, authenticated;

select 'Migração 04 aplicada' as resultado;
