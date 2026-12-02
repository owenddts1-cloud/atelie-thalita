-- =====================================================================
-- Migração 05: o nome passa a ser "Studio" (no lugar de Estúdio/Ateliê) nos textos salvos
-- Pode rodar mais de uma vez.
-- =====================================================================
update public.config set valor = replace(replace(replace(replace(replace(replace(valor::text,
    'Estúdio', 'Studio'), 'estúdio', 'Studio'), 'ESTÚDIO', 'STUDIO'), 'Ateliê', 'Studio'), 'ateliê', 'Studio'), 'ATELIÊ', 'STUDIO')::jsonb
  where valor::text ~* '(estúdio|ateliê)';
update public.mensagens set
    titulo = replace(replace(replace(replace(titulo, 'Estúdio', 'Studio'), 'estúdio', 'Studio'), 'Ateliê', 'Studio'), 'ateliê', 'Studio'),
    texto  = replace(replace(replace(replace(texto,  'Estúdio', 'Studio'), 'estúdio', 'Studio'), 'Ateliê', 'Studio'), 'ateliê', 'Studio')
  where titulo ~* '(estúdio|ateliê)' or texto ~* '(estúdio|ateliê)';
update public.agenda set local = 'Studio' where local in ('Estúdio', 'Ateliê');
update public.servicos set descricao = replace(replace(replace(replace(descricao, 'Estúdio', 'Studio'), 'estúdio', 'Studio'), 'Ateliê', 'Studio'), 'ateliê', 'Studio') where descricao ~* '(estúdio|ateliê)';
update public.fotos set legenda = replace(replace(replace(replace(legenda, 'Estúdio', 'Studio'), 'estúdio', 'Studio'), 'Ateliê', 'Studio'), 'ateliê', 'Studio') where legenda ~* '(estúdio|ateliê)';
select 'Migração 05 aplicada' as resultado;
