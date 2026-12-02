-- =====================================================================
-- Migração 03: agenda do app aparecendo no Calendário do iPhone e no Google Agenda
-- O app gera um link secreto (config 'atelie' -> ics_token). Quem tiver o link
-- vê os horários; sem o link, nada sai do banco. Pode rodar mais de uma vez.
-- =====================================================================
drop function if exists public.agenda_ics(text);
create function public.agenda_ics(chave text)
returns table(id uuid, tipo text, data date, hora text, hora_fim text, titulo text, servico text,
              cliente text, telefone text, status text, local text, obs text, valor numeric, sinal numeric, pago numeric,
              atualizado_em timestamptz)
language sql stable security definer set search_path = public
as $$
  select a.id, a.tipo, a.data, a.hora, a.hora_fim, a.titulo, a.servico,
         c.nome, c.telefone, a.status, a.local, a.obs, a.valor, a.sinal, a.pago, a.atualizado_em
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

select 'Migração 03 aplicada' as resultado;
