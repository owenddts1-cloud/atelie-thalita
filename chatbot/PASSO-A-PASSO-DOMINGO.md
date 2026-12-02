# Chatbot do Estúdio: passo a passo para ligar (domingo)

Workflow no n8n: **Workflow Estúdio Thalita Gabriela**
https://n8n.150-230-73-250.sslip.io/workflow/bQ0oTzJdPtg5FBH8

## O que já está pronto

- **Fluxo completo:** 38 blocos, multiagente.
  - Uma orquestradora e dois especialistas: orçamentos e agenda.
  - Separa cliente de assunto pessoal.
  - Pede desconto: valoriza o trabalho e passa para a Thalita se a cliente insistir.
  - Pausa 12h quando a Thalita responde.
  - Comandos `#pessoal` e `#bot`.
  - Avisa a Thalita quando precisa dela.
  - Lembrete um dia antes e pedido de avaliação no Google no dia seguinte.
- **Ligado ao app:**
  - Os preços vêm da aba Serviços. Se o preço é 0, o robô diz "sob consulta" e passa para a Thalita.
  - Os horários ocupados vêm da Agenda do app. Nenhum nome de cliente sai do banco.
- **IA:** Gemini grátis, a credencial já está no n8n.
- **Endereço da Meta:** `https://n8n.150-230-73-250.sslip.io/webhook/atelie-thalita`
- **Token de verificação:** `thalita-gabriela-2026`

## Separe antes de começar (1h30 no total)

- Celular da Thalita com o WhatsApp Business **atualizado** (versão 2.24.17 ou maior).
- Login do Facebook que administra a página do estúdio ligada ao Instagram **@make.thalita**.
- O computador, com o n8n aberto.

## Decisão 1 (a mais importante): como ligar o WhatsApp

O número da Thalita já é usado no app WhatsApp Business do celular. Ela quer continuar usando o app e ter o robô no mesmo número. Na Meta isso se chama **Coexistence**.

A Meta só libera o Coexistence pelo cadastro de um **parceiro** (Tech Provider ou Solution Partner). Por isso existem três caminhos:

| Caminho | Custo | Como fica |
|---|---|---|
| **A. Parceiro com Coexistence** | Mensalidade do parceiro | Mesmo número. O celular e o robô funcionam juntos. É o que o fluxo já espera |
| **B. Número só para o robô** | Grátis (um chip novo) | O robô atende num número novo, e o da Thalita continua só no app. Troca o número no site e no Google |
| **C. Agente de IA do próprio WhatsApp Business** | Grátis | Configurado no app do celular. Não usa o n8n, então fica sem os agentes, o CRM e os avisos |

Não use API "não oficial" (WhatsApp Web, Evolution, WAHA etc.). A Meta pode bloquear o número da Thalita.

**Sugestão:** começar domingo pelo **Instagram**, que é grátis e funciona direto com o n8n (Parte 1). Em paralelo, ligar o **agente de IA do WhatsApp Business** (C) para não ficar sem nada no WhatsApp. Depois, decidir com calma entre A e B.

## Parte 1. Instagram (grátis, direto no n8n)

1. Em https://developers.facebook.com, crie um app do tipo **Business** com o nome "Estúdio Thalita".
2. Adicione o produto **Instagram** e escolha "API setup with Instagram login".
3. Em **Generate access tokens**, conecte a conta @make.thalita. Ela precisa ser conta profissional. Copie o token.
4. No n8n, abra o bloco **Responder no Instagram (Direct)** e crie a credencial:
   - Tipo: "Custom Auth (template)".
   - Cabeçalho: `{"headers":{"Authorization":"Bearer {{token}}"}}`
   - Cole o token.
5. Ainda no app da Meta, em **Webhooks** do Instagram:
   - **Callback URL:** `https://n8n.150-230-73-250.sslip.io/webhook/atelie-thalita`
   - **Verify token:** `thalita-gabriela-2026`
   - Assine `messages` e `comments`.
