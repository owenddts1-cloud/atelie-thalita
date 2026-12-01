-- =====================================================================
-- Ateliê Thalita Gabriela - banco de dados (Supabase / Postgres)
-- Cole tudo no SQL Editor do Supabase e clique em "Run". Pode rodar de novo
-- sem perder dados: só cria o que ainda não existe.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- quem pode mexer no app (lista de e-mails) ----------
create table if not exists public.equipe (
  email text primary key,
  nome text,
  criado_em timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.equipe
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- atualiza "atualizado_em" sozinho ----------
create or replace function public.toca_atualizado()
returns trigger language plpgsql set search_path = public as $$
begin new.atualizado_em = now(); return new; end; $$;

-- ---------- clientes ----------
create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  telefone text,
  instagram text,
  origem text,
  aniversario text,              -- MM-DD
  obs text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- ---------- serviços (usados no site, no catálogo e nos orçamentos) ----------
create table if not exists public.servicos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text,
  preco numeric(10,2) not null default 0,
  duracao text,
  foto text,                     -- caminho do site (img/...) ou link do Storage
  icone text default 'pincel',
  destaque boolean not null default false,
  assunto text,                  -- usado na mensagem do WhatsApp do botão "Saiba mais"
  ordem int not null default 0,
  no_site boolean not null default true,
  no_catalogo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- ---------- agenda / atendimentos ----------
create table if not exists public.agenda (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references public.clientes(id) on delete set null,
  data date not null,
  hora text,
  servico text,
  valor numeric(10,2) not null default 0,
  sinal numeric(10,2) not null default 0,
  pagamento text,
  local text,
  status text not null default 'pendente',
  obs text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists agenda_data_idx on public.agenda (data);
create index if not exists agenda_cliente_idx on public.agenda (cliente_id);

-- ---------- documentos: orçamentos, pedidos e comprovantes ----------
create table if not exists public.documentos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('orcamento','pedido','comprovante')),
  numero int not null,
  cliente_id uuid references public.clientes(id) on delete set null,
  data date not null default current_date,
  evento date,
  itens jsonb not null default '[]'::jsonb,
  desconto numeric(10,2) not null default 0,
  sinal numeric(10,2) not null default 0,
  status text not null default 'rascunho',
  pagamento text,
  obs text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists documentos_data_idx on public.documentos (data);

-- ---------- financeiro: entradas e saídas avulsas ----------
create table if not exists public.lancamentos (
  id uuid primary key default gen_random_uuid(),
  data date not null default current_date,
  tipo text not null check (tipo in ('entrada','saida')),
  categoria text,
  descricao text,
  valor numeric(10,2) not null default 0,
  forma text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists lancamentos_data_idx on public.lancamentos (data);

-- ---------- fotos (galeria do site e do catálogo) ----------
create table if not exists public.fotos (
  id uuid primary key default gen_random_uuid(),
  url text not null,             -- img/... (fotos que vieram com o site) ou link do Storage
  caminho text,                  -- caminho no Storage, para apagar o arquivo junto
  categoria text not null default 'social',   -- noiva | penteado | social
  legenda text,
  link text,                     -- link do post no Instagram (opcional)
  ordem int not null default 0,
  no_site boolean not null default true,
  no_catalogo boolean not null default false,
  largura int,
  altura int,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- ---------- configurações (textos do site, Pix, condições) ----------
create table if not exists public.config (
  chave text primary key,        -- 'site' (público) | 'atelie' (privado)
  valor jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

-- gatilhos de atualizado_em
do $$
declare t text;
begin
  foreach t in array array['clientes','servicos','agenda','documentos','lancamentos','fotos','config'] loop
    execute format('drop trigger if exists toca_%1$s on public.%1$s', t);
    execute format('create trigger toca_%1$s before update on public.%1$s for each row execute function public.toca_atualizado()', t);
  end loop;
end $$;

-- =====================================================================
-- Segurança (RLS): só quem está na tabela "equipe" mexe nos dados.
-- O site (visitante sem login) só lê os serviços, fotos e textos públicos.
-- =====================================================================
alter table public.equipe      enable row level security;
alter table public.clientes    enable row level security;
alter table public.servicos    enable row level security;
alter table public.agenda      enable row level security;
alter table public.documentos  enable row level security;
alter table public.lancamentos enable row level security;
alter table public.fotos       enable row level security;
alter table public.config      enable row level security;

do $$
declare t text;
begin
  foreach t in array array['clientes','servicos','agenda','documentos','lancamentos','fotos','config'] loop
    execute format('drop policy if exists equipe_tudo on public.%I', t);
    execute format('create policy equipe_tudo on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists equipe_le on public.equipe;
create policy equipe_le on public.equipe for select to authenticated using (public.is_admin());

drop policy if exists publico_servicos on public.servicos;
create policy publico_servicos on public.servicos for select to anon, authenticated using (no_site);

drop policy if exists publico_fotos on public.fotos;
create policy publico_fotos on public.fotos for select to anon, authenticated using (no_site);

drop policy if exists publico_config on public.config;
create policy publico_config on public.config for select to anon, authenticated using (chave = 'site');

grant usage on schema public to anon, authenticated;
grant select on public.servicos, public.fotos, public.config to anon;
grant select, insert, update, delete on public.clientes, public.servicos, public.agenda, public.documentos, public.lancamentos, public.fotos, public.config to authenticated;
grant select on public.equipe to authenticated;
revoke insert, update, delete on public.equipe from anon, authenticated;
revoke insert, update, delete on public.clientes, public.agenda, public.documentos, public.lancamentos from anon;
revoke select on public.clientes, public.agenda, public.documentos, public.lancamentos, public.equipe from anon;

-- =====================================================================
-- Fotos: pasta "fotos" no Storage (leitura pública, envio só da equipe)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 8388608, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists fotos_equipe_envia on storage.objects;
create policy fotos_equipe_envia on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and public.is_admin());
drop policy if exists fotos_equipe_altera on storage.objects;
create policy fotos_equipe_altera on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and public.is_admin()) with check (bucket_id = 'fotos' and public.is_admin());
drop policy if exists fotos_equipe_apaga on storage.objects;
create policy fotos_equipe_apaga on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and public.is_admin());

-- =====================================================================
-- Quem entra no app. Troque/adicione o e-mail da Thalita aqui.
-- =====================================================================
insert into public.equipe (email, nome) values
  ('lanuci321@gmail.com', 'Guilherme')
on conflict (email) do nothing;
-- insert into public.equipe (email, nome) values ('EMAIL-DA-THALITA@gmail.com', 'Thalita') on conflict do nothing;

-- =====================================================================
-- Dados iniciais (só entram se as tabelas estiverem vazias)
-- =====================================================================
insert into public.servicos (nome, descricao, duracao, foto, icone, destaque, assunto, ordem, preco, no_site, no_catalogo)
select * from (values
('Maquiagem social','Make completa com preparação de pele e produtos profissionais, feita para durar a festa inteira.','1h','img/social-iluminada.webp','pincel',false,'a maquiagem social',1,0,true,true),
('Maquiagem + penteado','O combo mais pedido: make completa e penteado no mesmo atendimento, por um valor melhor que separado.','2h','img/social-ondas.webp','paleta',true,'o combo de maquiagem e penteado',2,0,true,true),
('Penteado','Preso, semipreso, tranças ou ondas, com acabamento que segura até o fim da noite.','1h','img/penteado-perolas.webp','pente',false,'o penteado',3,0,true,true),
('Noivas','Atendimento exclusivo, com teste de make antes do grande dia e conversa para entender o seu estilo.','3h','img/noiva-lirios.webp','anel',false,'a maquiagem e o penteado de noiva',4,0,true,true),
('Madrinhas e mães','Make e penteado combinando com a noiva, com valor especial para grupos.','2h','img/noiva-robe.webp','grupo',false,'maquiagem para madrinhas e mães dos noivos',5,0,true,true),
('Formatura e 15 anos','Pele bonita nas fotos e no flash, com make e penteado pensados para a festa.','2h','img/social-batom.webp','capelo',false,'maquiagem para formatura e 15 anos',6,0,true,true)
) v(nome, descricao, duracao, foto, icone, destaque, assunto, ordem, preco, no_site, no_catalogo)
where not exists (select 1 from public.servicos);

insert into public.fotos (url, categoria, legenda, ordem, no_site, no_catalogo, largura, altura)
select * from (values
('img/noiva-lirios.webp','noiva','Noiva com vestido de renda e buquê de lírios',1,true,true,351,468),
('img/penteado-perolas.webp','penteado','Coque alto com faixa de pérolas',2,true,true,281,374),
('img/noiva-veu-longo.webp','noiva','Noiva com véu longo e buquê de orquídeas',3,true,true,351,468),
('img/penteado-cachos-flores.webp','penteado','Coque de cachos com flores',4,true,true,281,375),
('img/noiva-robe-buque.webp','noiva','Noiva de robe com o buquê',5,true,true,350,468),
('img/noiva-pincel.webp','noiva','Noiva sorrindo durante a maquiagem',6,true,true,351,468),
('img/penteado-cachos-longos.webp','penteado','Cachos longos definidos',7,true,true,280,374),
('img/noiva-brinco.webp','noiva','Noiva colocando o brinco',8,true,true,351,468),
('img/noiva-lirios-sentada.webp','noiva','Noiva sentada com buquê de lírios',9,true,true,351,468),
('img/penteado-cachos-coque.webp','penteado','Coque de cachos ruivos',10,true,true,281,375),
('img/make-aplicacao.webp','social','Thalita aplicando delineado',11,true,true,281,374),
('img/noiva-robe-sofa.webp','noiva','Noiva de robe no sofá',12,true,true,351,468),
('img/penteado-perolas-coque.webp','penteado','Coque com faixa de pérolas, vista lateral',13,true,false,281,374),
('img/penteado-cachos-estilista.webp','penteado','Penteado de cachos sendo finalizado',14,true,false,281,373),
('img/noiva-buque.webp','noiva','Noiva ruiva com buquê branco',15,true,false,438,486),
('img/social-rosada.webp','social','Maquiagem social com olhos rosados',16,true,false,439,497),
('img/noiva-igreja.webp','noiva','Noiva no altar com copos-de-leite',17,true,false,434,580),
('img/social-batom.webp','social','Make com batom vinho',18,true,false,434,580),
('img/noiva-cachos.webp','noiva','Noiva sorrindo com cabelo cacheado',19,true,false,439,555),
('img/social-cacheada.webp','social','Make suave em cabelo cacheado',20,true,false,434,580),
('img/noiva-renda.webp','noiva','Noiva com vestido de renda',21,true,false,439,485),
('img/social-trancas.webp','penteado','Make social com tranças',22,true,false,437,532),
('img/noiva-carro.webp','noiva','Noiva no carro a caminho da cerimônia',23,true,false,434,580),
('img/social-iluminada.webp','social','Pele iluminada e delineado',24,true,false,434,580),
('img/noiva-robe.webp','noiva','Noiva de robe com copos-de-leite',25,true,false,439,486),
('img/social-ondas.webp','social','Make com cabelo em ondas',26,true,false,434,580),
('img/noiva-ombro.webp','noiva','Noiva com vestido ombro a ombro',27,true,false,434,580),
('img/social-gloss.webp','social','Make com gloss e pele radiante',28,true,false,434,580),
('img/noiva-jardim.webp','noiva','Noiva no jardim com buquê',29,true,false,434,580),
('img/social-pele.webp','social','Make com pele iluminada',30,true,false,437,489),
('img/noiva-loira.webp','noiva','Noiva loira com cabelo ondulado',31,true,false,437,450),
('img/social-sorriso.webp','social','Make social sorridente',32,true,false,434,580),
('img/noiva-tomaraque.webp','noiva','Noiva com vestido tomara que caia',33,true,false,434,586),
('img/social-cachos-soltos.webp','social','Make para festa com cachos soltos',34,true,false,434,580),
('img/noiva-flores-laranja.webp','noiva','Noiva com buquê de gérberas',35,true,false,438,555),
('img/noiva-sorriso.webp','noiva','Noiva sorrindo com buquê',36,true,false,434,580),
('img/detalhe-pinceis.webp','social','Pincéis e esponjas do ateliê',37,true,false,351,468)
) v(url, categoria, legenda, ordem, no_site, no_catalogo, largura, altura)
where not exists (select 1 from public.fotos);

insert into public.config (chave, valor) values ('site', '{"hero_olho": "Ateliê de maquiagem e penteado · Sarzedo, MG", "hero_titulo": "Maquiagem que dura *a festa inteira.*", "hero_texto": "Preparação de pele completa, produtos profissionais e atendimento com hora marcada, feito só para você.", "hero_selo": "Ateliê Make Up", "foto_hero": "img/thalita-arco.webp", "diferenciais": "Preparação de pele completa\nProdutos profissionais e importados\nHora marcada e pontualidade\nNoivas, madrinhas e festas\nNota 5,0 no Google", "serv_titulo": "Para cada ocasião, *a sua melhor versão*", "serv_texto": "Toda maquiagem inclui preparação de pele. Arraste para o lado, escolha o serviço e receba o orçamento no WhatsApp.", "mostrar_precos": false, "noiva_titulo": "O seu grande dia começa *no ateliê*", "foto_noiva": "img/noiva-veu.webp", "sobre_titulo": "Prazer, *Thalita Gabriela*", "sobre_texto": "Maquiadora e cabeleireira em Sarzedo, a Thalita atende no ateliê do Centro, sempre com hora marcada, para dar a cada cliente o tempo e a atenção que o momento pede.\n\nO foco é uma pele bonita e natural, que resolve olheiras e marcas sem pesar, e uma make que aguenta a festa do começo ao fim.", "foto_sobre": "img/thalita-familia.webp", "agendar_texto": "As datas de sábado e de casamento costumam fechar primeiro. Chame com antecedência e deixe o resto com a Thalita.", "atendimento": "Somente com hora marcada", "endereco": "Rua Geraldo Nassif Salomão, 20, Centro, Sarzedo, MG", "whatsapp": "5531996919309", "instagram": "make.thalita", "site_url": "https://makeupthalita.pages.dev", "cat_titulo": "Catálogo de serviços", "cat_frase": "maquiagem que dura a festa inteira", "foto_capa_catalogo": "img/thalita-arco.webp", "cat_sobre": "Maquiadora e cabeleireira em Sarzedo, a Thalita atende no ateliê do Centro, sempre com hora marcada, para dar a cada cliente o tempo e a atenção que o momento pede. O foco é uma pele bonita e natural, que resolve olheiras e marcas sem pesar, e uma make que aguenta a festa do começo ao fim.", "nota": "5,0"}'::jsonb), ('atelie', '{"pix": "", "validade": 7, "condicoes": "A data fica reservada após o pagamento do sinal. O restante é pago no dia do atendimento.", "meta_mes": 0}'::jsonb) on conflict (chave) do nothing;

-- =====================================================================
-- Para o chatbot (n8n): horários ocupados de um dia, sem nome de cliente
-- =====================================================================
create or replace function public.agenda_do_dia(dia date)
returns table(hora text, servico text)
language sql stable security definer set search_path = public
as $$
  select a.hora, a.servico from public.agenda a
  where a.data = dia and a.status <> 'cancelado'
  order by a.hora;
$$;
revoke all on function public.agenda_do_dia(date) from public;
grant execute on function public.agenda_do_dia(date) to anon, authenticated;

select 'Pronto! Banco do Ateliê criado.' as resultado;
