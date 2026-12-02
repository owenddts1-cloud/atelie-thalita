# Estúdio Thalita Gabriela: site + app

Tudo fica num endereço só:

- **Site:** `https://makeupthalita.pages.dev`
- **App da Thalita:** `https://makeupthalita.pages.dev/app`

O banco de dados é o Supabase (projeto `qcnckzzjsrlqouxqseej`). Ele já está criado, com as tabelas, a segurança, a pasta de fotos, os 6 serviços, as 37 fotos da galeria e os textos do site.

## O que tem em cada pasta

| Pasta ou arquivo | O que é |
|---|---|
| `index.html`, `img/`, `fonts/` | O site |
| `cms.js` | Faz o site ler textos, serviços e fotos do app |
| `config.js` | Endereço e chave pública do Supabase (usado pelo site e pelo app) |
| `app/` | O app: agenda, clientes, documentos, financeiro, serviços, fotos, catálogo e site |
| `supabase/schema.sql` | O banco inteiro. Pode rodar de novo sem perder nada |
| `_headers` | Configuração de cache e segurança da Cloudflare |

## Passo 1. Criar o seu login no app (Supabase, 2 minutos)

1. Abra o Supabase, entre no projeto e vá em **Authentication → Users → Add user → Create new user**.
2. Coloque `lanuci321@gmail.com` e uma senha. Marque **Auto Confirm User** e clique em **Create user**.
3. Ainda em Authentication, abra **URL Configuration**:
   - **Site URL:** `https://makeupthalita.pages.dev/app/`
   - **Redirect URLs:** adicione `https://makeupthalita.pages.dev/app/**`
   - Clique em **Save**. Isso faz o "Esqueci a senha" funcionar.

Para dar acesso à Thalita:

1. Crie o usuário dela do mesmo jeito.
2. Abra **SQL Editor → New query**, cole a linha abaixo trocando o e-mail e clique em **Run**:

```sql
insert into public.equipe (email, nome) values ('EMAIL-DA-THALITA@gmail.com', 'Thalita');
```

Só os e-mails dessa lista conseguem entrar no app. Mesmo que alguém crie uma conta, não vê nada.

## Passo 2. Onde o site fica no ar (Cloudflare Pages, grátis e sem selo)

O site e o app ficam no projeto **makeupthalita** da Cloudflare Pages (`https://makeupthalita.pages.dev`).

Para publicar uma versão nova:

1. Entre em https://dash.cloudflare.com e abra **Workers & Pages → makeupthalita**.
2. Clique em **Create deployment** (ou **Upload assets**).
3. Arraste a pasta do site (ou o zip) e clique em **Deploy**.

Textos, fotos, serviços e preços **não precisam disso**: a Thalita muda pelo app e o site atualiza sozinho.

Para trocar o endereço, por exemplo para um domínio próprio, troque o endereço novo em três lugares:

- no arquivo `config.js` (linha `site:`);
- no app, aba **Site → Contato → Endereço do site**;
- no Supabase, em **URL Configuration** (Passo 1).

## Passo 3 (opcional). Ligar ao GitHub

Em **Workers & Pages → Create → Pages → Connect to Git**, escolha o repositório `owenddts1-cloud/atelie-thalita`.

- Build command: vazio.
- Output directory: `/`

A partir daí, toda mudança no GitHub vai para o ar sozinha.

## Passo 4. Instalar o app no celular da Thalita

Abra `https://makeupthalita.pages.dev/app` no celular e faça login.

- **Android (Chrome):** menu ⋮ → **Adicionar à tela inicial**.
- **iPhone (Safari):** botão compartilhar → **Adicionar à Tela de Início**.

O app fica com o ícone do estúdio, como um aplicativo normal.

## Como a Thalita usa no dia a dia

| Aba | Para que serve |
|---|---|
| **Hoje** | Agenda do dia, orçamentos para cobrar e aniversários |
| **Agenda** | Marcar atendimentos. Depois do atendimento, mude para "realizado": aí ele entra no financeiro |
| **Clientes** | Ficha de cada cliente, histórico e quanto já investiu |
| **Documentos** | Orçamento, pedido e comprovante em PDF, mais o relatório do período em PDF |
| **Financeiro** | Receita, despesas, lucro, a receber, meta do mês, gráficos, relatório em PDF e planilha |
| **Serviços** | Nome, preço, duração, foto e se aparece no site e no catálogo |
| **Fotos** | Enviar fotos novas, escolher o que vai no site e no catálogo e mudar a ordem |
| **Catálogo** | Escolher serviços e fotos, textos e capa, e gerar o PDF com QR do WhatsApp, Instagram e site |
| **Site** | Mudar todos os textos, as fotos principais, o WhatsApp, o Instagram e o endereço |
| **Conta e backup** | Planilhas (Excel), cópia de segurança completa e restaurar |

## Segurança dos dados

- Os dados ficam no Supabase, na nuvem. Trocar de celular ou limpar o navegador não apaga nada.
- **Uma vez por mês:** vá em **Conta e backup → Baixar cópia completa** e guarde o arquivo no Google Drive.
- O plano grátis do Supabase pausa o projeto depois de 7 dias sem nenhum acesso. Com o site no ar, isso não acontece. Se pausar, entre no painel e clique em **Restore**: nada se perde.
- A chave do `config.js` é a **publishable** (pública). **Nunca** coloque a chave **secret** em nenhum arquivo do site.
