-- =====================================================================
-- Migração 02: agenda completa, anamnese, mensagens, anexos e uso do banco
-- Pode rodar mais de uma vez sem perder dados.
-- =====================================================================

-- agenda: fim do horário, tipo (atendimento | bloqueio | espera), título e valor pago
alter table public.agenda add column if not exists hora_fim text;
alter table public.agenda add column if not exists tipo text not null default 'atendimento';
alter table public.agenda add column if not exists titulo text;
alter table public.agenda add column if not exists pago numeric(10,2);
alter table public.agenda alter column data drop not null;
do $$ begin
  alter table public.agenda add constraint agenda_tipo_ok check (tipo in ('atendimento','bloqueio','espera'));
exception when duplicate_object then null; end $$;
create index if not exists agenda_tipo_data_idx on public.agenda (tipo, data);

-- clientes: ficha de anamnese
alter table public.clientes add column if not exists anamnese jsonb not null default '{}'::jsonb;
create index if not exists clientes_telefone_idx on public.clientes (telefone);

-- mensagens pré-definidas
create table if not exists public.mensagens (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  texto text not null default '',
  anexo_url text,
  anexo_nome text,
  anexo_caminho text,
  ordem int not null default 0,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
alter table public.mensagens enable row level security;
drop policy if exists equipe_tudo on public.mensagens;
create policy equipe_tudo on public.mensagens for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.mensagens to authenticated;
revoke all on public.mensagens from anon;
drop trigger if exists toca_mensagens on public.mensagens;
create trigger toca_mensagens before update on public.mensagens for each row execute function public.toca_atualizado();

insert into public.mensagens (titulo, texto, ordem)
select * from (values
('Confirmação de agendamento', E'Oi, #{cliente}! Tudo bem?\n\nConfirmado o seu horário de #{servico} #{data_horario}, no Estúdio Thalita Gabriela.\n\n📍 #{endereco}\n\nSerá um enorme prazer te atender! 💛', 1),
('Lembrete do dia anterior', E'Oi, #{cliente}! Passando para lembrar do seu horário amanhã: #{servico} #{data_horario}.\n\nVenha com o rosto limpo, sem maquiagem. Qualquer imprevisto, me avise por aqui. Até amanhã!', 2),
('Não atrasar!', E'✨ Aviso importante ✨\n\nAmanhã a agenda estará bem apertada, com horários em sequência. Por isso, peço com carinho que chegue no horário combinado (#{hora}), para o seu atendimento ficar perfeito sem atrasar as próximas clientes. Obrigada! 💛', 3),
('Retorno após atendimento', E'#{cliente}, tudo bem com você? 🥰\n\nO motivo do meu contato é para ter um retorno seu: deu tudo certo com a make? Se puder, deixe sua avaliação no Google, ajuda muito o estúdio:\n#{avaliar}', 4),
('Sinal para reservar', E'Oi, #{cliente}! Para reservar o seu horário de #{servico} (#{data} às #{hora}), o sinal é de #{sinal}.\n\nPix: #{pix}\n\nAssim que receber, sua data fica garantida. 💛', 5),
('Cobrança gentil', E'Oi, #{cliente}! Tudo bem? Passando para lembrar do valor de #{restante} referente a #{servico}. Pix: #{pix}. Qualquer dúvida, estou à disposição!', 6),
('Feliz aniversário', E'Feliz aniversário, #{cliente}! 🎉 Que o seu novo ano seja lindo como você. Um beijo da Thalita!', 7),
('Catálogo e site', E'Oi, #{cliente}! Aqui estão os serviços e os trabalhos do estúdio:\n\n#{site}\nInstagram: #{instagram}\n\nQualquer dúvida, é só me chamar!', 8)
) v(titulo, texto, ordem)
where not exists (select 1 from public.mensagens);

-- arquivos para mandar junto com as mensagens (PDF, imagens)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('anexos', 'anexos', true, 10485760, array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 10485760, allowed_mime_types = array['application/pdf','image/jpeg','image/png','image/webp'];
drop policy if exists anexos_equipe_envia on storage.objects;
create policy anexos_equipe_envia on storage.objects for insert to authenticated with check (bucket_id = 'anexos' and public.is_admin());
drop policy if exists anexos_equipe_apaga on storage.objects;
create policy anexos_equipe_apaga on storage.objects for delete to authenticated using (bucket_id = 'anexos' and public.is_admin());

-- chatbot: horários ocupados do dia (atendimentos e bloqueios, sem nome de cliente)
drop function if exists public.agenda_do_dia(date);
create function public.agenda_do_dia(dia date)
returns table(hora text, hora_fim text, servico text)
language sql stable security definer set search_path = public
as $$
  select a.hora, a.hora_fim, case when a.tipo = 'bloqueio' then 'ocupado' else a.servico end
  from public.agenda a
  where a.data = dia and a.status <> 'cancelado' and a.tipo in ('atendimento','bloqueio')
  order by a.hora;
$$;
revoke all on function public.agenda_do_dia(date) from public;
grant execute on function public.agenda_do_dia(date) to anon, authenticated;

-- uso do banco e das fotos (só a equipe vê)
create or replace function public.uso_armazenamento()
returns json
language plpgsql stable security definer set search_path = public, storage
as $$
declare r json;
begin
  if not public.is_admin() then raise exception 'sem acesso'; end if;
  select json_build_object(
    'banco_bytes', pg_database_size(current_database()),
    'arquivos_bytes', coalesce((select sum((metadata->>'size')::bigint) from storage.objects), 0),
    'arquivos_qtd', (select count(*) from storage.objects),
    'linhas', json_build_object(
      'clientes', (select count(*) from public.clientes),
      'agenda', (select count(*) from public.agenda),
      'documentos', (select count(*) from public.documentos),
      'lancamentos', (select count(*) from public.lancamentos),
      'fotos', (select count(*) from public.fotos),
      'mensagens', (select count(*) from public.mensagens)
    )
  ) into r;
  return r;
end $$;
revoke all on function public.uso_armazenamento() from public;
grant execute on function public.uso_armazenamento() to authenticated;

select 'Migração 02 aplicada' as resultado;