6. No n8n, clique em **Publish** (ativar) no workflow. Ele precisa estar ativo antes do passo 5 validar.
7. Teste: de outra conta, mande uma DM para @make.thalita perguntando "quanto custa a make social?".

## Parte 2. WhatsApp

- **Caminho A (parceiro):**
  1. Faça o cadastro de Coexistence pelo parceiro escolhido. A Thalita escaneia o QR no WhatsApp Business.
  2. Pegue o **Phone Number ID** e o **token**.
  3. No n8n, preencha a credencial **WhatsApp API** e o Phone Number ID nos blocos **Responder no WhatsApp**, **Lembrete do atendimento** e **Pedir avaliação no Google**.
  4. No webhook do WhatsApp, use a mesma URL e o mesmo token. Assine `messages` e `smb_message_echoes`.
- **Caminho B (número novo):** mesma coisa, mas pelo cadastro normal da Cloud API no app da Meta, com o chip novo. Pule o `smb_message_echoes`.
- **Caminho C (agente do app):**
  1. No celular: WhatsApp Business → Ferramentas comerciais → **Agente de IA** (ou "IA para empresas").
  2. Cole o texto de **orientações para a IA** que está no fim deste arquivo.

**Modelos de mensagem (só nos caminhos A e B):** no WhatsApp Manager, crie e envie para aprovação:

- `lembrete_atendimento` (categoria Utilidade):
  > Oi, {{1}}! Passando para lembrar do seu horário de {{2}} amanhã no Estúdio Thalita Gabriela. Venha com o rosto limpo, sem maquiagem. Qualquer coisa, é só responder aqui.
- `pedido_avaliacao` (categoria Marketing):
  > Oi, {{1}}! Foi um prazer te atender. Se puder, deixe sua avaliação no Google, ajuda muito o estúdio: https://search.google.com/local/writereview?placeid=ChIJZZAVBuLHpgARI2lUbilqKRw

## Parte 3. Aviso para a Thalita quando o robô precisar dela

1. No Telegram, a Thalita procura o bot de avisos (o mesmo bot "GL Telegram" que já está no n8n) e manda `/start`.
2. Ela manda qualquer mensagem para **@get_id_bot** e copia o número que aparece.
3. No n8n, bloco **Avisar a Thalita**, cole esse número no campo **Chat ID**.

## Parte 4. Antes de ligar de vez

- [ ] Preços cadastrados no app (aba **Serviços**). Sem preço, o robô sempre passa para a Thalita.
- [ ] Atendimentos marcados na **Agenda** do app. É de lá que o robô vê os horários ocupados.
- [ ] Workflow publicado (ativo) no n8n.
- [ ] Teste com 4 mensagens:
  1. "oi"
  2. "quanto fica make e penteado pra formatura dia 20?"
  3. "tá caro, faz por menos?" (duas vezes)
  4. "quero falar com a Thalita"
- [ ] A Thalita responde uma conversa pelo celular e confere se o robô para de responder ali.

## Orientações para a IA do WhatsApp Business (caminho C)

> Você é a assistente do Estúdio Thalita Gabriela Make Up, de maquiagem e penteado no Centro de Sarzedo-MG (Rua Geraldo Nassif Salomão, 20). Atendimento só com hora marcada. Seja acolhedora, elegante e breve. Para orçamento, pergunte o serviço, a data, o horário, o local (estúdio ou domicílio) e quantas pessoas, e diga que a Thalita confirma o valor e a data. Mostre os trabalhos e os serviços no site https://makeupthalita.pages.dev e no Instagram @make.thalita. Nunca invente preço nem confirme horário. Se pedirem desconto, valorize o trabalho (produtos profissionais, make que dura a festa inteira, nota 5,0 no Google) e sugira o combo make + penteado ou fechar em grupo. Se insistirem, diga que a Thalita vai responder pessoalmente. Assuntos que não sejam de clientes, deixe para a Thalita.
