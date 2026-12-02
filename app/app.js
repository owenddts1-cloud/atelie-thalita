/* Estúdio Thalita Gabriela - app de gestão (clientes, agenda, documentos, financeiro, fotos, catálogo e site)
   Os dados ficam no Supabase (config em ../config.js). Sem config, abre em modo demonstração. */
(() => {
'use strict';
const CFG = window.ATELIE_CFG || {};
const RAIZ = CFG.raiz != null ? CFG.raiz : '../';
const SITE_PADRAO = {"hero_olho": "Estúdio de maquiagem e penteado · Sarzedo, MG", "hero_titulo": "Maquiagem que dura *a festa inteira.*", "hero_texto": "Preparação de pele completa, produtos profissionais e atendimento com hora marcada, feito só para você.", "hero_selo": "Estúdio Make Up", "foto_hero": "img/thalita-arco.webp", "diferenciais": "Preparação de pele completa\nProdutos profissionais e importados\nHora marcada e pontualidade\nNoivas, madrinhas e festas\nNota 5,0 no Google", "serv_titulo": "Para cada ocasião, *a sua melhor versão*", "serv_texto": "Toda maquiagem inclui preparação de pele. Arraste para o lado, escolha o serviço e receba o orçamento no WhatsApp.", "mostrar_precos": false, "noiva_titulo": "O seu grande dia começa *no estúdio*", "foto_noiva": "img/noiva-veu.webp", "sobre_titulo": "Prazer, *Thalita Gabriela*", "sobre_texto": "Maquiadora e cabeleireira em Sarzedo, a Thalita atende no estúdio do Centro, sempre com hora marcada, para dar a cada cliente o tempo e a atenção que o momento pede.\n\nO foco é uma pele bonita e natural, que resolve olheiras e marcas sem pesar, e uma make que aguenta a festa do começo ao fim.", "foto_sobre": "img/thalita-familia.webp", "agendar_texto": "As datas de sábado e de casamento costumam fechar primeiro. Chame com antecedência e deixe o resto com a Thalita.", "atendimento": "Somente com hora marcada", "endereco": "Rua Geraldo Nassif Salomão, 20, Centro, Sarzedo, MG", "whatsapp": "5531996919309", "instagram": "make.thalita", "site_url": "https://makeupthalita.pages.dev", "cat_titulo": "Catálogo de serviços", "cat_frase": "maquiagem que dura a festa inteira", "foto_capa_catalogo": "img/thalita-arco.webp", "cat_sobre": "Maquiadora e cabeleireira em Sarzedo, a Thalita atende no estúdio do Centro, sempre com hora marcada, para dar a cada cliente o tempo e a atenção que o momento pede. O foco é uma pele bonita e natural, que resolve olheiras e marcas sem pesar, e uma make que aguenta a festa do começo ao fim.", "nota": "5,0"};
const ATELIE_PADRAO = { pix: '', validade: 7, condicoes: 'A data fica reservada após o pagamento do sinal. O restante é pago no dia do atendimento.', meta_mes: 0 };

/* ---------- utilidades ---------- */
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = (n) => (Number(n) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const brlCurto = (n) => { n = Number(n) || 0; const a = Math.abs(n); if (a >= 1000) return 'R$ ' + (n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: a >= 10000 ? 0 : 1 }) + ' mil'; return 'R$ ' + Math.round(n); };
const isoLocal = (d) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
const hojeISO = () => isoLocal(new Date());
const dataBR = (iso) => { if (!iso) return ''; const [a, m, d] = String(iso).slice(0, 10).split('-'); return d + '/' + m + '/' + a; };
const dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mesesC = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const diaSemana = (iso) => dias[new Date(iso + 'T12:00').getDay()];
const inicial = (n) => (String(n || '?').trim()[0] || '?').toUpperCase();
const soDig = (t) => String(t || '').replace(/\D/g, '');
const zap = (tel, txt) => { let d = soDig(tel); if (d.length === 10 || d.length === 11) d = '55' + d; return 'https://wa.me/' + d + (txt ? '?text=' + encodeURIComponent(txt) : ''); };
const foneBR = (n) => { let d = soDig(n); if (d.startsWith('55') && d.length > 11) d = d.slice(2); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : n || ''; };
const srcFoto = (u) => !u ? RAIZ + 'img/thalita-arco.webp' : /^(https?:|data:|blob:)/.test(u) ? u : RAIZ + String(u).replace(/^\/+/, '');
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36));
const ORIGENS = ['Google', 'Instagram', 'Site', 'WhatsApp', 'Indicação', 'Facebook', 'Outro'];
const PAGAMENTOS = ['Pix', 'Dinheiro', 'Cartão de crédito', 'Cartão de débito', 'Pix + dinheiro', 'Outro'];
const CAT_SAIDA = ['Produtos e maquiagem', 'Aluguel e contas', 'Equipamentos', 'Cursos', 'Divulgação', 'Transporte', 'Impostos e taxas', 'Outros'];
const CAT_ENTRADA = ['Atendimento avulso', 'Venda de produto', 'Curso ou workshop', 'Outros'];
const CATS_FOTO = { noiva: 'Noivas', penteado: 'Penteados', social: 'Social e festas' };
const ICONES = { pincel: 'Pincel', paleta: 'Paleta', pente: 'Pente', anel: 'Aliança', grupo: 'Grupo', capelo: 'Capelo' };
const TIPOS = { orcamento: 'Orçamento', pedido: 'Pedido', comprovante: 'Comprovante' };
const STATUS_AG = { confirmado: 'verde', pendente: 'ouro', realizado: 'azul', cancelado: 'verm' };
const STATUS_DOC = { rascunho: '', enviado: 'ouro', aprovado: 'verde', pago: 'verde', recusado: 'verm' };
const COR_REC = '#a8742f', COR_DESP = '#1f7fa3';
function toast(t) { const el = document.getElementById('toast'); el.textContent = t; el.classList.add('ver'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('ver'), 2800); }
const contato = () => { const s = D.site; return { zap: soDig(s.whatsapp) || '5531996919309', fone: foneBR(s.whatsapp || '5531996919309'), ig: String(s.instagram || 'make.thalita').replace(/^@/, ''), end: s.endereco || 'Rua Geraldo Nassif Salomão, 20, Centro, Sarzedo, MG', url: (s.site_url || CFG.site || '').replace(/\/$/, '') }; };

/* ---------- dados ---------- */
const TABELAS = ['clientes', 'servicos', 'agenda', 'documentos', 'lancamentos', 'fotos', 'mensagens'];
const D = { mensagens: [], clientes: [], servicos: [], agenda: [], documentos: [], lancamentos: [], fotos: [], config: Object.assign({}, ATELIE_PADRAO), site: Object.assign({}, SITE_PADRAO) };
let v2 = true; const COLS_V2 = new Set(['hora_fim', 'tipo', 'titulo', 'pago', 'anamnese', 'profissionais']);
let sb = null, demo = false, usuario = null, carregando = false;
const estadoEl = document.getElementById('estado');
const snake = (k) => k.replace(/[A-Z]/g, (m) => '_' + m.toLowerCase());
const camel = (k) => k.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const DATAS = new Set(['data', 'evento']);
const UUIDS = new Set(['cliente_id']);
function paraDB(o, manter) {
  const r = {};
  for (const k in o) {
    if (o[k] === undefined) continue;
    const s = snake(k);
    if (!manter && (s === 'id' || s === 'criado_em' || s === 'atualizado_em')) continue;
    if (!v2 && COLS_V2.has(s)) continue;
    let v = o[k];
    if ((DATAS.has(s) || UUIDS.has(s)) && !v) v = null;
    r[s] = v;
  }
  return r;
}
const doDB = (o) => { const r = {}; for (const k in o) r[camel(k)] = o[k]; return r; };
async function lerTudo(t) {
  let todos = [], de = 0; const passo = 1000;
  for (;;) {
    const { data, error } = await sb.from(t).select('*').order('criado_em', { ascending: true }).range(de, de + passo - 1);
    if (error) throw error;
    todos = todos.concat(data);
    if (data.length < passo) break;
    de += passo;
  }
  return todos.map(doDB);
}
async function carregarTudo(silencioso) {
  if (!sb || carregando) return; carregando = true;
  if (!silencioso) estadoEl.textContent = 'Carregando…';
  try {
    const r = await Promise.all(TABELAS.map((t) => lerTudo(t).then((x) => { if (t === 'mensagens') v2 = true; return x; }).catch((e) => { if (t === 'mensagens') { v2 = false; return MSGS_PADRAO.map((m, i) => Object.assign({ id: 'pm' + i }, m)); } throw e; })));
    TABELAS.forEach((t, i) => { D[t] = r[i]; });
    const { data: cf, error } = await sb.from('config').select('*');
    if (error) throw error;
    (cf || []).forEach((c) => { if (c.chave === 'site') D.site = Object.assign({}, SITE_PADRAO, c.valor || {}); if (c.chave === 'atelie') D.config = Object.assign({}, ATELIE_PADRAO, c.valor || {}); });
    estadoEl.textContent = 'Dados salvos na nuvem'; estadoEl.classList.add('ok');
  } catch (e) { console.error(e); estadoEl.textContent = 'Erro ao ler os dados'; estadoEl.classList.remove('ok'); if (!silencioso) toast('Não consegui ler os dados. Confira a internet.'); }
  carregando = false; render();
}
function guardaLocal(col, reg) { const l = D[col]; const i = l.findIndex((x) => x.id === reg.id); if (i >= 0) l[i] = reg; else l.push(reg); }
async function salvar(col, obj) {
  if (!v2 && !demo && (col === 'mensagens' || (col === 'agenda' && obj.tipo && obj.tipo !== 'atendimento'))) { toast('Falta aplicar a atualização do banco (migração 02) para salvar isso'); throw new Error('v2'); }
  if (demo) { const reg = Object.assign({}, obj, { id: obj.id || uid() }); guardaLocal(col, reg); render(); return reg.id; }
  const corpo = paraDB(obj);
  const q = obj.id ? sb.from(col).update(corpo).eq('id', obj.id) : sb.from(col).insert(corpo);
  const { data, error } = await q.select().single();
  if (error) { console.error(error); toast('Não foi possível salvar: ' + (error.message || 'erro')); throw error; }
  const reg = doDB(data); guardaLocal(col, reg); render(); return reg.id;
}
async function apagar(col, id) {
  if (!demo) { const { error } = await sb.from(col).delete().eq('id', id); if (error) { toast('Não foi possível apagar'); throw error; } }
  D[col] = D[col].filter((x) => x.id !== id); render();
}
async function salvarConfig(chave, valor) {
  if (chave === 'site') D.site = Object.assign({}, SITE_PADRAO, valor); else D.config = Object.assign({}, ATELIE_PADRAO, valor);
  if (!demo) { const { error } = await sb.from('config').upsert({ chave, valor }, { onConflict: 'chave' }); if (error) { toast('Não foi possível salvar'); throw error; } }
  render();
}
const cliente = (id) => D.clientes.find((c) => c.id === id) || { nome: 'Cliente removida' };
const totalDoc = (d) => { const sub = (d.itens || []).reduce((s, i) => s + (Number(i.qtd) || 0) * (Number(i.preco) || 0), 0); const tot = Math.max(0, sub - (Number(d.desconto) || 0)); return { sub, tot, rest: Math.max(0, tot - (Number(d.sinal) || 0)) }; };
const fotosOrd = () => D.fotos.slice().sort((a, b) => (a.ordem || 0) - (b.ordem || 0));
const servOrd = () => D.servicos.slice().sort((a, b) => (a.ordem || 0) - (b.ordem || 0) || (a.nome || '').localeCompare(b.nome || ''));

const MSGS_PADRAO = [
  { titulo: 'Confirmação de agendamento', ordem: 1, texto: 'Oi, #{cliente}! Tudo certo com o seu horário de #{servico} #{data_horario}, no estúdio (#{endereco}), com #{profissionais}.\n\nVenha com o rosto limpo, sem maquiagem. Qualquer imprevisto, me avise com antecedência. Até lá!' },
  { titulo: 'Lembrete do dia anterior', ordem: 2, texto: 'Oi, #{cliente}! Passando para lembrar do seu horário amanhã: #{servico} #{data_horario}. Venha com o rosto limpo. Posso confirmar?' },
  { titulo: 'Não atrasar!', ordem: 3, texto: '#{cliente}, para tudo sair perfeito, chegue no horário combinado (#{hora}). Atrasos podem diminuir o tempo do seu atendimento. Obrigada!' },
  { titulo: 'Retorno após atendimento', ordem: 4, texto: 'Oi, #{cliente}! Amei te arrumar. Se puder, deixe sua avaliação no Google, ajuda muito o meu trabalho: #{avaliar}\n\nE marca @make.thalita nas fotos!' },
  { titulo: 'Sinal para reservar', ordem: 5, texto: 'Para reservar o seu horário de #{servico} (#{data} às #{hora}), o sinal é de #{sinal}. Pix: #{pix}. Me mande o comprovante por aqui que eu já confirmo.' },
  { titulo: 'Cobrança gentil', ordem: 6, texto: 'Oi, #{cliente}! Tudo bem? Ficou um valor em aberto de #{restante} do seu atendimento de #{servico}. Pix: #{pix}. Obrigada!' },
  { titulo: 'Feliz aniversário', ordem: 7, texto: 'Feliz aniversário, #{cliente}! Que seu dia seja lindo. Um beijo da Thalita! Quando quiser se arrumar para comemorar, é só chamar.' },
  { titulo: 'Catálogo e site', ordem: 8, texto: 'Oi, #{cliente}! Aqui estão os serviços e valores do estúdio: #{site}\nInstagram: #{instagram}' },
];
function exemplo() {
  const h = hojeISO(); const mais = (n) => { const d = new Date(h + 'T12:00'); d.setDate(d.getDate() + n); return isoLocal(d); };
  D.servicos = [
    { id: 's1', nome: 'Maquiagem social', preco: 180, duracao: '1h', foto: 'img/social-iluminada.webp', icone: 'pincel', descricao: 'Make completa com preparação de pele e produtos profissionais, feita para durar a festa inteira.', noCatalogo: true, noSite: true, ordem: 1 },
    { id: 's2', nome: 'Maquiagem + penteado', preco: 280, duracao: '2h', foto: 'img/social-ondas.webp', icone: 'paleta', destaque: true, descricao: 'O combo mais pedido: make completa e penteado no mesmo atendimento.', noCatalogo: true, noSite: true, ordem: 2 },
    { id: 's3', nome: 'Penteado', preco: 130, duracao: '1h', foto: 'img/penteado-perolas.webp', icone: 'pente', descricao: 'Preso, semipreso, tranças ou ondas.', noCatalogo: true, noSite: true, ordem: 3 },
    { id: 's4', nome: 'Noivas', preco: 950, duracao: '3h', foto: 'img/noiva-lirios.webp', icone: 'anel', descricao: 'Atendimento exclusivo com teste de make antes do grande dia.', noCatalogo: true, noSite: true, ordem: 4 },
  ];
  D.clientes = [
    { id: 'c1', nome: 'Ana Paula Rocha', telefone: '(31) 98888-1111', instagram: '@anapaula', origem: 'Google', aniversario: mais(9).slice(5), obs: 'Pele oleosa, prefere make leve.' },
    { id: 'c2', nome: 'Mariana Alves', telefone: '(31) 97777-2222', origem: 'Instagram', obs: 'Casamento em maio, 3 madrinhas.' },
    { id: 'c3', nome: 'Júlia Freitas', telefone: '(31) 96666-3333', instagram: '@juh', origem: 'Site' },
    { id: 'c4', nome: 'Carla Menezes', telefone: '(31) 95555-4444', origem: 'Indicação' },
  ];
  D.agenda = [
    { id: 'a1', clienteId: 'c1', data: h, hora: '09:00', servico: 'Maquiagem + penteado', valor: 280, sinal: 80, status: 'confirmado', local: 'Estúdio', pagamento: 'Pix' },
    { id: 'a2', clienteId: 'c3', data: h, hora: '14:30', servico: 'Maquiagem social', valor: 180, sinal: 0, status: 'pendente', local: 'Estúdio' },
    { id: 'a3', clienteId: 'c2', data: mais(3), hora: '07:00', servico: 'Noivas', valor: 950, sinal: 300, status: 'confirmado', local: 'Domicílio', pagamento: 'Pix' },
    { id: 'a4', clienteId: 'c4', data: mais(-2), hora: '16:00', servico: 'Maquiagem social', valor: 180, sinal: 50, status: 'realizado', local: 'Estúdio', pagamento: 'Pix' },
    { id: 'a5', clienteId: 'c1', data: mais(-33), hora: '10:00', servico: 'Penteado', valor: 130, sinal: 0, status: 'realizado', local: 'Estúdio', pagamento: 'Dinheiro' },
    { id: 'a6', clienteId: 'c2', data: mais(-65), hora: '10:00', servico: 'Maquiagem + penteado', valor: 280, sinal: 0, status: 'realizado', local: 'Estúdio', pagamento: 'Cartão de crédito' },
  ];
  D.agenda.forEach((a) => { const s = D.servicos.find((x) => x.nome === a.servico); a.tipo = 'atendimento'; a.horaFim = hhmm(minutos(a.hora) + duracaoMin(s && s.duracao)); });
  D.agenda.find((a) => a.id === 'a4').pago = 120;
  D.agenda.push({ id: 'b1', tipo: 'bloqueio', titulo: 'Almoço', data: h, hora: '12:00', horaFim: '13:00', status: 'confirmado', valor: 0, sinal: 0 }, { id: 'e1', tipo: 'espera', clienteId: 'c4', servico: 'Noivas', data: mais(10), status: 'pendente', obs: 'Prefere manhã', valor: 0, sinal: 0 });
  D.config.equipe = [{ nome: 'Thalita', telefone: '' }, { nome: 'Júlia', telefone: '(31) 99999-0000' }];
  D.agenda.forEach((a) => { if (a.tipo === 'atendimento') a.profissionais = ['Thalita']; });
  D.agenda.find((a) => a.id === 'a3').profissionais = ['Thalita', 'Júlia'];
  D.clientes[0].anamnese = { pele: 'Oleosa', alergias: 'Nenhuma', estilo: 'Natural', atualizada: h };
  D.mensagens = MSGS_PADRAO.map((m, i) => Object.assign({ id: 'pm' + i }, m));
  D.documentos = [{ id: 'd1', tipo: 'orcamento', numero: 1, clienteId: 'c2', data: h, evento: mais(60), itens: [{ nome: 'Noivas', qtd: 1, preco: 950 }, { nome: 'Maquiagem + penteado', qtd: 3, preco: 250 }], desconto: 0, sinal: 300, status: 'enviado', obs: '' }];
  D.lancamentos = [{ id: 'l1', data: mais(-5), tipo: 'saida', categoria: 'Produtos e maquiagem', descricao: 'Base e pó', valor: 160, forma: 'Pix' }, { id: 'l2', data: mais(-20), tipo: 'saida', categoria: 'Aluguel e contas', descricao: 'Aluguel do estúdio', valor: 400, forma: 'Pix' }];
  D.fotos = ['noiva-lirios', 'penteado-perolas', 'noiva-veu-longo', 'penteado-cachos-flores', 'noiva-robe-buque', 'social-batom'].map((f, k) => ({ id: 'f' + k, url: 'img/' + f + '.webp', categoria: f.split('-')[0] === 'social' ? 'social' : f.split('-')[0], legenda: f.replace(/-/g, ' '), ordem: k + 1, noSite: true, noCatalogo: k < 4 }));
}
function entrarDemo() { demo = true; exemplo(); estadoEl.textContent = 'Modo demonstração'; render(); }

/* ---------- login ---------- */
const loginEl = document.getElementById('login');
function telaLogin(msg) {
  loginEl.hidden = false;
  loginEl.innerHTML = `<div class="caixa"><div class="cab"><img src="img/logo_mark_bege.svg" alt=""><h1>Estúdio <em>Thalita</em></h1><p>Entre para ver a agenda, as clientes e o financeiro</p></div>
  <form id="f-login"><div class="campo"><label for="l-email">E-mail</label><input id="l-email" type="email" autocomplete="username" required></div>
  <div class="campo"><label for="l-senha">Senha</label><input id="l-senha" type="password" autocomplete="current-password" required></div>
  <p class="erro" id="l-erro">${esc(msg || '')}</p><button class="btn btn-cafe" type="submit">Entrar</button><button class="link" type="button" id="l-esqueci">Esqueci a senha</button></form></div>`;
  document.getElementById('f-login').onsubmit = async (e) => {
    e.preventDefault(); const er = document.getElementById('l-erro'); er.textContent = 'Entrando…';
    const { error } = await sb.auth.signInWithPassword({ email: v('l-email').trim(), password: v('l-senha') });
    if (error) er.textContent = /invalid/i.test(error.message) ? 'E-mail ou senha incorretos.' : 'Não foi possível entrar: ' + error.message;
  };
  document.getElementById('l-esqueci').onclick = async () => {
    const em = v('l-email').trim(); const er = document.getElementById('l-erro');
    if (!em) { er.textContent = 'Digite o seu e-mail acima e toque de novo.'; return; }
    const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname });
    er.textContent = error ? 'Não foi possível enviar: ' + error.message : 'Pronto! Veja o seu e-mail para criar uma senha nova.';
  };
}
function telaNovaSenha() {
  loginEl.hidden = false;
  loginEl.innerHTML = `<div class="caixa"><div class="cab"><img src="img/logo_mark_bege.svg" alt=""><h1>Senha <em>nova</em></h1><p>Crie a senha que você vai usar para entrar</p></div>
  <form id="f-nova"><div class="campo"><label for="n-senha">Senha nova (mínimo 8 letras ou números)</label><input id="n-senha" type="password" minlength="8" autocomplete="new-password" required></div><p class="erro" id="n-erro"></p><button class="btn btn-cafe" type="submit">Salvar senha</button></form></div>`;
  document.getElementById('f-nova').onsubmit = async (e) => {
    e.preventDefault(); const { error } = await sb.auth.updateUser({ password: v('n-senha') });
    if (error) { document.getElementById('n-erro').textContent = 'Não foi possível salvar: ' + error.message; return; }
    toast('Senha salva'); history.replaceState(null, '', location.pathname); if (usuario) { loginEl.hidden = true; loginEl.innerHTML = ''; return; } const { data } = await sb.auth.getSession(); if (data.session) entrou(data.session);
  };
}
let entrouId = null;
async function entrou(sessao) {
  if (!sessao || entrouId === sessao.user.id) return;
  entrouId = sessao.user.id; usuario = sessao.user;
  const { data: ok, error } = await sb.rpc('is_admin');
  if (error || !ok) { const m = error ? 'Não foi possível conferir o acesso. O banco já foi criado?' : 'Este e-mail ainda não tem acesso ao app. Peça para incluir na lista da equipe.'; await sb.auth.signOut(); entrouId = null; usuario = null; telaLogin(m); return; }
  loginEl.hidden = true; loginEl.innerHTML = '';
  document.getElementById('conta-txt').textContent = usuario.email;
  await carregarTudo();
}
async function iniciar() {
  if (!CFG.url || !CFG.chave || !window.supabase) { entrarDemo(); return; }
  sb = window.supabase.createClient(CFG.url, CFG.chave, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  let recuperando = /type=recovery/.test(location.hash);
  sb.auth.onAuthStateChange((ev, sessao) => {
    if (ev === 'PASSWORD_RECOVERY') { recuperando = true; setTimeout(telaNovaSenha, 0); }
    else if (ev === 'SIGNED_IN' && !recuperando) setTimeout(() => entrou(sessao), 0);
    else if (ev === 'SIGNED_OUT') { usuario = null; entrouId = null; TABELAS.forEach((t) => { D[t] = []; }); telaLogin(); }
  });
  const { data } = await sb.auth.getSession();
  if (recuperando) return;
  if (data.session) entrou(data.session); else telaLogin();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && usuario && !fundo.classList.contains('aberto')) carregarTudo(true); });
}

/* ---------- navegação ---------- */
const ABAS = [['hoje', 'Hoje', 'hoje'], ['agenda', 'Agenda', 'agenda'], ['clientes', 'Clientes', 'clientes'], ['mensagens', 'Mensagens', 'megafone'], ['cobrancas', 'Cobranças', 'dinheiro'], ['documentos', 'Documentos', 'doc'], ['financeiro', 'Financeiro', 'grafico'], ['servicos', 'Serviços', 'pincel'], ['fotos', 'Fotos', 'foto'], ['catalogo', 'Catálogo', 'catalogo'], ['site', 'Site', 'site']];
const BAIXO = ['hoje', 'agenda', 'clientes', 'financeiro'];
let aba = (location.hash || '#hoje').slice(1); if (!ABAS.some((a) => a[0] === aba)) aba = 'hoje';
let filtro = { busca: '', cli: 'todas', msg: '', cob: '', origem: 'todas', tipo: 'todos', foto: 'todas' }, diaSel = hojeISO(), mesVis = hojeISO().slice(0, 7), fichaId = null, selCatalogo = null;
let fin = { modo: 'mes', mes: hojeISO().slice(0, 7), ano: hojeISO().slice(0, 4) };
function navHTML() {
  const b = ([k, n, ic]) => `<button data-aba="${k}" ${aba === k ? 'aria-current="page"' : ''}><svg class="ic"><use href="#i-${ic}"/></svg>${n}</button>`;
  return ABAS.slice(0, 7).map(b).join('') + '<span class="sep">Divulgação</span>' + ABAS.slice(7).map(b).join('');
}
function navBaixo() {
  const fora = !BAIXO.includes(aba);
  return ABAS.filter((a) => BAIXO.includes(a[0])).map(([k, n, ic]) => `<button data-aba="${k}" ${aba === k ? 'aria-current="page"' : ''}><svg class="ic"><use href="#i-${ic}"/></svg>${n}</button>`).join('') + `<button data-mais ${fora ? 'aria-current="page"' : ''}><svg class="ic"><use href="#i-grade"/></svg>Mais</button>`;
}
function irPara(k) { aba = k; fichaId = null; try { history.replaceState(null, '', '#' + k); } catch (e) { } fechar(); render(); scrollTo(0, 0); }
addEventListener('hashchange', () => { const k = location.hash.slice(1); if (ABAS.some((a) => a[0] === k) && k !== aba) { aba = k; render(); } });
function menuMais() {
  abrir('Mais opções', `<div class="mais-g">${ABAS.filter((a) => !BAIXO.includes(a[0])).map(([k, n, ic]) => `<button data-aba="${k}"><svg class="ic"><use href="#i-${ic}"/></svg>${n}</button>`).join('')}<button data-conta><svg class="ic"><use href="#i-cofre"/></svg>Conta e backup</button></div>`);
}

/* ---------- telas ---------- */
function topo(titulo, sub, acoes) { return `<div class="topo"><div><h1>${titulo}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="acoes">${acoes || ''}</div></div>`; }
const bannerDemo = () => demo ? `<div class="demo"><svg class="ic"><use href="#i-estrela"/></svg>Modo demonstração: nada é salvo. Coloque o endereço e a chave do Supabase no arquivo config.js para usar de verdade.</div>` : '';
const vazio = (ic, t) => `<div class="vazio"><svg class="ic"><use href="#i-${ic}"/></svg>${t}</div>`;
function linhaAg(a) {
  const c = cliente(a.clienteId);
  return `<div class="item"><div class="hora">${esc(a.hora || '--:--')}<small>${esc(dataBR(a.data).slice(0, 5))}</small></div><div><b>${esc(c.nome)}</b><p>${esc(a.servico || '')} · ${esc(a.local || 'Estúdio')}${a.sinal ? ' · sinal ' + brl(a.sinal) : ''}</p></div><div style="display:flex;gap:6px;align-items:center"><span class="selo ${STATUS_AG[a.status] || ''}">${esc(a.status === 'pendente' ? 'à confirmar' : a.status || 'pendente')}</span>${a.status === 'realizado' && restante(a) > 0 ? '<span class="selo verm">devendo</span>' : ''}<button class="btn btn-leve btn-sm" data-ver-ag="${esc(a.id)}" aria-label="Abrir atendimento"><svg class="ic"><use href="#i-dir"/></svg></button></div></div>`;
}
function barrasH(pares, fmt) {
  const max = Math.max(1, ...pares.map((x) => x[1]));
  return pares.length ? pares.map(([n, val]) => `<div class="hbar"><span title="${esc(n)}">${esc(n)}</span><div class="tr"><i style="width:${Math.max(2, (val / max) * 100)}%"></i></div><b>${fmt ? fmt(val) : val}</b></div>`).join('') : '';
}
function telaHoje() {
  const h = hojeISO(), mes = h.slice(0, 7);
  const hoje = ats().filter((a) => a.data === h && a.status !== 'cancelado').sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));
  const prox = ats().filter((a) => a.data > h && a.status !== 'cancelado').sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)).slice(0, 5);
  const fatMes = ats().filter((a) => (a.data || '').startsWith(mes) && a.status !== 'cancelado').reduce((s, a) => s + (Number(a.valor) || 0), 0);
  const sinais = ats().filter((a) => (a.data || '').startsWith(mes) && a.status !== 'cancelado').reduce((s, a) => s + (Number(a.sinal) || 0), 0);
  const pend = D.documentos.filter((d) => d.tipo === 'orcamento' && (d.status === 'enviado' || d.status === 'rascunho'));
  const em30 = (md) => { if (!md) return false; const a = new Date(h.slice(0, 4) + '-' + md + 'T12:00'); let dif = (a - new Date(h + 'T12:00')) / 864e5; if (dif < 0) dif += 365; return dif <= 30; };
  const aniv = D.clientes.filter((c) => em30(c.aniversario));
  const org = ORIGENS.map((o) => [o, D.clientes.filter((c) => c.origem === o).length]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
  const d = new Date(h + 'T12:00');
  const hr = new Date().getHours(); const saud = hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite';
  return bannerDemo() + topo(`${saud}, <em>Thalita</em>`, `${diaSemana(h)}, ${d.getDate()} de ${meses[d.getMonth()]}`, `<button class="btn btn-ouro" data-novo-ag><svg class="ic"><use href="#i-mais"/></svg>Atendimento</button><button class="btn btn-cafe" data-novo-doc="orcamento"><svg class="ic"><use href="#i-doc"/></svg>Orçamento</button>`) +
  `<div class="grade g4" style="margin-bottom:16px">
    <div class="cartao kpi escuro"><small><svg class="ic"><use href="#i-agenda"/></svg>Hoje</small><b>${hoje.length}</b><span>atendimento${hoje.length === 1 ? '' : 's'}</span></div>
    <div class="cartao kpi"><small><svg class="ic"><use href="#i-dinheiro"/></svg>Agendado no mês</small><b>${brl(fatMes)}</b><span>${brl(sinais)} em sinais</span></div>
    <div class="cartao kpi"><small><svg class="ic"><use href="#i-doc"/></svg>Orçamentos abertos</small><b>${pend.length}</b><span>aguardando resposta</span></div>
    <div class="cartao kpi"><small><svg class="ic"><use href="#i-clientes"/></svg>Clientes</small><b>${D.clientes.length}</b><span>cadastradas</span></div>
  </div>
  <div class="grade g2">
    <div class="cartao"><h2>Agenda de hoje <small>${hoje.length ? '' : 'livre'}</small></h2><div class="lista">${hoje.map(linhaAg).join('') || vazio('agenda', 'Nenhum atendimento hoje.')}</div>
      <h2 style="margin-top:18px">Próximos</h2><div class="lista">${prox.map(linhaAg).join('') || vazio('agenda', 'Nada marcado para os próximos dias.')}</div></div>
    <div class="grade">
      ${(() => { const am = maisDias(h, 1); const n = ats().filter((a) => a.data === am && a.status !== 'cancelado').length; const dev = ats().filter((a) => a.status === 'realizado' && restante(a) > 0); return `<div class="cartao"><h2>Lembretes e cobranças</h2><div class="lista"><div class="item"><div class="av"><svg class="ic"><use href="#i-megafone"/></svg></div><div><b>Amanhã: ${n} atendimento${n === 1 ? '' : 's'}</b><p>Mande o lembrete pelo WhatsApp</p></div><button class="btn btn-leve btn-sm" data-lembretes-dia="${am}" ${n ? '' : 'disabled'}>Enviar</button></div><div class="item"><div class="av"><svg class="ic"><use href="#i-dinheiro"/></svg></div><div><b>Cobranças: ${brl(dev.reduce((s2, a) => s2 + restante(a), 0))}</b><p>${dev.length} atendimento${dev.length === 1 ? '' : 's'} com valor em aberto</p></div><button class="btn btn-leve btn-sm" data-aba="cobrancas">Ver</button></div></div></div>`; })()}
      <div class="cartao"><h2>Orçamentos para acompanhar</h2><div class="lista">${pend.slice(0, 5).map((x) => { const c = cliente(x.clienteId); return `<div class="item"><div class="av">${esc(inicial(c.nome))}</div><div><b>${esc(c.nome)}</b><p>Nº ${esc(x.numero)} · ${brl(totalDoc(x).tot)}</p></div><a class="btn btn-leve btn-sm" href="${esc(zap(c.telefone, 'Oi, ' + (c.nome || '').split(' ')[0] + '! Conseguiu ver o orçamento? Se quiser, já reservo a sua data.'))}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-whats"/></svg>Cobrar</a></div>`; }).join('') || vazio('doc', 'Nenhum orçamento em aberto.')}</div></div>
      <div class="cartao"><h2>De onde vêm as clientes</h2>${barrasH(org) || vazio('clientes', 'Cadastre clientes para ver a origem.')}</div>
      <div class="cartao"><h2>Aniversários em 30 dias</h2><div class="lista">${aniv.map((c) => `<div class="item"><div class="av"><svg class="ic"><use href="#i-bolo"/></svg></div><div><b>${esc(c.nome)}</b><p>${esc(c.aniversario.split('-').reverse().join('/'))}</p></div><button class="btn btn-leve btn-sm" data-parabens="${esc(c.id)}"><svg class="ic"><use href="#i-whats"/></svg>Parabéns</button></div>`).join('') || vazio('bolo', 'Nenhum aniversário nos próximos 30 dias.')}</div></div>
    </div>
  </div>`;
}
function telaClientes() {
  if (fichaId) return telaFicha();
  const q = filtro.busca.toLowerCase();
  const ult = new Map(); ats().forEach((a) => { if (a.status === 'realizado' && (!ult.get(a.clienteId) || a.data > ult.get(a.clienteId))) ult.set(a.clienteId, a.data); });
  const devem = new Set(ats().filter((a) => a.status === 'realizado' && restante(a) > 0).map((a) => a.clienteId));
  const lim60 = maisDias(hojeISO(), -60), mesAt = hojeISO().slice(5, 7);
  const passa = (c) => filtro.cli === 'todas' || (filtro.cli === 'sumidas' && ult.get(c.id) && ult.get(c.id) < lim60) || (filtro.cli === 'aniv' && (c.aniversario || '').slice(0, 2) === mesAt) || (filtro.cli === 'devendo' && devem.has(c.id));
  const lst = D.clientes.filter((c) => passa(c) && (filtro.origem === 'todas' || c.origem === filtro.origem) && (!q || (c.nome + ' ' + (c.telefone || '') + ' ' + (c.instagram || '')).toLowerCase().includes(q))).sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
  return bannerDemo() + topo('Clientes', `${D.clientes.length} cadastradas`, `<button class="btn btn-ouro" data-nova-cli><svg class="ic"><use href="#i-mais"/></svg>Nova cliente</button><button class="btn btn-cafe" data-importar><svg class="ic"><use href="#i-tel"/></svg>Importar contatos</button>`) +
  `<div class="pilulas" style="margin-bottom:10px">${[['todas', 'Todas'], ['sumidas', 'Sumidas há 60+ dias'], ['aniv', 'Aniversário no mês'], ['devendo', 'Devendo']].map(([k, n]) => `<button class="pilula" data-cfiltro="${k}" aria-pressed="${filtro.cli === k}">${n}</button>`).join('')}</div>` +
  `<div class="ferr"><label class="busca"><svg class="ic"><use href="#i-busca"/></svg><input id="busca" placeholder="Buscar por nome, telefone ou Instagram" value="${esc(filtro.busca)}" aria-label="Buscar clientes"></label><select id="f-origem" class="sel-origem" aria-label="Filtrar por origem">${['todas', ...ORIGENS].map((o) => `<option value="${o}" ${filtro.origem === o ? 'selected' : ''}>${o === 'todas' ? 'Todas as origens' : o}</option>`).join('')}</select></div>
  <div class="cartao" style="padding:6px 14px">${lst.length ? `<table class="tabela"><thead><tr><th>Cliente</th><th class="some">WhatsApp</th><th class="some">Origem</th><th class="num">Atendimentos</th></tr></thead><tbody>${lst.map((c) => `<tr class="clicavel" data-ficha="${esc(c.id)}"><td><div style="display:flex;gap:10px;align-items:center"><span class="av">${esc(inicial(c.nome))}</span><b>${esc(c.nome)}</b></div></td><td class="some">${esc(c.telefone || '')}</td><td class="some"><span class="selo">${esc(c.origem || '-')}</span></td><td class="num">${ats().filter((a) => a.clienteId === c.id).length}</td></tr>`).join('')}</tbody></table>` : vazio('clientes', D.clientes.length ? 'Nenhuma cliente encontrada.' : 'Cadastre a primeira cliente.')}</div>`;
}
function telaFicha() {
  const c = D.clientes.find((x) => x.id === fichaId); if (!c) { fichaId = null; return telaClientes(); }
  const ags = ats().filter((a) => a.clienteId === c.id).sort((a, b) => (b.data || '').localeCompare(a.data || ''));
  const docs = D.documentos.filter((d) => d.clienteId === c.id);
  const gasto = ags.filter((a) => a.status === 'realizado').reduce((s, a) => s + (Number(a.valor) || 0), 0);
  return topo(`<button class="btn btn-leve btn-sm" data-voltar><svg class="ic"><use href="#i-esq"/></svg>Clientes</button>`, '', `<button class="btn btn-ouro" data-msg-cli="${esc(c.id)}"><svg class="ic"><use href="#i-whats"/></svg>Mensagem</button><button class="btn btn-linha" data-anamnese="${esc(c.id)}"><svg class="ic"><use href="#i-lista"/></svg>Anamnese</button><button class="btn btn-cafe" data-novo-doc="orcamento" data-cli="${esc(c.id)}"><svg class="ic"><use href="#i-doc"/></svg>Orçamento</button><button class="btn btn-linha" data-ed-cli="${esc(c.id)}"><svg class="ic"><use href="#i-editar"/></svg>Editar</button>`) +
  `<div class="cartao" style="margin-bottom:16px"><div class="ficha-topo"><span class="av">${esc(inicial(c.nome))}</span><div><h1 style="font-family:var(--display);font-weight:400;font-size:30px">${esc(c.nome)}</h1><span class="selo">${esc(c.origem || 'Origem não informada')}</span></div></div>
  <div class="dl"><div><small>WhatsApp</small><b>${esc(c.telefone || '-')}</b></div><div><small>Instagram</small><b>${esc(c.instagram || '-')}</b></div><div><small>Aniversário</small><b>${esc(c.aniversario ? c.aniversario.split('-').reverse().join('/') : '-')}</b></div><div><small>Já investiu</small><b>${brl(gasto)}</b></div>${(() => { const dv = ags.filter((a) => a.status === 'realizado').reduce((s2, a) => s2 + restante(a), 0); return dv ? `<div><small>Devendo</small><b style="color:var(--verm)">${brl(dv)}</b></div>` : ''; })()}${c.obs ? `<div style="grid-column:1/-1"><small>Observações</small><b style="font-weight:500">${esc(c.obs)}</b></div>` : ''}${c.anamnese && c.anamnese.atualizada ? `<div style="grid-column:1/-1"><small>Anamnese</small><b style="font-weight:500">${esc(ANAM.filter(([k]) => c.anamnese[k]).map(([k, r]) => r.split(' (')[0].replace('?', '') + ': ' + c.anamnese[k]).join(' · '))}</b></div>` : ''}</div></div>
  <div class="grade g2"><div class="cartao"><h2>Atendimentos <button class="btn btn-leve btn-sm" data-novo-ag data-cli="${esc(c.id)}"><svg class="ic"><use href="#i-mais"/></svg>Marcar</button></h2><div class="lista">${ags.map(linhaAg).join('') || vazio('agenda', 'Nenhum atendimento ainda.')}</div></div>
  <div class="cartao"><h2>Documentos</h2><div class="lista">${docs.map(linhaDoc).join('') || vazio('doc', 'Nenhum documento ainda.')}</div></div></div>`;
}
function linhaDoc(d) { const c = cliente(d.clienteId); return `<div class="item"><div class="av" style="background:var(--bege);color:var(--ouro-t)"><svg class="ic"><use href="#i-doc"/></svg></div><div><b>${TIPOS[d.tipo] || 'Documento'} nº ${esc(String(d.numero || '').padStart(4, '0'))}</b><p>${esc(c.nome)} · ${esc(dataBR(d.data))} · ${brl(totalDoc(d).tot)}</p></div><div style="display:flex;gap:6px;align-items:center"><span class="selo ${STATUS_DOC[d.status] || ''}">${esc(d.status || 'rascunho')}</span><button class="btn btn-leve btn-sm" data-ver-doc="${esc(d.id)}">Abrir</button></div></div>`; }
function telaDocumentos() {
  const lst = D.documentos.filter((d) => filtro.tipo === 'todos' || d.tipo === filtro.tipo).sort((a, b) => (b.data || '').localeCompare(a.data || '') || (b.numero || 0) - (a.numero || 0));
  return bannerDemo() + topo('Documentos', 'Orçamentos, pedidos e comprovantes em PDF', `<button class="btn btn-ouro" data-novo-doc="orcamento"><svg class="ic"><use href="#i-mais"/></svg>Orçamento</button><button class="btn btn-cafe" data-novo-doc="pedido">Pedido</button><button class="btn btn-linha" data-novo-doc="comprovante">Comprovante</button><button class="btn btn-leve" data-rel-docs><svg class="ic"><use href="#i-pdf"/></svg>Relatório</button><button class="btn btn-leve" data-config><svg class="ic"><use href="#i-config"/></svg>Pix e condições</button>`) +
  `<div class="ferr"><div class="pilulas">${['todos', 'orcamento', 'pedido', 'comprovante'].map((t) => `<button class="pilula" data-tipo="${t}" aria-pressed="${filtro.tipo === t}">${t === 'todos' ? 'Todos' : TIPOS[t]}</button>`).join('')}</div></div>
  <div class="cartao"><div class="lista">${lst.map(linhaDoc).join('') || vazio('doc', 'Nenhum documento ainda. Crie o primeiro orçamento.')}</div></div>`;
}

/* ---------- financeiro ---------- */
function periodo() {
  if (fin.modo === 'ano') return { ini: fin.ano + '-01-01', fim: fin.ano + '-12-31', nome: 'Ano de ' + fin.ano };
  const [a, m] = fin.mes.split('-').map(Number); const nd = new Date(a, m, 0).getDate();
  return { ini: fin.mes + '-01', fim: fin.mes + '-' + String(nd).padStart(2, '0'), nome: meses[m - 1].replace(/^./, (c) => c.toUpperCase()) + ' de ' + a };
}
const noIntervalo = (dt, p) => dt && dt >= p.ini && dt <= p.fim;
function numeros(p) {
  const real = ats().filter((a) => a.status === 'realizado' && noIntervalo(a.data, p));
  const ent = D.lancamentos.filter((l) => l.tipo === 'entrada' && noIntervalo(l.data, p));
  const sai = D.lancamentos.filter((l) => l.tipo === 'saida' && noIntervalo(l.data, p));
  const recAt = real.reduce((s, a) => s + (Number(a.valor) || 0), 0);
  const recAv = ent.reduce((s, l) => s + (Number(l.valor) || 0), 0);
  const desp = sai.reduce((s, l) => s + (Number(l.valor) || 0), 0);
  return { real, ent, sai, recAt, recAv, rec: recAt + recAv, desp, lucro: recAt + recAv - desp, ticket: real.length ? recAt / real.length : 0 };
}
function agrupa(lista, chave, valor) { const m = new Map(); lista.forEach((x) => { const k = chave(x) || 'Não informado'; m.set(k, (m.get(k) || 0) + (Number(valor(x)) || 0)); }); return [...m.entries()].sort((a, b) => b[1] - a[1]); }
function seriesMeses(fimMes, n) {
  const [a, m] = fimMes.split('-').map(Number); const out = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(a, m - 1 - i, 1); const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); const nd = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); const r = numeros({ ini: k + '-01', fim: k + '-' + nd }); out.push({ k, rot: mesesC[d.getMonth()] + (d.getMonth() === 0 || i === n - 1 ? ' ' + String(d.getFullYear()).slice(2) : ''), nome: meses[d.getMonth()] + ' ' + d.getFullYear(), rec: r.rec, desp: r.desp }); }
  return out;
}
function niceMax(v) { if (v <= 0) return 100; const e = Math.pow(10, Math.floor(Math.log10(v))); const f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
function barraTopo(x, y, w, h, r) { if (h <= 0) return ''; r = Math.min(r, w / 2, h); return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`; }
function graficoMeses(serieToda) {
  const estreito = innerWidth < 640; const serie = estreito ? serieToda.slice(-6) : serieToda;
  const W = estreito ? 360 : 680, H = estreito ? 220 : 250, ml = 54, mr = 6, mt = 12, mb = 30, pw = W - ml - mr, ph = H - mt - mb;
  const max = niceMax(Math.max(...serie.map((s) => Math.max(s.rec, s.desp)), 0));
  const gw = pw / serie.length, bw = Math.max(4, Math.min(16, gw * 0.3));
  let g = '';
  for (let i = 0; i <= 4; i++) { const y = mt + ph - (ph * i) / 4; g += `<line class="${i ? 'grade-l' : 'base-l'}" x1="${ml}" x2="${W - mr}" y1="${y}" y2="${y}"/><text class="eixo" x="${ml - 8}" y="${y + 4}" text-anchor="end">${esc(brlCurto((max * i) / 4))}</text>`; }
  serie.forEach((s, i) => {
    const cx = ml + gw * i + gw / 2; const hr = (s.rec / max) * ph, hd = (s.desp / max) * ph;
    g += `<path d="${barraTopo(cx - bw - 1, mt + ph - hr, bw, hr, 4)}" fill="${COR_REC}"/><path d="${barraTopo(cx + 1, mt + ph - hd, bw, hd, 4)}" fill="${COR_DESP}"/>`;
    g += `<text class="eixo" x="${cx}" y="${H - 10}" text-anchor="middle">${esc(s.rot)}</text>`;
    g += `<rect class="alvo" tabindex="0" x="${ml + gw * i}" y="${mt}" width="${gw}" height="${ph}" data-dica="${esc(JSON.stringify([s.nome, s.rec, s.desp]))}" aria-label="${esc(s.nome + ': receita ' + brl(s.rec) + ', despesas ' + brl(s.desp))}"/>`;
  });
  return `<div class="legenda"><span><i style="background:${COR_REC}"></i>Receita</span><span><i style="background:${COR_DESP}"></i>Despesas</span></div>
  <div class="grafico"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Receita e despesas por mês">${g}</svg><div class="dica" id="dica"></div></div>
  <details class="tab-dados"><summary>Ver em tabela</summary><table class="tabela"><thead><tr><th>Mês</th><th class="num">Receita</th><th class="num">Despesas</th><th class="num">Lucro</th></tr></thead><tbody>${serieToda.map((s) => `<tr><td>${esc(s.nome)}</td><td class="num">${brl(s.rec)}</td><td class="num">${brl(s.desp)}</td><td class="num">${brl(s.rec - s.desp)}</td></tr>`).join('')}</tbody></table></details>`;
}
function ligaDica() {
  const box = tela.querySelector('.grafico'); if (!box) return; const dica = box.querySelector('#dica');
  const mostra = (el) => { const [n, r, d] = JSON.parse(el.dataset.dica); dica.innerHTML = `<b>${esc(n)}</b><span><i style="background:${COR_REC}"></i>Receita ${brl(r)}</span><br><span><i style="background:${COR_DESP}"></i>Despesas ${brl(d)}</span><br><span>Lucro ${brl(r - d)}</span>`; const bb = box.getBoundingClientRect(), eb = el.getBoundingClientRect(); let x = eb.left - bb.left + eb.width / 2; x = Math.max(80, Math.min(bb.width - 80, x)); dica.style.left = x + 'px'; dica.style.top = (eb.top - bb.top + 40) + 'px'; dica.classList.add('ver'); };
  box.querySelectorAll('.alvo').forEach((el) => { el.addEventListener('pointerenter', () => mostra(el)); el.addEventListener('focus', () => mostra(el)); el.addEventListener('pointerleave', () => dica.classList.remove('ver')); el.addEventListener('blur', () => dica.classList.remove('ver')); });
}
function telaFinanceiro() {
  const p = periodo(), n = numeros(p), h = hojeISO();
  const futuros = ats().filter((a) => a.data >= h && (a.status === 'confirmado' || a.status === 'pendente'));
  const aReceber = futuros.reduce((s, a) => s + Math.max(0, (Number(a.valor) || 0) - (Number(a.sinal) || 0)), 0);
  const sinaisF = futuros.reduce((s, a) => s + (Number(a.sinal) || 0), 0);
  const semBaixa = ats().filter((a) => a.data < h && (a.status === 'confirmado' || a.status === 'pendente'));
  let comp = null;
  if (fin.modo === 'mes') { const [a, m] = fin.mes.split('-').map(Number); const d = new Date(a, m - 2, 1); const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); comp = numeros({ ini: k + '-01', fim: k + '-31' }); }
  const varr = (atual, ant) => { if (!comp || !ant) return ''; const pc = Math.round(((atual - ant) / ant) * 100); return `<span class="var ${pc >= 0 ? 'sobe' : 'desce'}">${pc >= 0 ? '▲' : '▼'} ${Math.abs(pc)}% vs mês anterior</span>`; };
  const meta = Number(D.config.meta_mes) || 0;
  const serie = fin.modo === 'ano' ? seriesMeses(fin.ano + '-12', 12) : seriesMeses(fin.mes, 12);
  const porServ = agrupa(n.real, (a) => a.servico, (a) => a.valor);
  const porOrig = agrupa(n.real, (a) => cliente(a.clienteId).origem, (a) => a.valor);
  const porPag = agrupa([...n.real, ...n.ent.map((l) => ({ pagamento: l.forma, valor: l.valor }))], (a) => a.pagamento, (a) => a.valor);
  const porCat = agrupa(n.sai, (l) => l.categoria, (l) => l.valor);
  const movs = [...n.real.map((a) => ({ t: 'e', data: a.data, nome: a.servico || 'Atendimento', sub: cliente(a.clienteId).nome + (a.pagamento ? ' · ' + a.pagamento : ''), valor: a.valor, ag: a.id })), ...n.ent.map((l) => ({ t: 'e', data: l.data, nome: l.descricao || l.categoria || 'Entrada', sub: (l.categoria || '') + (l.forma ? ' · ' + l.forma : ''), valor: l.valor, lc: l.id })), ...n.sai.map((l) => ({ t: 's', data: l.data, nome: l.descricao || l.categoria || 'Saída', sub: (l.categoria || '') + (l.forma ? ' · ' + l.forma : ''), valor: l.valor, lc: l.id }))].sort((a, b) => (b.data || '').localeCompare(a.data || ''));
  const anos = [...new Set([h.slice(0, 4), ...D.agenda.map((a) => (a.data || '').slice(0, 4)), ...D.lancamentos.map((l) => (l.data || '').slice(0, 4))].filter(Boolean))].sort().reverse();
  return bannerDemo() + topo('Financeiro', p.nome, `<button class="btn btn-ouro" data-lanc="entrada"><svg class="ic"><use href="#i-mais"/></svg>Entrada</button><button class="btn btn-cafe" data-lanc="saida"><svg class="ic"><use href="#i-mais"/></svg>Saída</button><button class="btn btn-leve" data-rel-fin><svg class="ic"><use href="#i-pdf"/></svg>Relatório PDF</button><button class="btn btn-leve" data-csv="financeiro"><svg class="ic"><use href="#i-baixar"/></svg>Planilha</button>`) +
  `<div class="ferr periodo"><div class="pilulas"><button class="pilula" data-fmodo="mes" aria-pressed="${fin.modo === 'mes'}">Mês</button><button class="pilula" data-fmodo="ano" aria-pressed="${fin.modo === 'ano'}">Ano</button></div>${fin.modo === 'mes' ? `<input type="month" id="f-mes" value="${esc(fin.mes)}" aria-label="Escolher mês">` : `<select id="f-ano" aria-label="Escolher ano">${anos.map((a) => `<option ${a === fin.ano ? 'selected' : ''}>${a}</option>`).join('')}</select>`}<button class="btn btn-leve btn-sm" data-meta><svg class="ic"><use href="#i-estrela"/></svg>${meta ? 'Meta ' + brl(meta) : 'Definir meta do mês'}</button></div>
  ${semBaixa.length ? `<div class="demo" style="justify-content:space-between;flex-wrap:wrap"><span>${semBaixa.length} atendimento${semBaixa.length > 1 ? 's' : ''} que já passaram ainda não ${semBaixa.length > 1 ? 'foram marcados' : 'foi marcado'} como realizado. Eles só entram na receita depois disso.</span><button class="btn btn-cafe btn-sm" data-baixa>Dar baixa</button></div>` : ''}
  <div class="grade g4" style="margin-bottom:16px">
    <div class="cartao kpi escuro"><small><svg class="ic"><use href="#i-dinheiro"/></svg>Receita</small><b>${brl(n.rec)}</b><span>${n.real.length} atendimento${n.real.length === 1 ? '' : 's'}${n.recAv ? ' + ' + brl(n.recAv) + ' avulso' : ''}</span>${varr(n.rec, comp && comp.rec)}${meta && fin.modo === 'mes' ? `<div class="meta" title="Meta do mês"><i style="width:${Math.min(100, (n.rec / meta) * 100)}%"></i></div><span>${Math.round((n.rec / meta) * 100)}% da meta</span>` : ''}</div>
    <div class="cartao kpi"><small><svg class="ic"><use href="#i-lixo"/></svg>Despesas</small><b>${brl(n.desp)}</b><span>${n.sai.length} lançamento${n.sai.length === 1 ? '' : 's'}</span></div>
    <div class="cartao kpi"><small><svg class="ic"><use href="#i-grafico"/></svg>Lucro</small><b style="color:${n.lucro < 0 ? 'var(--verm)' : 'var(--cafe)'}">${brl(n.lucro)}</b><span>ticket médio ${brl(n.ticket)}</span></div>
    <div class="cartao kpi"><small><svg class="ic"><use href="#i-agenda"/></svg>A receber</small><b>${brl(aReceber)}</b><span>${futuros.length} agendado${futuros.length === 1 ? '' : 's'} · ${brl(sinaisF)} já em sinais</span></div>
  </div>
  <div class="cartao" style="margin-bottom:16px"><h2>Receita e despesas <small>${fin.modo === 'ano' ? fin.ano : innerWidth < 640 ? 'últimos 6 meses' : 'últimos 12 meses'}</small></h2>${graficoMeses(serie)}</div>
  <div class="grade g2" style="margin-bottom:16px">
    <div class="cartao"><h2>Receita por serviço</h2>${barrasH(porServ, brl) || vazio('pincel', 'Nenhum atendimento realizado no período.')}</div>
    <div class="grade">
      <div class="cartao"><h2>Por origem da cliente</h2>${barrasH(porOrig, brl) || vazio('clientes', 'Sem dados no período.')}</div>
      <div class="cartao"><h2>Forma de pagamento</h2>${barrasH(porPag, brl) || vazio('dinheiro', 'Sem dados no período.')}</div>
    </div>
  </div>
  <div class="grade g2">
    <div class="cartao"><h2>Movimentações <small>${movs.length}</small></h2><div class="lista">${movs.map((m) => `<div class="mov"><span class="sinal ${m.t}">${m.t === 'e' ? '+' : '−'}</span><div><b>${esc(m.nome)}</b><p>${esc(dataBR(m.data))} · ${esc(m.sub)}</p></div><strong style="color:${m.t === 'e' ? 'var(--verde)' : 'var(--verm)'}">${m.t === 'e' ? '' : '− '}${brl(m.valor)}</strong><button class="btn btn-leve btn-sm" ${m.lc ? `data-ed-lanc="${esc(m.lc)}"` : `data-ed-ag="${esc(m.ag)}"`} aria-label="Editar"><svg class="ic"><use href="#i-editar"/></svg></button></div>`).join('') || vazio('dinheiro', 'Nada lançado neste período.')}</div></div>
    <div class="cartao"><h2>Despesas por categoria</h2>${barrasH(porCat, brl) || vazio('lixo', 'Nenhuma saída no período.')}</div>
  </div>` + blocoFluxo() + blocoClientesRel();
}
function formLanc(l) {
  l = l || { tipo: 'saida', data: hojeISO(), forma: 'Pix' };
  const cats = l.tipo === 'entrada' ? CAT_ENTRADA : CAT_SAIDA;
  abrir((l.id ? 'Editar ' : 'Nova ') + (l.tipo === 'entrada' ? 'entrada' : 'saída'), `<div class="form">${campo('f-data', 'Data', l.data, 'date')}${campo('f-valor', 'Valor (R$)', l.valor ?? '', 'number')}${sel('f-cat', 'Categoria', l.categoria || cats[0], cats.map((c) => [c, c]))}${sel('f-forma', 'Forma de pagamento', l.forma || 'Pix', PAGAMENTOS.map((c) => [c, c]))}${campo('f-desc', 'Descrição', l.descricao, 'text', 'inteiro')}</div>${l.tipo === 'entrada' ? '<p class="dica-txt" style="margin-top:14px">Atendimentos da agenda marcados como realizados já entram na receita sozinhos. Use a entrada só para o que não passou pela agenda, como venda de produto.</p>' : ''}`,
    `${l.id ? '<button class="btn btn-perigo" id="del">Apagar</button>' : ''}<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok"><svg class="ic"><use href="#i-check"/></svg>Salvar</button>`);
  document.getElementById('ok').onclick = async () => { if (!(Number(v('f-valor')) > 0)) { toast('Coloque o valor'); return; } await salvar('lancamentos', { id: l.id, tipo: l.tipo, data: v('f-data') || hojeISO(), valor: Number(v('f-valor')), categoria: v('f-cat'), forma: v('f-forma'), descricao: v('f-desc') }); fechar(); toast('Lançamento salvo'); };
  const del = document.getElementById('del'); if (del) del.onclick = () => confirmar('Apagar este lançamento?', () => apagar('lancamentos', l.id));
}
function formBaixa() {
  const h = hojeISO(); const lst = ats().filter((a) => a.data < h && (a.status === 'confirmado' || a.status === 'pendente')).sort((a, b) => (a.data || '').localeCompare(b.data || ''));
  abrir('Dar baixa nos atendimentos', `<p class="dica-txt">Marque os que aconteceram. Os que não aconteceram, deixe sem marcar e cancele depois pela agenda.</p><div class="lista">${lst.map((a) => `<label class="item" style="cursor:pointer"><input type="checkbox" data-bx="${esc(a.id)}" checked style="width:22px;height:22px;accent-color:#2b211b"><div><b>${esc(cliente(a.clienteId).nome)}</b><p>${esc(dataBR(a.data))} · ${esc(a.servico || '')} · ${brl(a.valor)}</p></div></label>`).join('')}</div>`, `<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok"><svg class="ic"><use href="#i-check"/></svg>Marcar como realizados</button>`);
  document.getElementById('ok').onclick = async () => { const ids = [...modal.querySelectorAll('[data-bx]:checked')].map((x) => x.dataset.bx); for (const id of ids) { const a = D.agenda.find((x) => x.id === id); await salvar('agenda', Object.assign({}, a, { status: 'realizado' })); } fechar(); toast(ids.length + ' atendimento(s) com baixa'); };
}
function formMeta() {
  abrir('Meta de receita do mês', `<div class="form">${campo('f-meta', 'Quanto você quer faturar por mês (R$)', D.config.meta_mes || '', 'number', 'inteiro')}</div>`, `<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok">Salvar</button>`);
  document.getElementById('ok').onclick = async () => { await salvarConfig('atelie', Object.assign({}, D.config, { meta_mes: Number(v('f-meta')) || 0 })); fechar(); toast('Meta salva'); };
}

/* ---------- serviços ---------- */
function telaServicos() {
  return bannerDemo() + topo('Serviços', 'Aparecem no site, no catálogo e nos orçamentos', `<button class="btn btn-ouro" data-novo-serv><svg class="ic"><use href="#i-mais"/></svg>Novo serviço</button>`) +
  (D.servicos.length ? `<div class="servicos">${servOrd().map((s) => `<article class="serv"><img src="${esc(srcFoto(s.foto))}" alt="" loading="lazy"><div class="c"><h3>${esc(s.nome)}</h3><p>${esc(s.descricao || '')}</p><div class="pr"><b>${s.preco ? 'a partir de ' + brl(s.preco) : 'sob consulta'}</b><span class="selo">${esc(s.duracao || '')}</span></div><div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn btn-leve btn-sm" data-ed-serv="${esc(s.id)}"><svg class="ic"><use href="#i-editar"/></svg>Editar</button>${s.noSite ? '<span class="selo verde">no site</span>' : '<span class="selo">fora do site</span>'}${s.noCatalogo ? '<span class="selo verde">no catálogo</span>' : ''}${s.destaque ? '<span class="selo ouro">mais pedido</span>' : ''}</div></div></article>`).join('')}</div>` : `<div class="cartao">${vazio('pincel', 'Cadastre os serviços com preço e duração.')}</div>`);
}
function campoFoto(id, rot, val) { return `<div class="campo inteiro"><label>${rot}</label><div class="esc-foto"><img id="${id}-img" src="${esc(srcFoto(val))}" alt=""><input type="hidden" id="${id}" value="${esc(val || '')}"><button class="btn btn-leve btn-sm" type="button" data-escolher="${id}"><svg class="ic"><use href="#i-foto"/></svg>Trocar foto</button></div></div>`; }
const chave = (id, rot, on) => `<label class="chave campo"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}>${rot}</label>`;
const marcado = (id) => !!(document.getElementById(id) || {}).checked;
function formServico(s) {
  s = s || { noCatalogo: true, noSite: true, icone: 'pincel', ordem: D.servicos.length + 1 };
  abrir(s.id ? 'Editar serviço' : 'Novo serviço', `<div class="form">${campo('f-nome', 'Nome do serviço', s.nome, 'text', 'inteiro')}${campo('f-preco', 'Preço a partir de (R$, deixe 0 para "sob consulta")', s.preco || '', 'number')}${campo('f-dur', 'Duração', s.duracao || '', 'text')}${campoFoto('f-foto', 'Foto do serviço', s.foto)}${sel('f-ic', 'Ícone no site', s.icone || 'pincel', Object.entries(ICONES))}${campo('f-ordem', 'Posição (1 aparece primeiro)', s.ordem || '', 'number')}${area('f-desc', 'Descrição', s.descricao)}${campo('f-ass', 'Assunto na mensagem do WhatsApp (ex.: a maquiagem social)', s.assunto || '', 'text', 'inteiro')}${chave('f-site', 'Mostrar no site', s.noSite)}${chave('f-cat', 'Mostrar no catálogo', s.noCatalogo)}${chave('f-dest', 'Marcar como "mais pedido"', s.destaque)}</div>`,
    `${s.id ? '<button class="btn btn-perigo" id="del">Apagar</button>' : ''}<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok"><svg class="ic"><use href="#i-check"/></svg>Salvar</button>`);
  document.getElementById('ok').onclick = async () => { if (!v('f-nome').trim()) { toast('Coloque o nome'); return; } await salvar('servicos', { id: s.id, nome: v('f-nome').trim(), preco: Number(v('f-preco')) || 0, duracao: v('f-dur'), foto: v('f-foto'), icone: v('f-ic'), ordem: Number(v('f-ordem')) || 0, descricao: v('f-desc'), assunto: v('f-ass'), noSite: marcado('f-site'), noCatalogo: marcado('f-cat'), destaque: marcado('f-dest') }); selCatalogo = null; fechar(); toast('Serviço salvo'); };
  const del = document.getElementById('del'); if (del) del.onclick = () => confirmar('Apagar o serviço ' + esc(s.nome) + '?', () => apagar('servicos', s.id));
}

/* ---------- fotos ---------- */
function telaFotos() {
  const f = filtro.foto;
  const lst = fotosOrd().filter((x) => f === 'todas' || (f === 'site' ? x.noSite : f === 'catalogo' ? x.noCatalogo : f === 'fora' ? !x.noSite : x.categoria === f));
  return bannerDemo() + topo('Fotos', `${D.fotos.length} fotos · ${D.fotos.filter((x) => x.noSite).length} no site · ${D.fotos.filter((x) => x.noCatalogo).length} no catálogo`, `<label class="btn btn-ouro enviar-ft"><svg class="ic"><use href="#i-enviar"/></svg>Enviar fotos<input type="file" accept="image/*" multiple id="up-fotos"></label>`) +
  `<div class="barra-envio" id="barra-envio" hidden><i style="width:0"></i></div>
  <div class="ferr"><div class="pilulas">${[['todas', 'Todas'], ['noiva', 'Noivas'], ['penteado', 'Penteados'], ['social', 'Social e festas'], ['site', 'No site'], ['catalogo', 'No catálogo'], ['fora', 'Escondidas']].map(([k, n]) => `<button class="pilula" data-ffoto="${k}" aria-pressed="${f === k}">${n}</button>`).join('')}</div></div>
  <p class="dica-txt">As fotos marcadas "no site" aparecem na galeria de trabalhos, na ordem daqui. Use as setas para mudar a posição. As marcadas "no catálogo" entram na página de trabalhos do catálogo em PDF.</p>
  ${lst.length ? `<div class="fotos-g">${lst.map((x) => `<article class="ft"><img src="${esc(srcFoto(x.url))}" alt="${esc(x.legenda || '')}" loading="lazy"><div class="c"><p>${esc(x.legenda || 'Sem legenda')}</p><div class="selos"><span class="selo">${esc(CATS_FOTO[x.categoria] || x.categoria)}</span>${x.noSite ? '<span class="selo verde">site</span>' : '<span class="selo verm">escondida</span>'}${x.noCatalogo ? '<span class="selo ouro">catálogo</span>' : ''}</div><div class="acs"><button data-mover="${esc(x.id)}" data-dir="-1" aria-label="Mover para trás"><svg class="ic"><use href="#i-esq"/></svg></button><button data-ed-foto="${esc(x.id)}" aria-label="Editar foto"><svg class="ic"><use href="#i-editar"/></svg></button><button data-mover="${esc(x.id)}" data-dir="1" aria-label="Mover para frente"><svg class="ic"><use href="#i-dir"/></svg></button></div></div></article>`).join('')}</div>` : `<div class="cartao">${vazio('foto', 'Nenhuma foto aqui ainda.')}</div>`}`;
}
async function reduzir(file, max) {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((ok, er) => { const i = new Image(); i.onload = () => ok(i); i.onerror = er; i.src = url; });
    const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    const w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h);
    const blob = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.86));
    return { blob, w, h };
  } finally { URL.revokeObjectURL(url); }
}
async function enviarArquivos(files, categoria) {
  const barra = document.getElementById('barra-envio'); if (barra) barra.hidden = false;
  const novos = []; let ordem = Math.max(0, ...D.fotos.map((x) => x.ordem || 0));
  for (let k = 0; k < files.length; k++) {
    const file = files[k];
    try {
      const { blob, w, h } = await reduzir(file, 1600);
      let url, caminho = null;
      if (demo) url = URL.createObjectURL(blob);
      else {
        caminho = new Date().getFullYear() + '/' + uid() + '.jpg';
        const { error } = await sb.storage.from('fotos').upload(caminho, blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false });
        if (error) throw error;
        url = sb.storage.from('fotos').getPublicUrl(caminho).data.publicUrl;
      }
      const id = await salvar('fotos', { url, caminho, categoria: categoria || 'social', legenda: (file.name || '').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/^(img|dsc|whatsapp image|pxl|image)\b.*$/i, ''), ordem: ++ordem, noSite: true, noCatalogo: false, largura: w, altura: h });
      novos.push(id);
    } catch (e) { console.error(e); toast('Não consegui enviar ' + (file.name || 'uma foto')); }
    if (barra) barra.firstElementChild.style.width = ((k + 1) / files.length) * 100 + '%';
  }
  if (barra) setTimeout(() => { barra.hidden = true; }, 800);
  if (novos.length) toast(novos.length + ' foto(s) enviada(s)');
  return novos;
}
function formFoto(x) {
  abrir('Editar foto', `<div class="form"><div class="campo inteiro"><img src="${esc(srcFoto(x.url))}" alt="" style="width:100%;max-height:340px;object-fit:contain;border-radius:12px;background:var(--bege)"></div>${campo('f-leg', 'Legenda (descreva a foto: ajuda no Google)', x.legenda, 'text', 'inteiro')}${sel('f-catf', 'Categoria no site', x.categoria, Object.entries(CATS_FOTO))}${campo('f-ord', 'Posição', x.ordem || '', 'number')}${campo('f-link', 'Link do post no Instagram (opcional)', x.link || '', 'url', 'inteiro')}${chave('f-site', 'Mostrar na galeria do site', x.noSite)}${chave('f-cat', 'Usar no catálogo em PDF', x.noCatalogo)}</div>`,
    `<button class="btn btn-perigo" id="del">Apagar</button><button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok"><svg class="ic"><use href="#i-check"/></svg>Salvar</button>`);
  document.getElementById('ok').onclick = async () => { await salvar('fotos', Object.assign({}, x, { legenda: v('f-leg'), categoria: v('f-catf'), ordem: Number(v('f-ord')) || 0, link: v('f-link'), noSite: marcado('f-site'), noCatalogo: marcado('f-cat') })); fechar(); toast('Foto salva'); };
  document.getElementById('del').onclick = () => confirmar('Apagar esta foto? Ela sai do site e do catálogo.', async () => { if (!demo && x.caminho) await sb.storage.from('fotos').remove([x.caminho]); await apagar('fotos', x.id); });
}
async function moverFoto(id, dir) {
  const lst = fotosOrd(); const i = lst.findIndex((x) => x.id === id); const j = i + dir; if (i < 0 || j < 0 || j >= lst.length) return;
  lst.forEach((x, k) => { x.ordem = k + 1; });
  const a = lst[i], b = lst[j]; const oa = a.ordem; a.ordem = b.ordem; b.ordem = oa;
  if (demo) { render(); return; }
  const { error } = await sb.from('fotos').upsert(lst.map((x) => ({ id: x.id, url: x.url, ordem: x.ordem })), { onConflict: 'id' });
  if (error) { toast('Não foi possível mover'); return; }
  render();
}
/* seletor de foto (segunda janela) */
const fundo2 = document.getElementById('fundo2'), modal2 = document.getElementById('modal2');
function escolherFoto(atual, aoEscolher) {
  const lista = () => `<div class="picker">${fotosOrd().map((x) => `<button type="button" data-pick="${esc(x.url)}" aria-pressed="${x.url === atual}"><img src="${esc(srcFoto(x.url))}" alt="${esc(x.legenda || '')}" loading="lazy"></button>`).join('')}</div>`;
  modal2.innerHTML = `<header><h3 id="m2-titulo">Escolha a foto</h3><button data-fechar2 aria-label="Fechar"><svg class="ic"><use href="#i-x"/></svg></button></header><div class="corpo"><label class="btn btn-ouro enviar-ft" style="margin-bottom:14px"><svg class="ic"><use href="#i-enviar"/></svg>Enviar foto nova<input type="file" accept="image/*" id="up-pick"></label><div id="pick-lista">${lista()}</div></div>`;
  fundo2.classList.add('aberto');
  modal2.onclick = (e) => { const b = e.target.closest('[data-pick]'); if (b) { aoEscolher(b.dataset.pick); fundo2.classList.remove('aberto'); } if (e.target.closest('[data-fechar2]')) fundo2.classList.remove('aberto'); };
  document.getElementById('up-pick').onchange = async (e) => { const ids = await enviarArquivos([...e.target.files], 'social'); const f = D.fotos.find((x) => x.id === ids[0]); if (f) { aoEscolher(f.url); fundo2.classList.remove('aberto'); } };
}
fundo2.addEventListener('click', (e) => { if (e.target === fundo2) fundo2.classList.remove('aberto'); });

/* ---------- site ---------- */
function telaSite() {
  const s = D.site; const c = contato();
  const t = (k, rot, tipo) => campo('s-' + k, rot, s[k], tipo || 'text', 'inteiro');
  const a = (k, rot) => area('s-' + k, rot, s[k]);
  return bannerDemo() + topo('Site', 'Mude textos, fotos e contatos. O site atualiza sozinho.', `${c.url ? `<a class="btn btn-linha" href="${esc(c.url)}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-olho"/></svg>Ver o site</a>` : ''}<button class="btn btn-ouro" data-salvar-site><svg class="ic"><use href="#i-check"/></svg>Salvar mudanças</button>`) +
  `<p class="dica-txt">Dica: coloque uma parte do título entre *asteriscos* para ela aparecer em itálico dourado, como em "Maquiagem que dura *a festa inteira.*". Os serviços e preços são editados na aba Serviços; a galeria, na aba Fotos.</p>
  <div class="grade g2">
    <div>
      <div class="cartao bloco-site"><h2>Topo do site</h2><div class="form">${t('hero_olho', 'Frase pequena acima do título')}${t('hero_titulo', 'Título principal')}${a('hero_texto', 'Texto abaixo do título')}${t('hero_selo', 'Selo na foto')}${campoFoto('s-foto_hero', 'Foto principal', s.foto_hero)}</div></div>
      <div class="cartao bloco-site"><h2>Faixa de diferenciais</h2><div class="form">${a('diferenciais', 'Um diferencial por linha')}</div></div>
      <div class="cartao bloco-site"><h2>Serviços</h2><div class="form">${t('serv_titulo', 'Título da seção')}${a('serv_texto', 'Texto da seção')}${chave('s-mostrar_precos', 'Mostrar os preços no site (senão aparece "sob consulta")', s.mostrar_precos)}</div></div>
      <div class="cartao bloco-site"><h2>Noivas</h2><div class="form">${t('noiva_titulo', 'Título da seção')}${campoFoto('s-foto_noiva', 'Foto da seção de noivas', s.foto_noiva)}</div></div>
    </div>
    <div>
      <div class="cartao bloco-site"><h2>Sobre a Thalita</h2><div class="form">${t('sobre_titulo', 'Título')}${a('sobre_texto', 'Texto (deixe uma linha em branco entre os parágrafos)')}${campoFoto('s-foto_sobre', 'Foto do sobre', s.foto_sobre)}</div></div>
      <div class="cartao bloco-site"><h2>Como agendar</h2><div class="form">${a('agendar_texto', 'Texto da seção')}</div></div>
      <div class="cartao bloco-site"><h2>Contato</h2><div class="form">${campo('s-whatsapp', 'WhatsApp com DDD (só números)', s.whatsapp, 'tel')}${campo('s-instagram', 'Instagram (sem @)', s.instagram)}${t('endereco', 'Endereço')}${t('atendimento', 'Atendimento')}${campo('s-nota', 'Nota no Google (vai no catálogo)', s.nota)}${campo('s-site_url', 'Endereço do site', s.site_url, 'url')}</div></div>
    </div>
  </div>`;
}
const CHAVES_SITE = ['hero_olho', 'hero_titulo', 'hero_texto', 'hero_selo', 'foto_hero', 'diferenciais', 'serv_titulo', 'serv_texto', 'noiva_titulo', 'foto_noiva', 'sobre_titulo', 'sobre_texto', 'foto_sobre', 'agendar_texto', 'whatsapp', 'instagram', 'endereco', 'atendimento', 'nota', 'site_url'];
async function salvarSite() {
  const novo = Object.assign({}, D.site);
  CHAVES_SITE.forEach((k) => { const el = document.getElementById('s-' + k); if (el) novo[k] = el.value.trim(); });
  novo.whatsapp = soDig(novo.whatsapp); if (novo.whatsapp && novo.whatsapp.length <= 11) novo.whatsapp = '55' + novo.whatsapp;
  novo.instagram = String(novo.instagram || '').replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '');
  novo.mostrar_precos = marcado('s-mostrar_precos');
  await salvarConfig('site', novo); toast('Site atualizado');
}

/* ---------- catálogo ---------- */
function telaCatalogo() {
  if (!selCatalogo || (!selCatalogo.mexeu && selCatalogo.size === 0)) selCatalogo = new Set(D.servicos.filter((s) => s.noCatalogo).map((s) => s.id));
  const s = D.site, c = contato(); const fc = fotosOrd().filter((x) => x.noCatalogo);
  const lst = servOrd().filter((x) => selCatalogo.has(x.id));
  const pags = 2 + Math.ceil(lst.length / 2) + Math.ceil(Math.min(fc.length, 18) / 9) + 1;
  return bannerDemo() + topo('Catálogo', 'Monte o catálogo e gere o PDF para mandar às clientes', `<button class="btn btn-leve" data-ajustes-cat><svg class="ic"><use href="#i-editar"/></svg>Textos e capa</button><button class="btn btn-ouro" data-gerar-cat><svg class="ic"><use href="#i-pdf"/></svg>Gerar catálogo em PDF</button>`) +
  `<div class="grade g2"><div class="grade"><div class="cartao"><h2>Serviços no catálogo <small>${selCatalogo.size} escolhidos</small></h2><div class="lista">${servOrd().map((x) => `<label class="item" style="cursor:pointer"><input type="checkbox" data-cat="${esc(x.id)}" ${selCatalogo.has(x.id) ? 'checked' : ''} style="width:22px;height:22px;accent-color:#2b211b"><div><b>${esc(x.nome)}</b><p>${x.preco ? 'a partir de ' + brl(x.preco) : 'sob consulta'} · ${esc(x.duracao || '')}</p></div><img src="${esc(srcFoto(x.foto))}" alt="" style="width:48px;height:48px;border-radius:10px;object-fit:cover"></label>`).join('') || vazio('pincel', 'Cadastre serviços primeiro.')}</div></div>
  <div class="cartao"><h2>Fotos da página de trabalhos <small>${fc.length} escolhidas</small></h2><p class="dica-txt">Toque nas fotos para colocar ou tirar do catálogo. Entram até 18, em páginas de 9.</p><div class="picker">${fotosOrd().map((x) => `<button type="button" data-fcat="${esc(x.id)}" aria-pressed="${!!x.noCatalogo}"><img src="${esc(srcFoto(x.url))}" alt="${esc(x.legenda || '')}" loading="lazy"></button>`).join('') || vazio('foto', 'Envie fotos na aba Fotos.')}</div></div></div>
  <div class="cartao" style="align-self:start"><h2>Como fica <small>${pags} páginas</small></h2><div class="folheto">
    <div class="capa-cat"><div class="cc-txt"><img src="img/logo_mark_bege.svg" alt=""><small>Maquiagem e penteado · Sarzedo</small><b>${esc(s.cat_titulo || 'Catálogo de serviços')}</b><em>${esc(s.cat_frase || '')}</em></div><img class="cc-foto" src="${esc(srcFoto(s.foto_capa_catalogo || s.foto_hero))}" alt=""></div>
    <div class="cat-grade">${lst.map((x, k) => `<div class="cat-card"><img src="${esc(srcFoto(x.foto))}" alt=""><div><em>${String(k + 1).padStart(2, '0')}</em><b>${esc(x.nome)}</b><span>${esc(x.duracao || '')}</span><strong>${x.preco ? 'a partir de ' + brl(x.preco) : 'sob consulta'}</strong></div></div>`).join('') || vazio('catalogo', 'Marque os serviços ao lado.')}</div>
    <div class="fim-cat"><b>Garanta a sua data <em>em três passos</em></b><span>QR codes do WhatsApp, Instagram @${esc(c.ig)} e do site</span></div>
  </div></div></div>`;
}
function formAjustesCat() {
  const s = D.site;
  abrir('Textos e capa do catálogo', `<div class="form">${campo('c-titulo', 'Título da capa', s.cat_titulo, 'text', 'inteiro')}${campo('c-frase', 'Frase da capa', s.cat_frase, 'text', 'inteiro')}${campoFoto('c-capa', 'Foto da capa', s.foto_capa_catalogo || s.foto_hero)}${area('c-sobre', 'Texto da página "Sobre"', s.cat_sobre)}${campoFoto('c-fsobre', 'Foto da página "Sobre"', s.foto_sobre)}</div>`, `<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok">Salvar</button>`);
  document.getElementById('ok').onclick = async () => { await salvarConfig('site', Object.assign({}, D.site, { cat_titulo: v('c-titulo'), cat_frase: v('c-frase'), foto_capa_catalogo: v('c-capa'), cat_sobre: v('c-sobre'), foto_sobre: v('c-fsobre') })); fechar(); toast('Catálogo atualizado'); };
}

/* ---------- formulários ---------- */
const fundo = document.getElementById('fundo'), modal = document.getElementById('modal');
function abrir(titulo, corpo, rodape) { modal.innerHTML = `<header><h3 id="m-titulo">${titulo}</h3><button data-fechar aria-label="Fechar"><svg class="ic"><use href="#i-x"/></svg></button></header><div class="corpo">${corpo}</div>${rodape ? `<footer>${rodape}</footer>` : ''}`; fundo.classList.add('aberto'); const f = modal.querySelector('input:not([type=hidden]):not([type=checkbox]),select,textarea'); if (f && matchMedia('(min-width:900px)').matches) setTimeout(() => f.focus(), 60); }
function fechar() { fundo.classList.remove('aberto'); }
fundo.addEventListener('click', (e) => { if (e.target === fundo || e.target.closest('[data-fechar]')) fechar(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (fundo2.classList.contains('aberto')) fundo2.classList.remove('aberto'); else fechar(); } });
const campo = (id, rot, val, tipo, extra) => `<div class="campo ${extra || ''}"><label for="${id}">${rot}</label><input id="${id}" type="${tipo || 'text'}" value="${esc(val ?? '')}"${tipo === 'number' ? ' inputmode="decimal" step="0.01"' : ''}></div>`;
const sel = (id, rot, val, opts, extra) => `<div class="campo ${extra || ''}"><label for="${id}">${rot}</label><select id="${id}">${opts.map(([vv, n]) => `<option value="${esc(vv)}" ${String(vv) === String(val ?? '') ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`;
const area = (id, rot, val) => `<div class="campo inteiro"><label for="${id}">${rot}</label><textarea id="${id}">${esc(val ?? '')}</textarea></div>`;
const v = (id) => (document.getElementById(id) || {}).value || '';
function confirmar(texto, acao) { abrir('Confirmar', `<p>${texto}</p>`, `<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-perigo" id="sim">Apagar</button>`); document.getElementById('sim').onclick = async () => { try { await acao(); fechar(); toast('Apagado'); } catch (e) { } }; }
function formCliente(c) {
  c = c || {};
  abrir(c.id ? 'Editar cliente' : 'Nova cliente', `<div class="form">${campo('f-nome', 'Nome', c.nome, 'text', 'inteiro')}${campo('f-tel', 'WhatsApp', c.telefone, 'tel')}${campo('f-ig', 'Instagram', c.instagram)}${sel('f-orig', 'De onde veio', c.origem || 'Instagram', ORIGENS.map((o) => [o, o]))}${campo('f-aniv', 'Aniversário (dia e mês)', c.aniversario ? '2000-' + c.aniversario : '', 'date')}${area('f-obs', 'Observações (pele, alergias, estilo, evento)', c.obs)}</div>`,
    `${c.id ? '<button class="btn btn-perigo" id="del">Apagar</button>' : ''}<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok"><svg class="ic"><use href="#i-check"/></svg>Salvar</button>`);
  document.getElementById('ok').onclick = async () => { if (!v('f-nome').trim()) { toast('Coloque o nome'); return; } const id = await salvar('clientes', { id: c.id, nome: v('f-nome').trim(), telefone: v('f-tel'), instagram: v('f-ig'), origem: v('f-orig'), aniversario: v('f-aniv') ? v('f-aniv').slice(5) : '', obs: v('f-obs') }); fechar(); toast('Cliente salva'); if (!c.id && id) { aba = 'clientes'; fichaId = id; render(); } };
  const del = document.getElementById('del'); if (del) del.onclick = () => confirmar('Apagar ' + esc(c.nome) + '? Os atendimentos e documentos dela continuam salvos.', async () => { await apagar('clientes', c.id); fichaId = null; });
}
function opcoesClientes() { return [['', 'Escolha a cliente'], ...D.clientes.slice().sort((a, b) => (a.nome || '').localeCompare(b.nome || '')).map((c) => [c.id, c.nome])]; }
function abreLink(url) { const l = document.createElement('a'); l.href = url; l.target = '_blank'; l.rel = 'noopener'; document.body.append(l); l.click(); l.remove(); }
function proximoNumero(tipo) { return D.documentos.filter((d) => d.tipo === tipo).reduce((m, d) => Math.max(m, Number(d.numero) || 0), 0) + 1; }
function formDoc(d, cliId) {
  d = Object.assign({ tipo: 'orcamento', clienteId: cliId || '', data: hojeISO(), evento: '', itens: [{ nome: '', qtd: 1, preco: '' }], desconto: 0, sinal: 0, status: 'rascunho', obs: '' }, d || {});
  const itens = (d.itens || []).map((i) => Object.assign({}, i));
  const servs = servOrd().map((s) => s.nome);
  function linhas() { return `<div class="lin"><span>Serviço</span><span>Qtd</span><span>Valor un.</span><span></span></div>` + itens.map((i, k) => `<div class="lin"><input list="lst-serv" data-it="${k}" data-c="nome" value="${esc(i.nome)}" aria-label="Serviço"><input type="number" min="1" data-it="${k}" data-c="qtd" value="${esc(i.qtd)}" aria-label="Quantidade"><input type="number" step="0.01" data-it="${k}" data-c="preco" value="${esc(i.preco)}" aria-label="Valor unitário"><button class="btn btn-leve btn-sm" data-rm="${k}" aria-label="Remover"><svg class="ic"><use href="#i-x"/></svg></button></div>`).join(''); }
  function totaisHTML() { const t = totalDoc({ itens, desconto: v('f-desc') || d.desconto, sinal: v('f-sinal') || d.sinal }); return `<span>Subtotal ${brl(t.sub)}</span><span>Total <b>${brl(t.tot)}</b></span><span>Restante após o sinal ${brl(t.rest)}</span>`; }
  abrir((d.id ? 'Editar ' : 'Novo ') + TIPOS[d.tipo].toLowerCase(), `<datalist id="lst-serv">${servs.map((s) => `<option value="${esc(s)}">`).join('')}</datalist><div class="form">${sel('f-tipo', 'Tipo', d.tipo, Object.entries(TIPOS))}${sel('f-cli', 'Cliente', d.clienteId, opcoesClientes(), '')}${campo('f-data', 'Data do documento', d.data, 'date')}${campo('f-ev', 'Data do evento', d.evento, 'date')}<div class="itens" id="itens">${linhas()}</div><div class="inteiro"><button class="btn btn-leve btn-sm" id="add-it"><svg class="ic"><use href="#i-mais"/></svg>Adicionar serviço</button></div>${campo('f-desc', 'Desconto (R$)', d.desconto || '', 'number')}${campo('f-sinal', 'Sinal (R$)', d.sinal || '', 'number')}${sel('f-st', 'Situação', d.status, Object.keys(STATUS_DOC).map((k) => [k, k]))}${sel('f-pag', 'Forma de pagamento', d.pagamento || 'Pix', PAGAMENTOS.map((x) => [x, x]))}${area('f-obs', 'Observações', d.obs)}<div class="totais" id="totais">${totaisHTML()}</div></div>`,
    `${d.id ? '<button class="btn btn-perigo" id="del">Apagar</button>' : ''}<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok"><svg class="ic"><use href="#i-check"/></svg>Salvar e ver</button>`);
  const box = document.getElementById('itens');
  box.addEventListener('input', (e) => { const el = e.target; if (!el.dataset.it) return; const k = +el.dataset.it; itens[k][el.dataset.c] = el.value; if (el.dataset.c === 'nome') { const s = D.servicos.find((x) => x.nome === el.value); if (s && s.preco && !itens[k].preco) { itens[k].preco = s.preco; box.querySelector(`[data-it="${k}"][data-c="preco"]`).value = s.preco; } } document.getElementById('totais').innerHTML = totaisHTML(); });
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (!b) return; itens.splice(+b.dataset.rm, 1); if (!itens.length) itens.push({ nome: '', qtd: 1, preco: '' }); box.innerHTML = linhas(); document.getElementById('totais').innerHTML = totaisHTML(); });
  document.getElementById('add-it').onclick = () => { itens.push({ nome: '', qtd: 1, preco: '' }); box.innerHTML = linhas(); };
  ['f-desc', 'f-sinal'].forEach((id) => document.getElementById(id).addEventListener('input', () => { document.getElementById('totais').innerHTML = totaisHTML(); }));
  document.getElementById('ok').onclick = async () => {
    if (!v('f-cli')) { toast('Escolha a cliente'); return; }
    const lim = itens.filter((i) => String(i.nome || '').trim()).map((i) => ({ nome: String(i.nome).trim(), qtd: Number(i.qtd) || 1, preco: Number(i.preco) || 0 }));
    if (!lim.length) { toast('Adicione um serviço'); return; }
    const tipo = v('f-tipo');
    const reg = { id: d.id, tipo, numero: d.id && d.tipo === tipo ? d.numero : proximoNumero(tipo), clienteId: v('f-cli'), data: v('f-data') || hojeISO(), evento: v('f-ev'), itens: lim, desconto: Number(v('f-desc')) || 0, sinal: Number(v('f-sinal')) || 0, status: v('f-st'), pagamento: v('f-pag'), obs: v('f-obs') };
    const id = await salvar('documentos', reg); fechar(); toast('Documento salvo'); verDoc(D.documentos.find((x) => x.id === id) || Object.assign({}, reg, { id }));
  };
  const del = document.getElementById('del'); if (del) del.onclick = () => confirmar('Apagar este documento?', () => apagar('documentos', d.id));
}
function papelHTML(d) {
  const c = cliente(d.clienteId), t = totalDoc(d), cfg = D.config, k = contato();
  const titulo = (TIPOS[d.tipo] || 'Documento') + ' nº ' + String(d.numero || '').padStart(4, '0');
  const texto = d.tipo === 'comprovante' ? `<div class="bl"><p>Recebi de <b>${esc(c.nome)}</b> o valor de <b>${brl(d.status === 'pago' ? t.tot : (d.sinal || 0))}</b> referente aos serviços abaixo${d.evento ? ', para o dia ' + esc(dataBR(d.evento)) : ''}, pago via ${esc(d.pagamento || 'Pix')}.</p></div>` : '';
  return `<div class="papel"><div class="cab"><img src="img/logo_mark_bege.svg" alt=""><div><b>Estúdio Thalita Gabriela Make Up</b><small>${esc(k.end)} · WhatsApp ${esc(k.fone)} · @${esc(k.ig)}</small></div></div>
  <div class="tt"><h4>${titulo}</h4><span>${esc(dataBR(d.data))}</span></div>
  <div class="bl"><b>Cliente:</b> ${esc(c.nome)}${c.telefone ? ' · ' + esc(c.telefone) : ''}${d.evento ? `<br><b>Data do evento:</b> ${esc(dataBR(d.evento))}` : ''}</div>${texto}
  <div class="bl"><table><thead><tr><th>Serviço</th><th class="num">Qtd</th><th class="num">Valor</th><th class="num">Total</th></tr></thead><tbody>${(d.itens || []).map((i) => `<tr><td>${esc(i.nome)}</td><td class="num">${esc(i.qtd)}</td><td class="num">${brl(i.preco)}</td><td class="num">${brl(i.qtd * i.preco)}</td></tr>`).join('')}</tbody></table></div>
  <div class="tot">${d.desconto ? `<span>Subtotal ${brl(t.sub)} · desconto ${brl(d.desconto)}</span>` : ''}<b>Total ${brl(t.tot)}</b>${d.sinal ? `<span>Sinal ${brl(d.sinal)} · restante ${brl(t.rest)}</span>` : ''}</div>
  <div class="rod">${d.tipo === 'orcamento' ? `Orçamento válido por ${esc(cfg.validade || 7)} dias. ` : ''}${esc(cfg.condicoes || '')}${cfg.pix ? ' Pix: ' + esc(cfg.pix) + '.' : ''}${d.obs ? '<br>' + esc(d.obs) : ''}</div></div>`;
}
function resumoTexto(d) { const c = cliente(d.clienteId), t = totalDoc(d); return `Oi, ${(c.nome || '').split(' ')[0]}! Segue o seu ${(TIPOS[d.tipo] || 'documento').toLowerCase()} do Estúdio Thalita Gabriela:\n` + (d.itens || []).map((i) => `• ${i.nome}${i.qtd > 1 ? ' x' + i.qtd : ''}: ${brl(i.qtd * i.preco)}`).join('\n') + `\nTotal: ${brl(t.tot)}` + (d.sinal ? `\nSinal para reservar: ${brl(d.sinal)}` : '') + (d.evento ? `\nData: ${dataBR(d.evento)}` : '') + (D.config.pix ? `\nPix: ${D.config.pix}` : '') + `\nO PDF vai em anexo.`; }
function verDoc(d) {
  const c = cliente(d.clienteId);
  abrir((TIPOS[d.tipo] || 'Documento') + ' nº ' + String(d.numero || '').padStart(4, '0'), papelHTML(d), `<button class="btn btn-linha" id="ed"><svg class="ic"><use href="#i-editar"/></svg>Editar</button><a class="btn btn-leve" href="${esc(zap(c.telefone, resumoTexto(d)))}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-whats"/></svg>Mandar resumo</a><button class="btn btn-ouro" id="pdf"><svg class="ic"><use href="#i-pdf"/></svg>Baixar PDF</button>`);
  document.getElementById('ed').onclick = () => { fechar(); formDoc(d); };
  document.getElementById('pdf').onclick = () => pdfDoc(d);
}
function formConfig() {
  const c = D.config;
  abrir('Pix e condições dos documentos', `<div class="form">${campo('f-pix', 'Chave Pix', c.pix || '', 'text', 'inteiro')}${campo('f-val', 'Validade do orçamento (dias)', c.validade || 7, 'number')}${area('f-cond', 'Condições (aparece no rodapé)', c.condicoes)}</div>`, `<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok">Salvar</button>`);
  document.getElementById('ok').onclick = async () => { await salvarConfig('atelie', Object.assign({}, D.config, { pix: v('f-pix'), validade: Number(v('f-val')) || 7, condicoes: v('f-cond') })); fechar(); toast('Dados salvos'); };
}

/* ---------- conta, backup e planilhas ---------- */
function telaConta() {
  abrir('Conta e backup', `<div class="grade">
    <div class="cartao"><h2>Conta</h2><p style="font-size:14px;color:var(--taupe)">${demo ? 'Modo demonstração' : 'Entrou como <b>' + esc(usuario && usuario.email) + '</b>'}</p>${demo ? '' : `<div class="acoes" style="margin-top:12px"><button class="btn btn-leve btn-sm" id="c-senha">Trocar senha</button><button class="btn btn-linha btn-sm" id="c-sair"><svg class="ic"><use href="#i-sair"/></svg>Sair</button></div>`}</div>
    <div class="cartao"><h2>Planilhas <small>abrem no Excel e no Google Planilhas</small></h2><div class="acoes"><button class="btn btn-leve btn-sm" data-csv="clientes">Clientes</button><button class="btn btn-leve btn-sm" data-csv="agenda">Atendimentos</button><button class="btn btn-leve btn-sm" data-csv="documentos">Documentos</button><button class="btn btn-leve btn-sm" data-csv="financeiro">Financeiro</button></div></div>
    <div class="cartao"><h2>Agenda no iPhone e no Google</h2><p class="dica-txt">Os atendimentos aparecem sozinhos no Calendário do celular.</p><div class="acoes" style="margin-top:10px"><button class="btn btn-leve btn-sm" data-equipe><svg class="ic"><use href="#i-clientes"/></svg>Equipe</button><button class="btn btn-ouro btn-sm" data-sinc-cal><svg class="ic"><use href="#i-sinc"/></svg>Configurar</button></div></div>
    <div class="cartao"><h2>Espaço usado <small>plano grátis do Supabase</small></h2><div id="uso"><p class="dica-txt">Medindo…</p></div></div>
    <div class="cartao"><h2>Cópia de segurança</h2><p class="dica-txt">Baixe uma cópia completa de tudo (clientes, agenda, documentos, financeiro, serviços, fotos e textos do site). Guarde no Google Drive uma vez por mês.</p><div class="acoes"><button class="btn btn-ouro btn-sm" id="c-backup"><svg class="ic"><use href="#i-baixar"/></svg>Baixar cópia completa</button><label class="btn btn-linha btn-sm enviar-ft">Restaurar uma cópia<input type="file" accept="application/json,.json" id="c-restaura"></label></div></div>
  </div>`);
  const s = document.getElementById('c-sair'); if (s) s.onclick = async () => { fechar(); await sb.auth.signOut(); };
  const ts = document.getElementById('c-senha'); if (ts) ts.onclick = () => { fechar(); telaNovaSenha(); };
  document.getElementById('c-backup').onclick = baixarBackup; mostraUso(document.getElementById('uso'));
  document.getElementById('c-restaura').onchange = (e) => { const f = e.target.files[0]; if (f) restaurar(f); };
}
async function baixarBackup() {
  const pacote = { app: 'atelie-thalita', versao: 1, exportado_em: new Date().toISOString(), tabelas: {}, config: [{ chave: 'site', valor: D.site }, { chave: 'atelie', valor: D.config }] };
  TABELAS.forEach((t) => { pacote.tabelas[t] = D[t].map((x) => paraDB(x, true)); });
  await baixar('Backup Estúdio Thalita ' + hojeISO() + '.json', new Blob([JSON.stringify(pacote, null, 1)], { type: 'application/json' }));
}
async function restaurar(file) {
  let p; try { p = JSON.parse(await file.text()); } catch (e) { toast('Arquivo inválido'); return; }
  if (!p || p.app !== 'atelie-thalita' || !p.tabelas) { toast('Este arquivo não é um backup do estúdio'); return; }
  abrir('Restaurar cópia', `<p>Restaurar a cópia de <b>${esc(dataBR((p.exportado_em || '').slice(0, 10)))}</b>? Os registros da cópia voltam para o app. O que foi criado depois continua.</p>`, `<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="sim">Restaurar</button>`);
  document.getElementById('sim').onclick = async () => {
    toast('Restaurando…');
    if (demo) { TABELAS.forEach((t) => { D[t] = (p.tabelas[t] || []).map(doDB); }); fechar(); render(); return; }
    for (const t of ['clientes', 'servicos', 'fotos', 'agenda', 'documentos', 'lancamentos']) {
      const linhas = p.tabelas[t] || [];
      for (let i = 0; i < linhas.length; i += 500) { const { error } = await sb.from(t).upsert(linhas.slice(i, i + 500), { onConflict: 'id' }); if (error) { toast('Erro ao restaurar ' + t + ': ' + error.message); return; } }
    }
    for (const c of p.config || []) await sb.from('config').upsert(c, { onConflict: 'chave' });
    fechar(); toast('Cópia restaurada'); carregarTudo();
  };
}
function csv(linhas, cols) {
  const c = (x) => { const s = x == null ? '' : typeof x === 'number' ? String(x).replace('.', ',') : String(x); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return '﻿' + [cols.map((k) => c(k[0])).join(';'), ...linhas.map((l) => cols.map((k) => c(k[1](l))).join(';'))].join('\r\n');
}
async function baixarCsv(qual) {
  let txt, nome;
  if (qual === 'clientes') { nome = 'Clientes'; txt = csv(D.clientes, [['Nome', (c) => c.nome], ['WhatsApp', (c) => c.telefone], ['Instagram', (c) => c.instagram], ['Origem', (c) => c.origem], ['Aniversário', (c) => (c.aniversario || '').split('-').reverse().join('/')], ['Atendimentos', (c) => ats().filter((a) => a.clienteId === c.id).length], ['Total gasto', (c) => ats().filter((a) => a.clienteId === c.id && a.status === 'realizado').reduce((s, a) => s + (Number(a.valor) || 0), 0)], ['Observações', (c) => c.obs]]); }
  else if (qual === 'agenda') { nome = 'Atendimentos'; txt = csv(ats().sort((a, b) => (a.data || '').localeCompare(b.data || '')), [['Data', (a) => dataBR(a.data)], ['Hora', (a) => a.hora], ['Fim', (a) => a.horaFim || ''], ['Cliente', (a) => cliente(a.clienteId).nome], ['Serviço', (a) => a.servico], ['Valor', (a) => Number(a.valor) || 0], ['Sinal', (a) => Number(a.sinal) || 0], ['Pago', (a) => pagoDe(a)], ['Falta', (a) => restante(a)], ['Pagamento', (a) => a.pagamento], ['Local', (a) => a.local], ['Situação', (a) => a.status]]); }
  else if (qual === 'documentos') { nome = 'Documentos'; txt = csv(D.documentos.slice().sort((a, b) => (a.data || '').localeCompare(b.data || '')), [['Tipo', (d) => TIPOS[d.tipo]], ['Número', (d) => d.numero], ['Data', (d) => dataBR(d.data)], ['Cliente', (d) => cliente(d.clienteId).nome], ['Evento', (d) => dataBR(d.evento)], ['Serviços', (d) => (d.itens || []).map((i) => i.qtd + 'x ' + i.nome).join(', ')], ['Desconto', (d) => Number(d.desconto) || 0], ['Sinal', (d) => Number(d.sinal) || 0], ['Total', (d) => totalDoc(d).tot], ['Situação', (d) => d.status], ['Pagamento', (d) => d.pagamento]]); }
  else { const p = periodo(), n = numeros(p); nome = 'Financeiro ' + p.nome; const movs = [...n.real.map((a) => ({ data: a.data, tipo: 'Entrada', cat: 'Atendimento', desc: (a.servico || '') + ' - ' + cliente(a.clienteId).nome, forma: a.pagamento, valor: Number(a.valor) || 0 })), ...n.ent.map((l) => ({ data: l.data, tipo: 'Entrada', cat: l.categoria, desc: l.descricao, forma: l.forma, valor: Number(l.valor) || 0 })), ...n.sai.map((l) => ({ data: l.data, tipo: 'Saída', cat: l.categoria, desc: l.descricao, forma: l.forma, valor: -(Number(l.valor) || 0) }))].sort((a, b) => (a.data || '').localeCompare(b.data || '')); txt = csv(movs, [['Data', (m) => dataBR(m.data)], ['Tipo', (m) => m.tipo], ['Categoria', (m) => m.cat], ['Descrição', (m) => m.desc], ['Forma', (m) => m.forma], ['Valor', (m) => m.valor]]); }
  await baixar(nome + ' - Estúdio Thalita.csv', new Blob([txt], { type: 'text/csv;charset=utf-8' }));
}

/* ---------- PDF ---------- */
const cacheImg = {};
async function imagem(src) { if (cacheImg[src]) return cacheImg[src]; const r = await fetch(src, { mode: 'cors' }); if (!r.ok) throw new Error('img'); const b = await r.blob(); const u = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); }); cacheImg[src] = u; return u; }
async function baixar(nome, blob) {
  try { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000); toast('Arquivo pronto'); } catch (e) { toast('Não foi possível baixar aqui'); }
}
const F = { d: 'times', s: 'helvetica' };
function novoPdf() {
  if (!window.jspdf) { toast('Carregando o gerador de PDF, tente de novo'); return null; }
  const p = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  if (window.FONTES_PDF) {
    try { [['Bodoni', 'normal', 'Bodoni'], ['BodoniI', 'italic', 'Bodoni'], ['Mont', 'normal', 'Mont'], ['MontB', 'bold', 'Mont']].forEach(([k, st, fam]) => { p.addFileToVFS(k + '.ttf', window.FONTES_PDF[k]); p.addFont(k + '.ttf', fam, st); }); F.d = 'Bodoni'; F.s = 'Mont'; } catch (e) { F.d = 'times'; F.s = 'helvetica'; }
  }
  return p;
}
const CAFE = [43, 33, 27], OURO = [176, 141, 87], OURO_T = [122, 90, 43], TAUPE = [90, 80, 72], BEGE = [241, 231, 217], MARFIM = [251, 248, 243], OURO_C = [217, 191, 140];
async function cabecalho(p, titulo, sub) {
  const k = contato();
  p.setFillColor(...CAFE); p.rect(0, 0, 210, 38, 'F');
  try { p.addImage(await imagem('img/logo_pdf.png'), 'PNG', 14, 6, 26, 26); } catch (e) { }
  p.setTextColor(251, 248, 243); p.setFont(F.d, 'normal'); p.setFontSize(19); p.text('Estúdio Thalita Gabriela Make Up', 46, 17);
  p.setFont(F.s, 'normal'); p.setFontSize(8.5); p.setTextColor(217, 191, 140);
  p.text(`${k.end}  ·  WhatsApp ${k.fone}  ·  @${k.ig}`, 46, 24);
  p.setTextColor(...CAFE); p.setFont(F.d, 'normal'); p.setFontSize(22); p.text(titulo, 14, 54);
  if (sub) { p.setFont(F.s, 'normal'); p.setFontSize(10); p.setTextColor(...TAUPE); p.text(sub, 196, 54, { align: 'right' }); }
  p.setDrawColor(...OURO); p.setLineWidth(0.6); p.line(14, 58, 196, 58);
}
function rodapePdf(p) { const h = 297, k = contato(); p.setFillColor(...BEGE); p.rect(0, h - 16, 210, 16, 'F'); p.setFont(F.s, 'normal'); p.setFontSize(8); p.setTextColor(...TAUPE); p.text('Estúdio Thalita Gabriela Make Up · Maquiagem e penteado em Sarzedo, MG' + (k.url ? ' · ' + k.url.replace(/^https?:\/\//, '') : ''), 105, h - 7, { align: 'center' }); }
async function pdfDoc(d) {
  const p = novoPdf(); if (!p) return;
  const c = cliente(d.clienteId), t = totalDoc(d), cfg = D.config;
  const num = String(d.numero || '').padStart(4, '0');
  await cabecalho(p, (TIPOS[d.tipo] || 'Documento') + ' nº ' + num, 'Emitido em ' + dataBR(d.data));
  let y = 68; p.setFont(F.s, 'bold'); p.setFontSize(10); p.setTextColor(...CAFE); p.text('Cliente', 14, y);
  p.setFont(F.s, 'normal'); p.text((c.nome || '') + (c.telefone ? '  ·  ' + c.telefone : ''), 34, y);
  if (d.evento) { y += 6; p.setFont(F.s, 'bold'); p.text('Evento', 14, y); p.setFont(F.s, 'normal'); p.text(dataBR(d.evento), 34, y); }
  if (d.tipo === 'comprovante') { y += 10; const vl = d.status === 'pago' ? t.tot : (d.sinal || 0); const linhas = p.splitTextToSize(`Recebi de ${c.nome} o valor de ${brl(vl)} referente aos serviços abaixo${d.evento ? ', para o dia ' + dataBR(d.evento) : ''}, pago via ${d.pagamento || 'Pix'}.`, 182); p.text(linhas, 14, y); y += linhas.length * 5; }
  y += 10; p.setFillColor(...BEGE); p.rect(14, y - 5, 182, 8, 'F'); p.setFont(F.s, 'bold'); p.setFontSize(9); p.setTextColor(...TAUPE);
  p.text('SERVIÇO', 17, y); p.text('QTD', 130, y, { align: 'right' }); p.text('VALOR', 160, y, { align: 'right' }); p.text('TOTAL', 193, y, { align: 'right' });
  p.setFont(F.s, 'normal'); p.setFontSize(10); p.setTextColor(...CAFE);
  (d.itens || []).forEach((i) => { y += 9; const nm = p.splitTextToSize(String(i.nome), 100); p.text(nm, 17, y); p.text(String(i.qtd), 130, y, { align: 'right' }); p.text(brl(i.preco), 160, y, { align: 'right' }); p.text(brl(i.qtd * i.preco), 193, y, { align: 'right' }); y += (nm.length - 1) * 5; p.setDrawColor(230, 220, 205); p.setLineWidth(0.2); p.line(14, y + 3, 196, y + 3); });
  y += 12; p.setFontSize(10); p.setTextColor(...TAUPE);
  if (d.desconto) { p.text('Subtotal ' + brl(t.sub) + '   ·   Desconto ' + brl(d.desconto), 193, y, { align: 'right' }); y += 7; }
  p.setFont(F.d, 'normal'); p.setFontSize(16); p.setTextColor(...CAFE); p.text('Total ' + brl(t.tot), 193, y, { align: 'right' });
  if (d.sinal) { y += 7; p.setFont(F.s, 'normal'); p.setFontSize(10); p.setTextColor(...TAUPE); p.text('Sinal ' + brl(d.sinal) + '   ·   Restante ' + brl(t.rest), 193, y, { align: 'right' }); }
  y += 14; p.setDrawColor(...OURO); p.setLineWidth(0.3); p.line(14, y, 196, y); y += 7;
  p.setFont(F.s, 'normal'); p.setFontSize(9); p.setTextColor(...TAUPE);
  const cond = (d.tipo === 'orcamento' ? `Orçamento válido por ${cfg.validade || 7} dias. ` : '') + (cfg.condicoes || '') + (cfg.pix ? ` Pix: ${cfg.pix}.` : '') + (d.pagamento && d.tipo !== 'orcamento' ? ` Pagamento: ${d.pagamento}.` : '');
  const lc = p.splitTextToSize(cond, 182); p.text(lc, 14, y); y += lc.length * 4.5;
  if (d.obs) { y += 3; const lo = p.splitTextToSize('Observações: ' + d.obs, 182); p.text(lo, 14, y); y += lo.length * 4.5; }
  if (d.tipo !== 'orcamento') { y = Math.max(y + 24, 240); p.setDrawColor(...CAFE); p.line(60, y, 150, y); p.setFontSize(9); p.text('Thalita Gabriela', 105, y + 5, { align: 'center' }); }
  rodapePdf(p);
  await baixar(`${TIPOS[d.tipo] || 'Documento'} ${num} - ${(c.nome || 'cliente').split(' ')[0]}.pdf`, p.output('blob'));
}
/* tabela paginada para relatórios */
async function tabelaPdf(p, y, cols, linhas, titulo) {
  const cab = () => { p.setFillColor(...BEGE); p.rect(14, y - 5, 182, 8, 'F'); p.setFont(F.s, 'bold'); p.setFontSize(8.5); p.setTextColor(...TAUPE); cols.forEach((c) => p.text(c.t.toUpperCase(), c.x, y, { align: c.a || 'left' })); p.setFont(F.s, 'normal'); p.setFontSize(9.5); p.setTextColor(...CAFE); };
  cab();
  for (const l of linhas) {
    y += 7.5;
    if (y > 270) { rodapePdf(p); p.addPage(); await cabecalho(p, titulo + ' (continuação)', ''); y = 70; cab(); y += 7.5; }
    cols.forEach((c, i) => { let s = String(l[i] ?? ''); if (c.w) s = p.splitTextToSize(s, c.w)[0]; p.text(s, c.x, y, { align: c.a || 'left' }); });
    p.setDrawColor(230, 220, 205); p.setLineWidth(0.15); p.line(14, y + 2.6, 196, y + 2.6);
  }
  return y + 10;
}
function caixasKpi(p, y, itens) {
  const w = 182 / itens.length;
  itens.forEach(([rot, val], i) => { const x = 14 + i * w; p.setFillColor(...(i === 0 ? CAFE : MARFIM)); p.setDrawColor(...OURO); p.setLineWidth(0.3); p.roundedRect(x + 1, y, w - 2, 22, 3, 3, 'FD'); p.setFont(F.s, 'normal'); p.setFontSize(8); p.setTextColor(...(i === 0 ? OURO_C : TAUPE)); p.text(rot.toUpperCase(), x + 5, y + 7); p.setFont(F.d, 'normal'); p.setFontSize(14); p.setTextColor(...(i === 0 ? MARFIM : CAFE)); p.text(val, x + 5, y + 16.5); });
  return y + 32;
}
async function relatorioFinanceiro() {
  const p = novoPdf(); if (!p) return; toast('Montando o relatório…');
  const per = periodo(), n = numeros(per);
  await cabecalho(p, 'Relatório financeiro', per.nome);
  let y = caixasKpi(p, 66, [['Receita', brl(n.rec)], ['Despesas', brl(n.desp)], ['Lucro', brl(n.lucro)], ['Ticket médio', brl(n.ticket)]]);
  const sec = (t) => { if (y > 255) { rodapePdf(p); p.addPage(); y = 20; } p.setFont(F.d, 'normal'); p.setFontSize(15); p.setTextColor(...CAFE); p.text(t, 14, y); y += 9; };
  if (fin.modo === 'ano') { sec('Mês a mês'); y = await tabelaPdf(p, y, [{ t: 'Mês', x: 17 }, { t: 'Receita', x: 110, a: 'right' }, { t: 'Despesas', x: 152, a: 'right' }, { t: 'Lucro', x: 193, a: 'right' }], seriesMeses(fin.ano + '-12', 12).map((s) => [s.nome, brl(s.rec), brl(s.desp), brl(s.rec - s.desp)]), 'Relatório financeiro'); }
  const porServ = agrupa(n.real, (a) => a.servico, (a) => a.valor);
  if (porServ.length) { sec('Receita por serviço'); y = await tabelaPdf(p, y, [{ t: 'Serviço', x: 17, w: 120 }, { t: 'Atendimentos', x: 160, a: 'right' }, { t: 'Receita', x: 193, a: 'right' }], porServ.map(([s, val]) => [s, n.real.filter((a) => (a.servico || 'Não informado') === s).length, brl(val)]), 'Relatório financeiro'); }
  const porCat = agrupa(n.sai, (l) => l.categoria, (l) => l.valor);
  if (porCat.length) { sec('Despesas por categoria'); y = await tabelaPdf(p, y, [{ t: 'Categoria', x: 17 }, { t: 'Valor', x: 193, a: 'right' }], porCat.map(([c, val]) => [c, brl(val)]), 'Relatório financeiro'); }
  const movs = [...n.real.map((a) => [a.data, 'Entrada', (a.servico || '') + ' · ' + cliente(a.clienteId).nome, a.pagamento || '', brl(a.valor)]), ...n.ent.map((l) => [l.data, 'Entrada', l.descricao || l.categoria || '', l.forma || '', brl(l.valor)]), ...n.sai.map((l) => [l.data, 'Saída', l.descricao || l.categoria || '', l.forma || '', '− ' + brl(l.valor)])].sort((a, b) => (a[0] || '').localeCompare(b[0] || '')).map((m) => [dataBR(m[0]), ...m.slice(1)]);
  if (movs.length) { sec('Movimentações'); y = await tabelaPdf(p, y, [{ t: 'Data', x: 17 }, { t: 'Tipo', x: 40 }, { t: 'Descrição', x: 62, w: 80 }, { t: 'Forma', x: 146, w: 24 }, { t: 'Valor', x: 193, a: 'right' }], movs, 'Relatório financeiro'); }
  rodapePdf(p);
  await baixar('Relatório financeiro - ' + per.nome + '.pdf', p.output('blob'));
}
function formRelDocs() {
  const h = hojeISO();
  abrir('Relatório de documentos', `<div class="form">${sel('r-tipo', 'Tipo', 'todos', [['todos', 'Todos'], ...Object.entries(TIPOS)])}${sel('r-st', 'Situação', 'todas', [['todas', 'Todas'], ...Object.keys(STATUS_DOC).map((k) => [k, k])])}${campo('r-de', 'De', h.slice(0, 7) + '-01', 'date')}${campo('r-ate', 'Até', h, 'date')}</div>`, `<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok"><svg class="ic"><use href="#i-pdf"/></svg>Gerar PDF</button>`);
  document.getElementById('ok').onclick = () => { relatorioDocs(v('r-tipo'), v('r-st'), v('r-de'), v('r-ate')); fechar(); };
}
async function relatorioDocs(tipo, st, de, ate) {
  const p = novoPdf(); if (!p) return; toast('Montando o relatório…');
  const lst = D.documentos.filter((d) => (tipo === 'todos' || d.tipo === tipo) && (st === 'todas' || d.status === st) && (!de || d.data >= de) && (!ate || d.data <= ate)).sort((a, b) => (a.data || '').localeCompare(b.data || '') || a.numero - b.numero);
  const titulo = tipo === 'todos' ? 'Relatório de documentos' : 'Relatório de ' + TIPOS[tipo].toLowerCase() + 's';
  await cabecalho(p, titulo, dataBR(de) + ' a ' + dataBR(ate));
  const soma = (f) => lst.filter(f).reduce((s, d) => s + totalDoc(d).tot, 0);
  let y = caixasKpi(p, 66, [['Documentos', String(lst.length)], ['Valor total', brl(soma(() => true))], ['Aprovados e pagos', brl(soma((d) => d.status === 'aprovado' || d.status === 'pago'))], ['Em aberto', brl(soma((d) => d.status === 'enviado' || d.status === 'rascunho'))]]);
  y = await tabelaPdf(p, y, [{ t: 'Nº', x: 17 }, { t: 'Tipo', x: 32 }, { t: 'Data', x: 60 }, { t: 'Cliente', x: 84, w: 60 }, { t: 'Situação', x: 148 }, { t: 'Total', x: 193, a: 'right' }], lst.map((d) => [String(d.numero).padStart(4, '0'), TIPOS[d.tipo], dataBR(d.data), cliente(d.clienteId).nome, d.status, brl(totalDoc(d).tot)]), titulo);
  rodapePdf(p);
  await baixar(titulo + ' ' + de + ' a ' + ate + '.pdf', p.output('blob'));
}
function losango(p, cx, cy, r, cor, larg) { p.setDrawColor(...cor); p.setLineWidth(larg || 0.3); p.lines([[r, r], [-r, r], [-r, -r], [r, -r]], cx, cy - r, [1, 1], 'S', true); }
function qr(p, texto, x, y, tam, cor) {
  if (!window.qrcode) return false;
  const q = window.qrcode(0, 'M'); q.addData(texto); q.make();
  const n = q.getModuleCount(), c = tam / n;
  p.setFillColor(255, 255, 255); p.roundedRect(x - 3, y - 3, tam + 6, tam + 6, 2, 2, 'F');
  p.setFillColor(...cor);
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) p.rect(x + k * c, y + r * c, c + 0.02, c + 0.02, 'F');
  return true;
}
async function foto(p, src, x, y, w, h) {
  try {
    const url = await imagem(src);
    const im = await new Promise((ok, er) => { const i = new Image(); i.onload = () => ok(i); i.onerror = er; i.src = url; });
    const alvo = w / h, prop = im.width / im.height;
    let sw = im.width, sh = im.height, sx = 0, sy = 0;
    if (prop > alvo) { sw = im.height * alvo; sx = (im.width - sw) / 2; } else { sh = im.width / alvo; sy = (im.height - sh) * 0.25; }
    const cv = document.createElement('canvas'); cv.width = Math.round(w * 12); cv.height = Math.round(h * 12);
    cv.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
    p.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', x, y, w, h);
  } catch (e) { p.setFillColor(...BEGE); p.rect(x, y, w, h, 'F'); }
}
function faixaTopo(p, titulo, pag) {
  const k = contato();
  p.setFillColor(...MARFIM); p.rect(0, 0, 210, 297, 'F');
  p.setFillColor(...CAFE); p.rect(0, 0, 210, 22, 'F');
  p.setFont(F.d, 'normal'); p.setFontSize(13); p.setTextColor(...MARFIM); p.text('Estúdio Thalita Gabriela', 14, 13.5);
  p.setFont(F.s, 'normal'); p.setFontSize(8); p.setTextColor(...OURO_C); p.text(titulo, 196, 13.5, { align: 'right' });
  p.setDrawColor(...OURO); p.setLineWidth(0.5); p.line(0, 22, 210, 22);
  p.setFont(F.s, 'normal'); p.setFontSize(7.5); p.setTextColor(...TAUPE); p.text(`@${k.ig}  ·  WhatsApp ${k.fone}  ·  Sarzedo, MG`, 14, 289); p.text(String(pag), 196, 289, { align: 'right' });
  losango(p, 105, 287.5, 1.8, OURO, 0.3);
}
async function pdfCatalogo() {
  const p = novoPdf(); if (!p) return;
  const lst = servOrd().filter((s) => selCatalogo && selCatalogo.has(s.id));
  if (!lst.length) { toast('Escolha pelo menos um serviço'); return; }
  toast('Montando o catálogo…');
  const s = D.site, k = contato(); const nota = s.nota || '5,0';
  /* capa */
  p.setFillColor(...CAFE); p.rect(0, 0, 210, 297, 'F');
  await foto(p, srcFoto(s.foto_capa_catalogo || s.foto_hero), 96, 0, 114, 297);
  p.setFillColor(...CAFE); p.setGState && p.setGState(new p.GState({ opacity: 0.25 })); p.rect(96, 0, 114, 297, 'F'); p.setGState && p.setGState(new p.GState({ opacity: 1 }));
  p.setDrawColor(...OURO_C); p.setLineWidth(0.5); p.rect(104, 10, 98, 277);
  losango(p, 48, 238, 34, [90, 70, 52], 0.3); losango(p, 48, 238, 24, [90, 70, 52], 0.3);
  try { p.addImage(await imagem('img/logo_pdf.png'), 'PNG', 16, 24, 58, 57); } catch (e) { }
  p.setFont(F.s, 'normal'); p.setFontSize(9); p.setTextColor(...OURO_C); p.text('MAQUIAGEM E PENTEADO · SARZEDO, MG', 16, 104, { charSpace: 0.6 });
  p.setFont(F.d, 'normal'); p.setFontSize(36); p.setTextColor(...MARFIM);
  const tit = p.splitTextToSize(s.cat_titulo || 'Catálogo de serviços', 78).slice(0, 3); tit.forEach((l, i) => p.text(l, 16, 124 + i * 15));
  let yc = 124 + tit.length * 15 + 2;
  p.setFont(F.d, 'italic'); p.setFontSize(16); p.setTextColor(...OURO_C); const fr = p.splitTextToSize(s.cat_frase || '', 76).slice(0, 3); fr.forEach((l, i) => p.text(l, 16, yc + i * 8)); yc += fr.length * 8 + 6;
  p.setDrawColor(...OURO); p.setLineWidth(0.6); p.line(16, yc, 46, yc);
  p.setFont(F.s, 'normal'); p.setFontSize(9.5); p.setTextColor(230, 218, 200);
  p.text('Nota ' + nota + ' no Google', 16, yc + 10); p.text(s.atendimento || 'Atendimento com hora marcada', 16, yc + 16); p.text('Centro de Sarzedo, MG', 16, yc + 22);
  p.setFontSize(9); p.setTextColor(...OURO_C); p.text('@' + k.ig, 16, 278); p.text('WhatsApp ' + k.fone, 16, 284);
  /* sobre */
  p.addPage(); faixaTopo(p, 'SOBRE O ESTÚDIO', 2);
  p.setDrawColor(...OURO); p.setLineWidth(0.4); p.rect(20, 40, 78, 104); await foto(p, srcFoto(s.foto_sobre), 14, 34, 78, 104);
  p.setFont(F.s, 'normal'); p.setFontSize(9); p.setTextColor(...OURO_T); p.text('SOBRE', 108, 44, { charSpace: 0.6 });
  p.setFont(F.d, 'normal'); p.setFontSize(26); p.setTextColor(...CAFE); p.text('Prazer,', 108, 58);
  p.setFont(F.d, 'italic'); p.setTextColor(...OURO_T); p.text('Thalita Gabriela', 108, 70);
  p.setFont(F.s, 'normal'); p.setFontSize(10); p.setTextColor(...TAUPE);
  const sobre = p.splitTextToSize(s.cat_sobre || '', 88).slice(0, 14);
  p.text(sobre, 108, 82, { lineHeightFactor: 1.55 });
  let y = 82 + sobre.length * 5.6 + 8;
  String(s.diferenciais || '').split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 4).forEach((t) => { if (y > 150) return; losango(p, 110, y - 1.2, 1.6, OURO, 0.35); p.setTextColor(...CAFE); p.text(t, 115, y); y += 7.5; });
  p.setFillColor(...CAFE); p.roundedRect(14, 160, 182, 50, 4, 4, 'F');
  p.setDrawColor(...OURO_C); p.setLineWidth(0.3); p.roundedRect(17, 163, 176, 44, 3, 3, 'S');
  p.setFont(F.d, 'normal'); p.setFontSize(42); p.setTextColor(...MARFIM); p.text(nota, 28, 192);
  p.setFillColor(...OURO_C); for (let e = 0; e < 5; e++) { const cx = 66 + e * 7, cy = 181; p.triangle(cx, cy - 2.6, cx - 2.5, cy + 1.8, cx + 2.5, cy + 1.8, 'F'); p.triangle(cx, cy + 3, cx - 2.5, cy - 1, cx + 2.5, cy - 1, 'F'); }
  p.setFont(F.s, 'normal'); p.setFontSize(10); p.setTextColor(230, 218, 200); p.text('Avaliação das clientes no Google', 64, 192);
  p.setFont(F.d, 'italic'); p.setFontSize(13); p.setTextColor(...OURO_C);
  p.text(p.splitTextToSize('“Ela foi muito atenciosa e me entregou um resultado excelente.”', 62), 130, 182);
  p.setFont(F.d, 'normal'); p.setFontSize(18); p.setTextColor(...CAFE); p.text('Para noivas, madrinhas, formaturas e festas', 14, 232);
  p.setFont(F.s, 'normal'); p.setFontSize(10); p.setTextColor(...TAUPE); p.text(p.splitTextToSize('Toda maquiagem inclui preparação de pele. Nas próximas páginas estão os serviços, o tempo de cada atendimento e os valores. Para reservar a sua data, é só chamar no WhatsApp.', 182), 14, 242, { lineHeightFactor: 1.55 });
  /* serviços: dois por página */
  let pag = 3;
  for (let i = 0; i < lst.length; i += 2) {
    p.addPage(); faixaTopo(p, 'SERVIÇOS', pag++);
    for (let m = 0; m < 2 && i + m < lst.length; m++) {
      const sv = lst[i + m], y0 = 34 + m * 126, num = String(i + m + 1).padStart(2, '0');
      p.setFillColor(255, 255, 255); p.setDrawColor(...OURO); p.setLineWidth(0.35); p.roundedRect(14, y0, 182, 116, 4, 4, 'FD');
      await foto(p, srcFoto(sv.foto), 20, y0 + 6, 72, 104);
      p.setDrawColor(...OURO_C); p.setLineWidth(0.3); p.rect(23, y0 + 9, 66, 98);
      p.setFont(F.d, 'italic'); p.setFontSize(20); p.setTextColor(...OURO); p.text(num, 186, y0 + 16, { align: 'right' });
      if (sv.destaque) { p.setFillColor(...OURO_C); p.roundedRect(102, y0 + 10, 30, 7, 3.5, 3.5, 'F'); p.setFont(F.s, 'bold'); p.setFontSize(7.5); p.setTextColor(...CAFE); p.text('MAIS PEDIDO', 117, y0 + 14.8, { align: 'center' }); }
      p.setFont(F.d, 'normal'); p.setFontSize(21); p.setTextColor(...CAFE); const nm = p.splitTextToSize(String(sv.nome), 84).slice(0, 2); p.text(nm, 102, y0 + 32);
      p.setFont(F.s, 'normal'); p.setFontSize(10); p.setTextColor(...TAUPE); const ld = p.splitTextToSize(String(sv.descricao || ''), 84).slice(0, 5); p.text(ld, 102, y0 + 40 + nm.length * 8, { lineHeightFactor: 1.55 });
      if (sv.duracao) { p.setFillColor(...BEGE); p.roundedRect(102, y0 + 78, 34, 8, 4, 4, 'F'); p.setFontSize(8.5); p.setTextColor(...CAFE); p.text('Duração ' + sv.duracao, 119, y0 + 83.3, { align: 'center' }); }
      p.setFillColor(...CAFE); p.roundedRect(102, y0 + 90, 88, 18, 4, 4, 'F');
      p.setFont(F.s, 'normal'); p.setFontSize(8); p.setTextColor(...OURO_C); p.text(sv.preco ? 'A PARTIR DE' : 'VALOR', 108, y0 + 97, { charSpace: 0.4 });
      p.setFont(F.d, 'normal'); p.setFontSize(sv.preco ? 17 : 14); p.setTextColor(...MARFIM); p.text(sv.preco ? brl(sv.preco) : 'Sob consulta no WhatsApp', 108, y0 + 104.5);
    }
  }
  /* trabalhos: até 18 fotos, 9 por página */
  const fc = fotosOrd().filter((x) => x.noCatalogo).slice(0, 18);
  for (let i = 0; i < fc.length; i += 9) {
    p.addPage(); faixaTopo(p, 'TRABALHOS', pag++);
    p.setFont(F.d, 'normal'); p.setFontSize(22); p.setTextColor(...CAFE); p.text('Alguns trabalhos', 14, 38); const wt = p.getTextWidth('Alguns trabalhos '); p.setFont(F.d, 'italic'); p.setTextColor(...OURO_T); p.text('da Thalita', 14 + wt, 38);
    const lote = fc.slice(i, i + 9);
    for (let j = 0; j < lote.length; j++) { const col = j % 3, lin = Math.floor(j / 3); const x = 14 + col * 61.5, yy = 46 + lin * 78; await foto(p, srcFoto(lote[j].url), x, yy, 59, 74); p.setDrawColor(...OURO_C); p.setLineWidth(0.3); p.rect(x + 2, yy + 2, 55, 70); }
    p.setFont(F.s, 'normal'); p.setFontSize(9); p.setTextColor(...TAUPE); p.text('Veja mais no Instagram @' + k.ig, 105, 282, { align: 'center' });
  }
  /* como agendar */
  p.addPage(); p.setFillColor(...CAFE); p.rect(0, 0, 210, 297, 'F');
  losango(p, 105, 70, 60, [74, 58, 46], 0.3); losango(p, 105, 70, 44, [74, 58, 46], 0.3);
  p.setFont(F.s, 'normal'); p.setFontSize(9); p.setTextColor(...OURO_C); p.text('COMO AGENDAR', 105, 40, { align: 'center', charSpace: 0.6 });
  p.setFont(F.d, 'normal'); p.setFontSize(28); p.setTextColor(...MARFIM); p.text('Garanta a sua data', 105, 56, { align: 'center' });
  p.setFont(F.d, 'italic'); p.setTextColor(...OURO_C); p.text('em três passos', 105, 68, { align: 'center' });
  const passos = [['Chame no WhatsApp', 'Conte a ocasião, a data e o horário em que precisa estar pronta.'], ['Receba o orçamento', 'Com o valor do serviço e os horários livres para o seu dia.'], ['Confirme o horário', 'A Thalita reserva a sua data e você chega na hora marcada.']];
  passos.forEach(([t, d], n) => {
    const y1 = 92 + n * 32;
    p.setDrawColor(...OURO_C); p.setLineWidth(0.4); p.roundedRect(30, y1 - 12, 150, 25, 4, 4, 'S');
    p.setFillColor(...OURO_C); p.circle(44, y1 + 0.5, 7, 'F'); p.setFont(F.d, 'normal'); p.setFontSize(15); p.setTextColor(...CAFE); p.text(String(n + 1), 44, y1 + 3.1, { align: 'center' });
    p.setFont(F.d, 'normal'); p.setFontSize(15); p.setTextColor(...MARFIM); p.text(t, 58, y1 - 1.5);
    p.setFont(F.s, 'normal'); p.setFontSize(9.5); p.setTextColor(214, 200, 179); p.text(d, 58, y1 + 5.5);
  });
  const qrs = [['WhatsApp', 'https://wa.me/' + k.zap + '?text=' + encodeURIComponent('Olá, Thalita! Vi o seu catálogo e quero agendar.')], ['Instagram', 'https://www.instagram.com/' + k.ig + '/'], ['Site', k.url || 'https://www.instagram.com/' + k.ig + '/']];
  const tam = 32; let temQr = false;
  qrs.forEach(([rot, url], n) => { const x = 27 + n * 61.5 + (61.5 - tam) / 2 - 9; if (qr(p, url, x, 196, tam, CAFE)) temQr = true; p.setFont(F.s, 'bold'); p.setFontSize(9); p.setTextColor(...OURO_C); p.text(rot, x + tam / 2, 240, { align: 'center' }); p.setFont(F.s, 'normal'); p.setFontSize(7.5); p.setTextColor(214, 200, 179); p.text(rot === 'WhatsApp' ? k.fone : rot === 'Instagram' ? '@' + k.ig : (k.url || '').replace(/^https?:\/\//, ''), x + tam / 2, 245, { align: 'center' }); });
  if (!temQr) { p.setFontSize(9); p.setTextColor(...OURO_C); p.text('WhatsApp ' + k.fone + '  ·  @' + k.ig, 105, 215, { align: 'center' }); }
  p.setFont(F.s, 'normal'); p.setFontSize(9); p.setTextColor(214, 200, 179);
  p.text(p.splitTextToSize(D.config.condicoes || 'A data fica reservada após o pagamento do sinal.', 150), 105, 262, { align: 'center' });
  p.setTextColor(...OURO_C); p.text(`${k.end}  ·  @${k.ig}  ·  ${k.fone}`, 105, 282, { align: 'center' });
  await baixar('Catálogo Estúdio Thalita Gabriela.pdf', p.output('blob'));
}

/* =====================================================================
   AGENDA COMPLETA, MENSAGENS, COBRANÇAS, IMPORTAÇÃO E ANAMNESE
   ===================================================================== */
const ehAt = (a) => (a.tipo || 'atendimento') === 'atendimento';
const ats = () => D.agenda.filter(ehAt);
const minutos = (h) => { const m = /^(\d{1,2}):(\d{2})/.exec(h || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; };
const hhmm = (m) => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
function duracaoMin(t) {
  t = String(t || '').toLowerCase();
  let r = /(\d+)\s*h(?:oras?)?\s*(\d+)?/.exec(t); if (r) return (+r[1]) * 60 + (+(r[2] || 0));
  r = /(\d+)\s*min/.exec(t); if (r) return +r[1];
  r = /^\s*(\d+)\s*$/.exec(t); if (r) return +r[1];
  return 60;
}
const fimDe = (a) => a.horaFim || (minutos(a.hora) != null ? hhmm(minutos(a.hora) + 60) : '');
const pagoDe = (a) => a.pago != null ? Number(a.pago) : (a.status === 'realizado' ? Number(a.valor) || 0 : Number(a.sinal) || 0);
const restante = (a) => Math.max(0, (Number(a.valor) || 0) - pagoDe(a));
const AVALIAR_URL = 'https://search.google.com/local/writereview?placeid=ChIJZZAVBuLHpgARI2lUbilqKRw';
const diaLongo = (iso) => { const d = new Date(iso + 'T12:00'); return ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][d.getDay()] + ', ' + dataBR(iso).slice(0, 5); };
const EXP_PADRAO = { 0: null, 1: ['09:00', '19:00'], 2: ['09:00', '19:00'], 3: ['09:00', '19:00'], 4: ['09:00', '19:00'], 5: ['09:00', '19:00'], 6: ['08:00', '18:00'] };
const expediente = () => Object.assign({}, EXP_PADRAO, D.config.expediente || {});
const expDia = (iso) => { const e = expediente()[new Date(iso + 'T12:00').getDay()]; return e && e[0] && e[1] ? e : null; };
const ocupadoMin = (iso) => D.agenda.filter((a) => a.data === iso && a.tipo !== 'espera' && a.status !== 'cancelado' && minutos(a.hora) != null).reduce((s, a) => s + Math.max(0, (minutos(fimDe(a)) || 0) - minutos(a.hora)), 0);
function semanaDe(iso) { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() - d.getDay()); return [...Array(7)].map((_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return isoLocal(x); }); }
function maisDias(iso, n) { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return isoLocal(d); }
let agVer = { cancelados: false }, enviadosHoje = new Set();

function telaAgenda() {
  const sem = semanaDe(diaSel), h = hojeISO(), dsel = new Date(diaSel + 'T12:00');
  const doDia = D.agenda.filter((a) => a.data === diaSel && a.tipo !== 'espera' && (agVer.cancelados || a.status !== 'cancelado'));
  const exp = expDia(diaSel);
  let ini = exp ? minutos(exp[0]) : 8 * 60, fim = exp ? minutos(exp[1]) : 19 * 60;
  doDia.forEach((a) => { const s = minutos(a.hora), f = minutos(fimDe(a)); if (s != null) ini = Math.min(ini, Math.floor(s / 30) * 30); if (f != null) fim = Math.max(fim, Math.ceil(f / 30) * 30); });
  ini = Math.max(0, ini - 30); fim = Math.min(24 * 60, fim + 30);
  const PX = 46;
  const y = (m) => ((m - ini) / 30) * PX;
  const evs = doDia.filter((a) => minutos(a.hora) != null).map((a) => { const s = minutos(a.hora); return { a, s, f: Math.max(s + 20, minutos(fimDe(a)) || s + 60) }; }).sort((p, q) => p.s - q.s || q.f - p.f);
  const grupos = []; let g = [], fimG = -1;
  evs.forEach((e) => { if (g.length && e.s >= fimG) { grupos.push(g); g = []; fimG = -1; } g.push(e); fimG = Math.max(fimG, e.f); }); if (g.length) grupos.push(g);
  grupos.forEach((gr) => { const lanes = []; gr.forEach((e) => { let i = lanes.findIndex((l) => l <= e.s); if (i < 0) { i = lanes.length; lanes.push(0); } lanes[i] = e.f; e.lane = i; }); gr.forEach((e) => { e.n = lanes.length; }); });
  let linhas = '';
  for (let m = ini; m < fim; m += 30) linhas += `<button class="tl-l${m % 60 ? ' meia' : ''}" style="top:${y(m)}px;height:${PX}px" data-novo-hora="${hhmm(m)}" aria-label="Novo agendamento às ${hhmm(m)}"><span>${hhmm(m)}</span></button>`;
  let fora = '';
  if (!exp) fora = `<div class="fora" style="top:0;height:${y(fim)}px"><span>Dia fora do expediente</span></div>`;
  else { const ei = minutos(exp[0]), ef = minutos(exp[1]); if (ei > ini) fora += `<div class="fora" style="top:0;height:${y(ei)}px"></div>`; if (ef < fim) fora += `<div class="fora" style="top:${y(ef)}px;height:${y(fim) - y(ef)}px"></div>`; }
  const evHTML = evs.map((e) => {
    const a = e.a, bloq = a.tipo === 'bloqueio', c = cliente(a.clienteId);
    const corpo = bloq ? `<b><svg class="ic"><use href="#i-cadeado"/></svg>${esc(a.titulo || 'Compromisso')}</b>${a.obs ? `<span>${esc(a.obs)}</span>` : ''}`
      : `<b><svg class="ic"><use href="#i-clientes"/></svg>${esc(c.nome)}</b><span><svg class="ic"><use href="#i-pincel"/></svg>${esc(a.servico || '')}</span>${profsDe(a).length > 1 || (profsDe(a).length === 1 && profsDe(a)[0] !== equipe()[0].nome) ? `<span class="ev-s">Com ${esc(juntaNomes(profsDe(a)))}</span>` : ''}${a.sinal ? `<span class="ev-s">Entrada ${brl(a.sinal)}</span>` : ''}${a.obs ? `<span class="ev-s">${esc(a.obs)}</span>` : ''}`;
    return `<button class="ev ${bloq ? 'bloq' : 'st-' + (a.status || 'pendente')}" style="top:${y(e.s) + 1}px;height:${Math.max(PX * 0.85, y(e.f) - y(e.s) - 3)}px;left:calc(${(e.lane / e.n) * 100}% + 3px);width:calc(${100 / e.n}% - 6px)" data-ver-ag="${esc(a.id)}"><span class="ev-h">${esc(a.hora)} - ${esc(fimDe(a))}${!bloq && a.status === 'pendente' ? '<em>À confirmar</em>' : ''}${!bloq && restante(a) > 0 && a.status === 'realizado' ? '<em class="dev">Devendo</em>' : ''}</span>${corpo}</button>`;
  }).join('');
  const agora = new Date(); const am = agora.getHours() * 60 + agora.getMinutes();
  const linhaAgora = diaSel === h && am >= ini && am <= fim ? `<div class="agora" style="top:${y(am)}px"></div>` : '';
  const semHora = doDia.filter((a) => minutos(a.hora) == null);
  const espera = D.agenda.filter((a) => a.tipo === 'espera');
  const atsDia = doDia.filter((a) => ehAt(a) && a.status !== 'cancelado');
  const tot = atsDia.reduce((s, a) => s + (Number(a.valor) || 0), 0), sin = atsDia.reduce((s, a) => s + (Number(a.sinal) || 0), 0);
  const ocup = exp ? Math.min(100, Math.round((ocupadoMin(diaSel) / (minutos(exp[1]) - minutos(exp[0]))) * 100)) : 0;
  const tituloDia = `${diaSel === h ? 'Hoje, ' : ''}${dsel.getDate()} de ${meses[dsel.getMonth()]}, ${dsel.getFullYear()}`;
  const ic = (attr, icn, rot) => `<button class="btn btn-leve btn-ic" ${attr} aria-label="${rot}" title="${rot}"><svg class="ic"><use href="#i-${icn}"/></svg></button>`;
  return bannerDemo() + topo('Agenda', tituloDia, ic('data-aniv', 'bolo', 'Aniversariantes') + ic('data-busca-ag', 'busca', 'Buscar na agenda') + ic('data-mes-ag', 'agenda', 'Ver o mês') + ic('data-lembretes', 'megafone', 'Lembretes do dia') + ic('data-pdf-ag', 'pdf', 'Agenda em PDF') + ic('data-expediente', 'relogio', 'Expediente') + ic('data-sinc-cal', 'sinc', 'Agenda no iPhone e no Google')) +
  `<div class="semana"><button class="sem-nav" data-sem="-7" aria-label="Semana anterior"><svg class="ic"><use href="#i-esq"/></svg></button>${sem.map((d) => { const dd = new Date(d + 'T12:00'); const n = D.agenda.filter((a) => a.data === d && ehAt(a) && a.status !== 'cancelado').length; return `<button data-dia="${d}" class="${d === diaSel ? 'sel ' : ''}${d === h ? 'hoje ' : ''}" aria-label="${dd.getDate()} de ${meses[dd.getMonth()]}"><small>${dias[dd.getDay()]}</small><b>${String(dd.getDate()).padStart(2, '0')}</b>${n ? `<i>${n}</i>` : ''}</button>`; }).join('')}<button class="sem-nav" data-sem="7" aria-label="Próxima semana"><svg class="ic"><use href="#i-dir"/></svg></button></div>
  <div class="ag-layout"><div class="cartao tl-cartao">
    <div class="tl-cab"><span>Thalita Gabriela</span><span>${atsDia.length} atendimento${atsDia.length === 1 ? '' : 's'}${exp ? ` · ${ocup}% ocupado` : ' · fechado'}</span></div>
    ${semHora.length ? `<div class="sem-hora">${semHora.map((a) => `<button class="item" data-ver-ag="${esc(a.id)}"><b>${esc(a.tipo === 'bloqueio' ? a.titulo : cliente(a.clienteId).nome)}</b><span>${esc(a.servico || 'Sem horário')}</span></button>`).join('')}</div>` : ''}
    <div class="tl" id="tl" style="height:${y(fim)}px">${linhas}${fora}${evHTML}${linhaAgora}</div>
  </div>
  <aside class="ag-lado">
    <div class="cartao"><h2>Resumo do dia</h2><div class="dl"><div><small>Agendado</small><b>${brl(tot)}</b></div><div><small>Entradas</small><b>${brl(sin)}</b></div><div><small>Expediente</small><b>${exp ? exp[0] + ' às ' + exp[1] : 'Fechado'}</b></div><div><small>Ocupação</small><b>${exp ? ocup + '%' : '-'}</b></div></div>
      <label class="chave" style="margin-top:8px"><input type="checkbox" id="ver-cancelados" ${agVer.cancelados ? 'checked' : ''}>Mostrar cancelados</label></div>
    <div class="cartao"><h2>Lista de espera <small>${espera.length}</small></h2><div class="lista">${espera.slice(0, 5).map((a) => `<button class="item" data-ver-espera="${esc(a.id)}" style="text-align:left"><div class="av">${esc(inicial(cliente(a.clienteId).nome))}</div><div><b>${esc(cliente(a.clienteId).nome)}</b><p>${esc(a.servico || '')}${a.data ? ' · quer ' + dataBR(a.data) : ''}</p></div></button>`).join('') || vazio('lista', 'Ninguém na lista de espera.')}</div><button class="btn btn-leve btn-sm" data-espera style="margin-top:10px"><svg class="ic"><use href="#i-lista"/></svg>Abrir lista</button></div>
  </aside></div>
  <div class="fab-wrap" id="fab"><div class="fab-menu"><button data-espera><span>Lista de espera</span><i class="f-az"><svg class="ic"><use href="#i-lista"/></svg></i></button><button data-bloqueio><span>Novo compromisso/bloqueio</span><i class="f-ci"><svg class="ic"><use href="#i-cadeado"/></svg></i></button><button data-novo-ag><span>Novo agendamento</span><i class="f-ve"><svg class="ic"><use href="#i-check"/></svg></i></button></div>
  <button class="hoje-btn" data-dia="${h}">Hoje</button><button class="fab" data-fab aria-label="Adicionar"><svg class="ic"><use href="#i-mais"/></svg></button></div>`;
}
function ligaAgenda() {
  const tl = document.getElementById('tl'); if (!tl) return;
  if (diaSel === hojeISO()) { const ag = tl.querySelector('.agora'); if (ag && !ligaAgenda.rolou) { ligaAgenda.rolou = true; setTimeout(() => ag.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50); } }
  let x0 = null, y0 = null;
  tl.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  tl.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) { diaSel = maisDias(diaSel, dx < 0 ? 1 : -1); render(); } }, { passive: true });
}

/* detalhes do atendimento */
function verAg(a) {
  if (!a) return;
  if (a.tipo === 'bloqueio') return formBloqueio(a);
  if (a.tipo === 'espera') return formEspera(a);
  const c = cliente(a.clienteId), r = restante(a);
  const linha = (ic, t, s, attr) => `<${attr ? 'button' : 'div'} class="info-l" ${attr || ''}><svg class="ic"><use href="#i-${ic}"/></svg><div><b>${t}</b>${s ? `<small>${s}</small>` : ''}</div>${attr ? '<svg class="ic seta"><use href="#i-dir"/></svg>' : ''}</${attr ? 'button' : 'div'}>`;
  const tel = soDig(c.telefone);
  abrir(`${esc(c.nome)}`, `<div class="acoes-ag">
      <a href="${tel ? 'tel:+' + (tel.length <= 11 ? '55' + tel : tel) : '#'}" class="${tel ? '' : 'off'}"><svg class="ic"><use href="#i-tel"/></svg>Ligar</a>
      <button data-whats-ag="${esc(a.id)}"><svg class="ic"><use href="#i-whats"/></svg>Whats</button>
      <button data-ed-ag="${esc(a.id)}"><svg class="ic"><use href="#i-editar"/></svg>Editar</button>
      <button data-del-ag="${esc(a.id)}" class="perigo"><svg class="ic"><use href="#i-lixo"/></svg>Deletar</button></div>
    <div class="info-ag">
      ${linha('relogio', `${esc(a.hora || '--:--')} - ${esc(fimDe(a))}`, a.data ? esc(diaLongo(a.data)) + ' de ' + new Date(a.data + 'T12:00').getFullYear() : 'Sem data')}
      ${linha('clientes', esc(c.nome), esc(c.telefone || 'sem telefone'), `data-ficha="${esc(a.clienteId || '')}"`)}
      ${linha('pincel', esc(a.servico || 'Serviço não informado'), esc(a.local || 'Estúdio'))}
      ${profsDe(a).length ? linha('clientes', esc(juntaNomes(profsDe(a))), profsDe(a).length > 1 ? 'Profissionais no atendimento' : 'Profissional') : ''}
      ${linha('dinheiro', brl(a.valor), `Entrada ${brl(a.sinal)} · pago ${brl(pagoDe(a))}${r > 0 ? ' · falta ' + brl(r) : ''}${a.pagamento ? ' · ' + esc(a.pagamento) : ''}`)}
      ${a.obs ? linha('doc', esc(a.obs), '') : ''}
      <div class="info-l"><svg class="ic"><use href="#i-estrela"/></svg><div><span class="selo ${STATUS_AG[a.status] || ''}">${esc(a.status === 'pendente' ? 'à confirmar' : a.status || 'pendente')}</span></div></div>
    </div>`,
    `${a.status === 'pendente' ? '<button class="btn btn-linha" id="ag-conf">Confirmar</button>' : ''}${a.status !== 'realizado' && a.status !== 'cancelado' ? '<button class="btn btn-ouro" id="ag-concl"><svg class="ic"><use href="#i-check"/></svg>Concluir</button>' : ''}${r > 0 && a.status === 'realizado' ? '<button class="btn btn-ouro" id="ag-pag">Registrar pagamento</button>' : ''}<button class="btn btn-leve" id="ag-rec"><svg class="ic"><use href="#i-doc"/></svg>Comprovante</button>${a.data ? `<a class="btn btn-leve" href="${esc(googleEvento(a))}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-agenda"/></svg>Google Agenda</a>` : ''}<button class="btn btn-cafe" data-fechar>Fechar</button>`);
  const b = (id, f) => { const el = document.getElementById(id); if (el) el.onclick = f; };
  b('ag-conf', async () => { await salvar('agenda', Object.assign({}, a, { status: 'confirmado' })); fechar(); toast('Confirmado'); perguntaMsg(a, 'Confirmação de agendamento'); });
  b('ag-concl', () => formConcluir(a));
  b('ag-pag', () => formPagamento(a));
  b('ag-rec', () => { fechar(); formDoc({ tipo: 'comprovante', clienteId: a.clienteId, data: hojeISO(), evento: a.data, itens: [{ nome: a.servico, qtd: 1, preco: a.valor }], desconto: 0, sinal: a.sinal, status: a.status === 'realizado' && !restante(a) ? 'pago' : 'enviado', pagamento: a.pagamento, obs: '' }); });
}
function menuWhats(a) {
  const c = cliente(a.clienteId);
  if (!soDig(c.telefone)) { toast('Esta cliente está sem WhatsApp cadastrado'); return; }
  abrir2('WhatsApp', `<p class="dica-txt">Este é um serviço do WhatsApp e precisa de internet.</p><div class="lista-op">
    <button data-op="chat"><svg class="ic"><use href="#i-whats"/></svg>Abrir conversa</button>
    <button data-op="lembrete"><svg class="ic"><use href="#i-relogio"/></svg>Enviar lembrete</button>
    <button data-op="pre"><svg class="ic"><use href="#i-doc"/></svg>Enviar mensagem pré-definida</button></div>`);
  modal2.querySelectorAll('[data-op]').forEach((el) => { el.onclick = () => {
    const op = el.dataset.op; fechar2();
    if (op === 'chat') abreLink(zap(c.telefone));
    else if (op === 'lembrete') { const m = msgPorTitulo('lembrete'); compor({ cliente: c, ag: a }, m ? m.texto : 'Oi, #{cliente}! Passando para lembrar do seu horário: #{servico} #{data_horario}. Até lá!', m); }
    else enviarMsg({ cliente: c, ag: a });
  }; });
}
function formConcluir(a) {
  abrir('Concluir atendimento', `<div class="form">${campo('f-pago', 'Quanto recebeu no total (R$)', a.pago != null ? a.pago : a.valor, 'number')}${sel('f-pag', 'Forma de pagamento', a.pagamento || 'Pix', PAGAMENTOS.map((x) => [x, x]))}</div><p class="dica-txt" style="margin-top:12px">Se ela pagou menos que ${brl(a.valor)}, o restante aparece em Cobranças.</p>`, `<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok"><svg class="ic"><use href="#i-check"/></svg>Concluir</button>`);
  document.getElementById('ok').onclick = async () => { await salvar('agenda', Object.assign({}, a, { status: 'realizado', pago: Number(v('f-pago')) || 0, pagamento: v('f-pag') })); fechar(); toast('Atendimento concluído'); };
}
function formPagamento(a) {
  abrir('Registrar pagamento', `<div class="form">${campo('f-val', 'Valor recebido agora (R$)', restante(a), 'number')}${sel('f-pag', 'Forma de pagamento', a.pagamento || 'Pix', PAGAMENTOS.map((x) => [x, x]))}</div><p class="dica-txt" style="margin-top:12px">${esc(cliente(a.clienteId).nome)} · ${esc(a.servico || '')} · falta ${brl(restante(a))}</p>`, `<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok">Salvar</button>`);
  document.getElementById('ok').onclick = async () => { await salvar('agenda', Object.assign({}, a, { pago: pagoDe(a) + (Number(v('f-val')) || 0), pagamento: v('f-pag') })); fechar(); toast('Pagamento registrado'); };
}

/* formulário do agendamento (com vários serviços) */
function opcoesClientesNova() { return [['', 'Escolha a cliente'], ['__nova', '+ Nova cliente'], ...D.clientes.slice().sort((a, b) => (a.nome || '').localeCompare(b.nome || '')).map((c) => [c.id, c.nome])]; }
async function clienteDoForm() {
  if (v('f-cli') !== '__nova') return v('f-cli');
  const nome = v('f-nc-nome').trim(); if (!nome) { toast('Coloque o nome da cliente nova'); return null; }
  return salvar('clientes', { nome, telefone: v('f-nc-tel'), origem: v('f-nc-org') || 'WhatsApp' });
}
function ligaClienteNova() {
  const s = document.getElementById('f-cli'), box = document.getElementById('nc-box');
  const at = () => { box.hidden = s.value !== '__nova'; };
  s.addEventListener('change', at); at();
}
const blocoClienteNova = `<div id="nc-box" class="form inteiro" hidden style="grid-column:1/-1;padding:12px;border:1.5px dashed var(--linha);border-radius:14px">${campo('f-nc-nome', 'Nome da cliente nova', '', 'text')}${campo('f-nc-tel', 'WhatsApp', '', 'tel')}${sel('f-nc-org', 'De onde veio', 'WhatsApp', ORIGENS.map((o) => [o, o]))}</div>`;
/* equipe (profissionais) */
const equipe = () => (Array.isArray(D.config.equipe) && D.config.equipe.length ? D.config.equipe : [{ nome: 'Thalita', telefone: '' }]);
const profsDe = (a) => (Array.isArray(a && a.profissionais) ? a.profissionais : []);
const juntaNomes = (l) => l.length <= 1 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
const durTxt = (m) => (m >= 60 ? Math.floor(m / 60) + ' h' : '') + (m % 60 ? (m >= 60 ? ' ' : '') + (m % 60) + ' min' : '');
function formEquipe(depois) {
  let lst = equipe().map((p) => Object.assign({}, p));
  const desenha = () => { document.getElementById('eq-l').innerHTML = lst.map((p, i) => `<div class="eq-l"><input data-eq-n="${i}" value="${esc(p.nome)}" placeholder="Nome" aria-label="Nome"><input data-eq-t="${i}" value="${esc(p.telefone || '')}" placeholder="WhatsApp" inputmode="tel" aria-label="WhatsApp"><button type="button" class="btn btn-leve btn-sm" data-eq-x="${i}" aria-label="Remover"><svg class="ic"><use href="#i-lixo"/></svg></button></div>`).join(''); };
  abrir2('Equipe', `<p class="dica-txt">As profissionais que podem participar dos atendimentos. O WhatsApp serve para mandar a agenda do dia para cada uma.</p><div id="eq-l" class="eq-g"></div><button type="button" class="btn btn-leve btn-sm" id="eq-add" style="margin-top:10px"><svg class="ic"><use href="#i-mais"/></svg>Adicionar profissional</button>`,
    `<button class="btn btn-linha" data-fechar2>Cancelar</button><button class="btn btn-ouro" id="eq-ok">Salvar equipe</button>`);
  desenha();
  const le = () => { modal2.querySelectorAll('[data-eq-n]').forEach((x) => { lst[+x.dataset.eqN].nome = x.value; }); modal2.querySelectorAll('[data-eq-t]').forEach((x) => { lst[+x.dataset.eqT].telefone = x.value; }); };
  document.getElementById('eq-add').onclick = () => { le(); lst.push({ nome: '', telefone: '' }); desenha(); const n = modal2.querySelectorAll('[data-eq-n]'); n[n.length - 1].focus(); };
  document.getElementById('eq-l').onclick = (e) => { const b = e.target.closest('[data-eq-x]'); if (b) { le(); lst.splice(+b.dataset.eqX, 1); desenha(); } };
  document.getElementById('eq-ok').onclick = async () => { le(); lst = lst.map((p) => ({ nome: p.nome.trim(), telefone: p.telefone.trim() })).filter((p) => p.nome); if (!lst.length) { toast('Deixe pelo menos uma profissional'); return; } await salvarConfig('atelie', Object.assign({}, D.config, { equipe: lst })); fechar2(); toast('Equipe salva'); if (depois) depois(); };
}

/* formulário do agendamento, no estilo do Minha Agenda */
function formAg(a, cliId) {
  const novo = !a || !a.id;
  a = Object.assign({ data: diaSel, hora: '09:00', status: 'pendente', local: 'Estúdio', clienteId: cliId || '', pagamento: 'Pix', tipo: 'atendimento', profissionais: [equipe()[0].nome] }, a || {});
  if (!novo && !Array.isArray(a.profissionais)) a.profissionais = [];
  const doCatalogo = (n) => D.servicos.find((s) => s.nome === n);
  let itens = String(a.servico || '').split(' + ').map((s) => s.trim()).filter(Boolean).map((n) => { const s = doCatalogo(n); return { nome: n, preco: s ? Number(s.preco) || 0 : 0, dur: s ? duracaoMin(s.duracao) : 60 }; });
  let profs = new Set(profsDe(a));
  let cli = a.clienteId || '';
  let valorMexido = !novo && Number(a.valor) > 0 && Number(a.valor) !== itens.reduce((s, x) => s + x.preco, 0);
  const dur0 = minutos(a.horaFim) != null && minutos(a.hora) != null ? minutos(a.horaFim) - minutos(a.hora) : (itens.reduce((s, x) => s + x.dur, 0) || 60);
  let durMexida = !novo; formAg.ignorar = false;
  let avisar = novo;
  const opDur = [...new Set([...Array(32)].map((_, i) => (i + 1) * 15).concat(dur0 > 0 ? [dur0] : []))].sort((p, q) => p - q);
  abrir(a.tipo === 'espera' ? 'Agendar quem está na espera' : novo ? 'Novo agendamento' : 'Editar agendamento', `
    ${novo ? `<div class="ag-tipo" role="radiogroup"><button type="button" class="on" aria-checked="true" role="radio">Agendamento</button><button type="button" id="ag-virar" role="radio" aria-checked="false">Bloqueio</button></div>` : ''}
    <div class="ag-faixa"><span id="ag-faixa"></span><button type="button" id="ag-sino" class="sino" aria-pressed="${avisar}" title="Mandar confirmação no WhatsApp ao salvar"><svg class="ic"><use href="#i-sino"/></svg></button></div>
    <div class="form">
      ${campo('f-data', 'Data', a.data, 'date')}${campo('f-hora', 'Horário', a.hora, 'time')}
      <input type="hidden" id="f-cli" value=""><input type="hidden" id="f-fim" value="">
      <div class="campo inteiro"><label for="cli-q">Cliente</label><div id="cli-box"></div></div>
      ${blocoClienteNova}
      <div class="campo inteiro"><label for="sv-q">Serviços</label>
        <label class="busca busca-f"><input id="sv-q" placeholder="Buscar..." autocomplete="off"><svg class="ic"><use href="#i-busca"/></svg></label>
        <div class="sug" id="sv-res" hidden></div>
        <div id="sv-itens" class="sv-itens"></div>
        <div class="sv-tot"><button type="button" class="lnk" id="sv-add"><svg class="ic"><use href="#i-mais"/></svg>Adicionar item</button><span>Total: <b id="sv-total"></b></span></div></div>
      <div class="campo inteiro"><label for="f-dur">Duração (valor padrão baseado no serviço)</label><select id="f-dur">${opDur.map((m) => `<option value="${m}" ${m === dur0 ? 'selected' : ''}>${durTxt(m)}</option>`).join('')}</select></div>
      <div class="campo inteiro"><label>Profissionais no atendimento</label><div class="prof-chips" id="prof"></div></div>
      ${novo ? `<div class="campo inteiro"><label for="f-rep">Repetir agendamento</label><div class="rep"><select id="f-rep"><option value="">Não repetir</option><option value="7">Toda semana</option><option value="14">A cada 2 semanas</option><option value="m">Todo mês</option></select><select id="f-vezes" hidden aria-label="Quantas vezes">${[2, 3, 4, 5, 6, 8, 10, 12].map((n) => `<option value="${n}">${n} vezes</option>`).join('')}</select></div></div>` : ''}
      <details class="mais inteiro" ${novo ? '' : 'open'}><summary>Mais campos (observação, valores, pagamento...)</summary><div class="form" style="margin-top:12px">
        ${campo('f-valor', 'Valor total (R$)', a.valor ?? '', 'number')}${campo('f-sinal', 'Entrada/sinal (R$)', a.sinal ?? '', 'number')}${campo('f-pago', 'Já pago no total (R$)', a.pago ?? '', 'number')}
        ${sel('f-pag', 'Forma de pagamento', a.pagamento || 'Pix', PAGAMENTOS.map((x) => [x, x]))}${sel('f-local', 'Local', a.local, [['Estúdio', 'Estúdio'], ['Domicílio', 'Domicílio'], ['Local do evento', 'Local do evento']])}
        ${sel('f-st', 'Situação', a.status === 'espera' ? 'pendente' : a.status, [['pendente', 'À confirmar'], ['confirmado', 'Confirmado'], ['realizado', 'Realizado'], ['cancelado', 'Cancelado']])}${area('f-obs', 'Observações', a.obs)}</div></details>
    </div>`,
    `${!novo ? '<button class="btn btn-perigo" id="del">Apagar</button>' : ''}<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok"><svg class="ic"><use href="#i-check"/></svg>Salvar</button>`);
  const $ = (id) => document.getElementById(id);
  const faixa = () => { const ini = minutos(v('f-hora')); const d = Number(v('f-dur')) || 60; $('f-fim').value = ini != null ? hhmm(ini + d) : ''; $('ag-faixa').textContent = ini != null ? `${v('f-hora')} - ${$('f-fim').value}` : 'Sem horário'; };
  const total = () => { const t = itens.reduce((s, x) => s + x.preco, 0); if (!valorMexido) $('f-valor').value = t || ''; $('sv-total').textContent = brl(Number(v('f-valor')) || 0); };
  const desenhaItens = () => {
    $('sv-itens').innerHTML = itens.map((x, i) => `<div class="sv-item"><div><b>${esc(x.nome)}</b><small>${x.preco ? brl(x.preco) : 'sob consulta'} · ${durTxt(x.dur)}</small></div><button type="button" data-sv-x="${i}" aria-label="Tirar ${esc(x.nome)}"><svg class="ic"><use href="#i-x"/></svg></button></div>`).join('');
    if (!durMexida) { const d = itens.reduce((s, x) => s + x.dur, 0) || 60; const s = $('f-dur'); if (![...s.options].some((o) => +o.value === d)) s.add(new Option(durTxt(d), d)); s.value = d; }
    total(); faixa();
  };
  const desenhaCli = () => {
    $('f-cli').value = cli; $('nc-box').hidden = cli !== '__nova';
    if (cli && cli !== '__nova') { const c = cliente(cli); $('cli-box').innerHTML = `<div class="cli-sel"><span class="av">${esc(inicial(c.nome))}</span><div><b>${esc(c.nome)}</b><small>${esc(c.telefone || 'sem WhatsApp')}</small></div><button type="button" class="btn btn-leve btn-sm" id="cli-trocar">Trocar</button></div>`; $('cli-trocar').onclick = () => { cli = ''; desenhaCli(); $('cli-q').focus(); }; return; }
    $('cli-box').innerHTML = `<label class="busca busca-f"><input id="cli-q" placeholder="Buscar..." autocomplete="off" value=""><svg class="ic"><use href="#i-busca"/></svg></label><div class="sug" id="cli-res" hidden></div>`;
    const q = $('cli-q'), res = $('cli-res');
    const roda = () => { const t = normTxt(q.value), d = soDig(q.value); const l = D.clientes.filter((c) => !t || normTxt(c.nome).includes(t) || (d.length >= 3 && soDig(c.telefone).includes(d))).sort((p, r) => (p.nome || '').localeCompare(r.nome || '')).slice(0, 8);
      res.innerHTML = l.map((c) => `<button type="button" data-cli-p="${esc(c.id)}"><span class="av">${esc(inicial(c.nome))}</span><span><b>${esc(c.nome)}</b><small>${esc(c.telefone || '')}</small></span></button>`).join('') + `<button type="button" data-cli-p="__nova" class="nova"><svg class="ic"><use href="#i-mais"/></svg><span><b>${q.value.trim() ? 'Cadastrar "' + esc(q.value.trim()) + '"' : 'Nova cliente'}</b></span></button>`; res.hidden = false; };
    q.addEventListener('input', roda); q.addEventListener('focus', roda);
    res.onclick = (e) => { const b = e.target.closest('[data-cli-p]'); if (!b) return; cli = b.dataset.cliP; const nome = q.value.trim(); desenhaCli(); if (cli === '__nova') { if (nome && !/^\d/.test(nome)) $('f-nc-nome').value = nome; else if (nome) $('f-nc-tel').value = nome; $('f-nc-nome').focus(); } };
  };
  const desenhaProf = () => { const eq = equipe().map((p) => p.nome); [...profs].forEach((n) => { if (!eq.includes(n)) eq.push(n); });
    $('prof').innerHTML = eq.map((n) => `<button type="button" class="pilula" data-prof="${esc(n)}" aria-pressed="${profs.has(n)}">${profs.has(n) ? '✓ ' : ''}${esc(n)}</button>`).join('') + `<button type="button" class="pilula lnk-p" id="prof-add"><svg class="ic"><use href="#i-mais"/></svg>Adicionar profissional</button>`;
    $('prof-add').onclick = () => formEquipe(desenhaProf); };
  $('prof').onclick = (e) => { const b = e.target.closest('[data-prof]'); if (!b) return; const n = b.dataset.prof; if (profs.has(n)) profs.delete(n); else profs.add(n); desenhaProf(); };
  // serviços
  const svq = $('sv-q'), svr = $('sv-res');
  const rodaSv = () => { const t = normTxt(svq.value); const l = servOrd().filter((s) => !t || normTxt(s.nome).includes(t));
    svr.innerHTML = l.map((s) => `<button type="button" data-sv-p="${esc(s.nome)}"><span><b>${esc(s.nome)}</b><small>${s.preco ? brl(s.preco) : 'sob consulta'} · ${esc(s.duracao || '1h')}</small></span></button>`).join('') + (svq.value.trim() && !l.some((s) => normTxt(s.nome) === t) ? `<button type="button" data-sv-p="${esc(svq.value.trim())}" data-livre="1" class="nova"><svg class="ic"><use href="#i-mais"/></svg><span><b>Adicionar "${esc(svq.value.trim())}"</b></span></button>` : ''); svr.hidden = false; };
  svq.addEventListener('input', rodaSv); svq.addEventListener('focus', rodaSv);
  svr.onclick = (e) => { const b = e.target.closest('[data-sv-p]'); if (!b) return; const s = doCatalogo(b.dataset.svP); itens.push({ nome: b.dataset.svP, preco: s ? Number(s.preco) || 0 : 0, dur: s ? duracaoMin(s.duracao) : 60 }); svq.value = ''; svr.hidden = true; desenhaItens(); };
  $('sv-itens').onclick = (e) => { const b = e.target.closest('[data-sv-x]'); if (b) { itens.splice(+b.dataset.svX, 1); desenhaItens(); } };
  $('sv-add').onclick = () => { svq.focus(); rodaSv(); };
  if (modal._agFecha) modal.removeEventListener('click', modal._agFecha);
  modal._agFecha = (e) => { const sr = $('sv-res'); if (sr && !e.target.closest('#sv-q,#sv-res')) sr.hidden = true; const cr = $('cli-res'); if (cr && !e.target.closest('#cli-q,#cli-res')) cr.hidden = true; };
  modal.addEventListener('click', modal._agFecha);
  $('f-dur').addEventListener('change', () => { durMexida = true; faixa(); });
  $('f-hora').addEventListener('change', faixa); $('f-hora').addEventListener('input', faixa);
  $('f-valor').addEventListener('input', () => { valorMexido = true; total(); });
  $('ag-sino').onclick = (e) => { avisar = !avisar; e.currentTarget.setAttribute('aria-pressed', avisar); toast(avisar ? 'Vai perguntar se manda a confirmação no WhatsApp' : 'Sem mensagem ao salvar'); };
  const virar = $('ag-virar'); if (virar) virar.onclick = () => formBloqueio({ data: v('f-data') || a.data, hora: v('f-hora') || a.hora, horaFim: $('f-fim').value });
  const rep = $('f-rep'); if (rep) rep.onchange = () => { $('f-vezes').hidden = !rep.value; };
  desenhaCli(); desenhaProf(); desenhaItens();
  $('ok').onclick = async () => {
    if (!cli) { toast('Escolha a cliente'); $('cli-q') && $('cli-q').focus(); return; }
    const cid = await clienteDoForm(); if (cid === null) return; if (!cid) { toast('Escolha a cliente'); return; }
    if (cli === '__nova') { cli = cid; }
    if (!v('f-data')) { toast('Escolha a data'); return; }
    faixa();
    const reg = { id: a.id, tipo: 'atendimento', clienteId: cid, data: v('f-data'), hora: v('f-hora'), horaFim: $('f-fim').value, servico: itens.map((x) => x.nome).join(' + '), profissionais: [...profs], valor: Number(v('f-valor')) || 0, sinal: Number(v('f-sinal')) || 0, pago: v('f-pago') === '' ? null : Number(v('f-pago')), pagamento: v('f-pag'), local: v('f-local'), status: v('f-st'), obs: v('f-obs') };
    const conflito = D.agenda.find((x) => x.id !== a.id && x.data === reg.data && x.tipo !== 'espera' && x.status !== 'cancelado' && minutos(x.hora) != null && minutos(x.hora) < minutos(reg.horaFim) && minutos(fimDe(x)) > minutos(reg.hora) && (x.tipo === 'bloqueio' || !profsDe(x).length || !reg.profissionais.length || profsDe(x).some((n) => reg.profissionais.includes(n))));
    if (conflito && !formAg.ignorar) { formAg.ignorar = true; toast('Atenção: já tem ' + (conflito.tipo === 'bloqueio' ? 'um compromisso' : 'atendimento de ' + cliente(conflito.clienteId).nome) + ' nesse horário. Toque em Salvar de novo para manter.'); return; }
    formAg.ignorar = false;
    const btn = $('ok'); btn.disabled = true;
    try {
      const id = await salvar('agenda', reg);
      let n = 1;
      if (rep && rep.value) { const vezes = Number(v('f-vezes')) || 2; for (let i = 1; i < vezes; i++) { let d; if (rep.value === 'm') { const x = new Date(reg.data + 'T12:00'); x.setMonth(x.getMonth() + i); d = isoLocal(x); } else d = maisDias(reg.data, Number(rep.value) * i); await salvar('agenda', Object.assign({}, reg, { id: undefined, data: d, pago: null, sinal: 0 })); n++; } }
      diaSel = reg.data; fechar(); toast(n > 1 ? n + ' agendamentos salvos' : 'Agendamento salvo');
      if (avisar) perguntaMsg(D.agenda.find((x) => x.id === id), 'Confirmação de agendamento');
    } catch (e) { btn.disabled = false; }
  };
  const del = $('del'); if (del) del.onclick = () => confirmar('Apagar este agendamento?', () => apagar('agenda', a.id));
}
function perguntaMsg(a, titulo) {
  if (!a) return; const c = cliente(a.clienteId); if (!soDig(c.telefone)) return;
  const m = msgPorTitulo(titulo);
  abrir2('Avisar a cliente?', `<p>Quer mandar a mensagem <b>${esc(m ? m.titulo : titulo)}</b> para ${esc(c.nome)} no WhatsApp?</p>`, `<button class="btn btn-linha" data-fechar2>Agora não</button><button class="btn btn-ouro" id="pm-ok"><svg class="ic"><use href="#i-whats"/></svg>Escrever</button>`);
  document.getElementById('pm-ok').onclick = () => { fechar2(); compor({ cliente: c, ag: a }, m ? m.texto : 'Oi, #{cliente}! Confirmado o seu horário de #{servico} #{data_horario}. Até lá!', m); };
}
function formBloqueio(b) {
  b = Object.assign({ data: diaSel, hora: '12:00', horaFim: '13:00', titulo: '', tipo: 'bloqueio', status: 'confirmado' }, b || {});
  abrir(b.id ? 'Compromisso/bloqueio' : 'Novo compromisso/bloqueio', `${b.id ? '' : '<div class="ag-tipo" role="radiogroup"><button type="button" id="bl-virar" role="radio" aria-checked="false">Agendamento</button><button type="button" class="on" role="radio" aria-checked="true">Bloqueio</button></div>'}<div class="form">${campo('b-tit', 'O que é (só você vê)', b.titulo, 'text', 'inteiro')}${campo('b-data', 'Data', b.data, 'date')}${campo('b-ini', 'Início', b.hora, 'time')}${campo('b-fim', 'Fim', b.horaFim, 'time')}${chave('b-todo', 'Dia inteiro (bloqueia o expediente)', false)}${area('b-obs', 'Observações', b.obs)}</div><p class="dica-txt" style="margin-top:12px">Compromissos e bloqueios ocupam a agenda e o robô do WhatsApp não oferece esse horário.</p>`,
    `${b.id ? '<button class="btn btn-perigo" id="del">Apagar</button>' : ''}<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-cafe" id="ok"><svg class="ic"><use href="#i-cadeado"/></svg>Salvar</button>`);
  const blv = document.getElementById('bl-virar'); if (blv) blv.onclick = () => formAg({ data: v('b-data') || b.data, hora: v('b-ini') || b.hora });
  document.getElementById('b-todo').onchange = (e) => { const ex = expDia(v('b-data')) || ['08:00', '20:00']; if (e.target.checked) { document.getElementById('b-ini').value = ex[0]; document.getElementById('b-fim').value = ex[1]; } };
  document.getElementById('ok').onclick = async () => { if (!v('b-data')) { toast('Escolha a data'); return; } await salvar('agenda', { id: b.id, tipo: 'bloqueio', status: 'confirmado', titulo: v('b-tit') || 'Compromisso', data: v('b-data'), hora: v('b-ini'), horaFim: v('b-fim'), obs: v('b-obs'), valor: 0, sinal: 0 }); diaSel = v('b-data'); fechar(); toast('Horário bloqueado'); };
  const del = document.getElementById('del'); if (del) del.onclick = () => confirmar('Apagar este compromisso?', () => apagar('agenda', b.id));
}
function telaEspera() {
  const lst = D.agenda.filter((a) => a.tipo === 'espera').sort((p, q) => (p.data || '9').localeCompare(q.data || '9'));
  abrir('Lista de espera', `<p class="dica-txt">Clientes que querem um horário que ainda não está livre. Quando abrir uma vaga, toque em Agendar.</p><div class="lista">${lst.map((a) => { const c = cliente(a.clienteId); return `<div class="item"><div class="av">${esc(inicial(c.nome))}</div><div><b>${esc(c.nome)}</b><p>${esc(a.servico || 'Serviço a definir')}${a.data ? ' · quer ' + dataBR(a.data) : ''}${a.obs ? ' · ' + esc(a.obs) : ''}</p></div><div style="display:flex;gap:6px"><button class="btn btn-leve btn-sm" data-agendar-espera="${esc(a.id)}">Agendar</button><button class="btn btn-leve btn-sm" data-ver-espera="${esc(a.id)}" aria-label="Editar"><svg class="ic"><use href="#i-editar"/></svg></button></div></div>`; }).join('') || vazio('lista', 'Lista de espera vazia.')}</div>`,
    `<button class="btn btn-linha" data-fechar>Fechar</button><button class="btn btn-ouro" id="esp-novo"><svg class="ic"><use href="#i-mais"/></svg>Adicionar</button>`);
  document.getElementById('esp-novo').onclick = () => formEspera();
}
function formEspera(e) {
  e = Object.assign({ tipo: 'espera', status: 'pendente', clienteId: '' }, e || {});
  abrir(e.id ? 'Editar espera' : 'Adicionar à lista de espera', `<div class="form">${sel('f-cli', 'Cliente', e.clienteId, opcoesClientesNova(), 'inteiro')}${blocoClienteNova}${sel('e-serv', 'Serviço', e.servico || '', [['', 'A definir'], ...servOrd().map((s) => [s.nome, s.nome])])}${campo('e-data', 'Data desejada (opcional)', e.data || '', 'date')}${area('e-obs', 'Observações (período, horário preferido)', e.obs)}</div>`,
    `${e.id ? '<button class="btn btn-perigo" id="del">Remover</button>' : ''}<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok">Salvar</button>`);
  ligaClienteNova();
  document.getElementById('ok').onclick = async () => { const cid = await clienteDoForm(); if (cid === null) return; if (!cid) { toast('Escolha a cliente'); return; } await salvar('agenda', { id: e.id, tipo: 'espera', status: 'pendente', clienteId: cid, servico: v('e-serv'), data: v('e-data') || null, obs: v('e-obs'), valor: 0, sinal: 0 }); toast('Salvo na lista de espera'); telaEspera(); };
  const del = document.getElementById('del'); if (del) del.onclick = () => confirmar('Remover da lista de espera?', () => apagar('agenda', e.id));
}
let mesAg = { mes: hojeISO().slice(0, 7), lista: false };
function verMes() {
  const [a, m] = mesAg.mes.split('-').map(Number); const ini = new Date(a, m - 1, 1); const off = ini.getDay(); const nd = new Date(a, m, 0).getDate();
  let cel = dias.map((d) => `<span class="dsem">${d}</span>`).join('');
  for (let i = 0; i < off; i++) cel += '<span></span>';
  const doMes = D.agenda.filter((x) => (x.data || '').startsWith(mesAg.mes) && x.tipo !== 'espera' && x.status !== 'cancelado');
  for (let d = 1; d <= nd; d++) {
    const iso = `${mesAg.mes}-${String(d).padStart(2, '0')}`; const ex = expDia(iso);
    const n = doMes.filter((x) => x.data === iso && ehAt(x)).length, nb = doMes.filter((x) => x.data === iso && x.tipo === 'bloqueio').length;
    const p = ex ? Math.min(1, ocupadoMin(iso) / (minutos(ex[1]) - minutos(ex[0]))) : 0;
    cel += `<button class="anel ${iso === hojeISO() ? 'hoje' : ''} ${ex ? '' : 'fech'}" data-dia-mes="${iso}" aria-label="${d}: ${n} atendimentos"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" class="a-f"/><circle cx="22" cy="22" r="18" class="a-o" stroke-dasharray="${(p * 113.1).toFixed(1)} 113.1" transform="rotate(-90 22 22)"/></svg><b>${d}</b>${nb ? `<i class="cz">${nb}</i>` : ''}${n ? `<i>${n}</i>` : ''}</button>`;
  }
  const listaHTML = () => { const ds = [...new Set(doMes.map((x) => x.data))].sort(); return ds.map((d) => `<h4 class="mes-dia">${esc(diaLongo(d))}</h4>` + doMes.filter((x) => x.data === d).sort((p, q) => (p.hora || '').localeCompare(q.hora || '')).map((x) => `<button class="item" data-ir-ag="${esc(x.id)}" style="text-align:left;width:100%"><div class="hora">${esc(x.hora || '--')}</div><div><b>${esc(x.tipo === 'bloqueio' ? x.titulo : cliente(x.clienteId).nome)}</b><p>${esc(x.tipo === 'bloqueio' ? 'Compromisso' : x.servico || '')}</p></div></button>`).join('')).join('') || vazio('agenda', 'Nada marcado neste mês.'); };
  abrir(`<span style="text-transform:capitalize">${meses[m - 1]} ${a}</span>`, `<div class="mes-cab"><button class="btn btn-leve btn-sm" data-mes-nav="-1" aria-label="Mês anterior"><svg class="ic"><use href="#i-esq"/></svg></button><div class="pilulas"><button class="pilula" data-mes-lista="0" aria-pressed="${!mesAg.lista}">Ocupação</button><button class="pilula" data-mes-lista="1" aria-pressed="${mesAg.lista}">Lista</button></div><button class="btn btn-leve btn-sm" data-mes-nav="1" aria-label="Próximo mês"><svg class="ic"><use href="#i-dir"/></svg></button></div>
    ${mesAg.lista ? `<div class="lista">${listaHTML()}</div>` : `<div class="mes-g">${cel}</div><p class="dica-txt" style="margin-top:12px">O círculo mostra quanto do expediente já está ocupado. O número dourado são os atendimentos e o cinza, os compromissos. Ajuste o expediente no ícone do relógio.</p>`}`);
}
function buscarAg() {
  abrir('Buscar na agenda', `<label class="busca"><svg class="ic"><use href="#i-busca"/></svg><input id="ag-busca" placeholder="Nome da cliente, serviço ou compromisso" autocomplete="off"></label><div class="lista" id="ag-res" style="margin-top:12px"></div>`);
  const inp = document.getElementById('ag-busca'), res = document.getElementById('ag-res');
  const roda = () => { const q = inp.value.trim().toLowerCase(); if (q.length < 2) { res.innerHTML = '<p class="dica-txt">Digite pelo menos 2 letras.</p>'; return; }
    const lst = D.agenda.filter((a) => ((a.tipo === 'bloqueio' ? a.titulo : cliente(a.clienteId).nome) + ' ' + (a.servico || '') + ' ' + (a.obs || '')).toLowerCase().includes(q)).sort((p, r) => (r.data || '').localeCompare(p.data || '')).slice(0, 60);
    res.innerHTML = lst.map((a) => `<button class="item" data-ir-ag="${esc(a.id)}" style="text-align:left;width:100%"><div class="hora">${esc(a.hora || '--')}<small>${esc(dataBR(a.data).slice(0, 5) || 'espera')}</small></div><div><b>${esc(a.tipo === 'bloqueio' ? a.titulo : cliente(a.clienteId).nome)}</b><p>${esc(a.servico || (a.tipo === 'bloqueio' ? 'Compromisso' : ''))} ${a.data ? '· ' + dataBR(a.data) : ''}</p></div></button>`).join('') || vazio('busca', 'Nada encontrado.'); };
  inp.addEventListener('input', roda); roda(); setTimeout(() => inp.focus(), 80);
}
function aniversariantes(diasN) {
  const h = hojeISO(), out = [];
  for (let i = 0; i < diasN; i++) { const d = maisDias(h, i); const md = d.slice(5); D.clientes.filter((c) => c.aniversario === md).forEach((c) => out.push({ c, d, i })); }
  return out;
}
function verAniversariantes() {
  const lst = aniversariantes(14), h = hojeISO();
  abrir('Aniversariantes', `<p class="dica-txt">Aniversariantes dos próximos 14 dias.</p><div class="lista">${lst.map(({ c, d, i }) => { const prox = ats().filter((a) => a.clienteId === c.id && a.data >= h && a.status !== 'cancelado').sort((p, q) => (p.data + p.hora).localeCompare(q.data + q.hora))[0]; return `<div class="item"><div class="av"><svg class="ic"><use href="#i-bolo"/></svg></div><div><b>${esc(c.nome)}</b><p>${i === 0 ? '<span style="color:var(--verde);font-weight:700">É hoje!</span>' : esc(new Date(d + 'T12:00').getDate() + ' de ' + meses[new Date(d + 'T12:00').getMonth()])}${prox ? ` · próximo atendimento ${dataBR(prox.data)} às ${esc(prox.hora)}` : ' · sem atendimento futuro'}</p></div><button class="btn btn-leve btn-sm" data-parabens="${esc(c.id)}"><svg class="ic"><use href="#i-whats"/></svg>Parabéns</button></div>`; }).join('') || vazio('bolo', 'Nenhum aniversário nos próximos 14 dias.')}</div>`);
}
function verLembretes(dia) {
  dia = dia || diaSel;
  const lst = D.agenda.filter((a) => a.data === dia && ehAt(a) && a.status !== 'cancelado').sort((p, q) => (p.hora || '').localeCompare(q.hora || ''));
  const m = msgPorTitulo('lembrete');
  abrir('Lembretes de ' + diaLongo(dia), `<p class="dica-txt">Toque em Enviar em cada cliente: o WhatsApp abre com a mensagem "${esc(m ? m.titulo : 'Lembrete')}" pronta. Os já enviados ficam marcados.</p><div class="lista">${lst.map((a) => { const c = cliente(a.clienteId); const ok = enviadosHoje.has(a.id); return `<div class="item"><div class="hora">${esc(a.hora || '--')}</div><div><b>${esc(c.nome)}</b><p>${esc(a.servico || '')}${soDig(c.telefone) ? '' : ' · <span style="color:var(--verm)">sem WhatsApp</span>'}</p></div><button class="btn ${ok ? 'btn-leve' : 'btn-ouro'} btn-sm" data-lembrar="${esc(a.id)}" ${soDig(c.telefone) ? '' : 'disabled'}>${ok ? '✓ Enviado' : 'Enviar'}</button></div>`; }).join('') || vazio('agenda', 'Nenhum atendimento neste dia.')}</div>`,
    `<button class="btn btn-leve" id="lb-equipe"><svg class="ic"><use href="#i-clientes"/></svg>Agenda para a equipe</button><button class="btn btn-linha" id="lb-amanha">Ver amanhã</button><button class="btn btn-cafe" data-fechar>Fechar</button>`);
  document.getElementById('lb-equipe').onclick = () => agendaEquipe(dia, lst);
  document.getElementById('lb-amanha').onclick = () => verLembretes(maisDias(dia, 1));
  verLembretes.dia = dia;
}
function agendaEquipe(dia, lst) {
  const eq = equipe();
  const linhasDe = (nome) => lst.filter((a) => profsDe(a).includes(nome)).map((a) => `${a.hora || '--:--'}${a.horaFim ? '-' + a.horaFim : ''} · ${cliente(a.clienteId).nome} · ${a.servico || 'Atendimento'}${profsDe(a).length > 1 ? ' (com ' + juntaNomes(profsDe(a).filter((n) => n !== nome)) + ')' : ''}`);
  abrir2('Agenda para a equipe', `<p class="dica-txt">Manda para cada profissional os atendimentos dela em ${esc(diaLongo(dia))}.</p><div class="lista">${eq.map((p) => { const l = linhasDe(p.nome); return `<div class="item"><div class="av">${esc(inicial(p.nome))}</div><div><b>${esc(p.nome)}</b><p>${l.length} atendimento${l.length === 1 ? '' : 's'}${soDig(p.telefone) ? '' : ' · sem WhatsApp'}</p></div><button class="btn btn-leve btn-sm" data-eq-env="${esc(p.nome)}" ${l.length && soDig(p.telefone) ? '' : 'disabled'}><svg class="ic"><use href="#i-whats"/></svg>Enviar</button></div>`; }).join('')}</div>`,
    `<button class="btn btn-linha" id="eq-edit">Editar equipe</button><button class="btn btn-cafe" data-fechar2>Fechar</button>`);
  document.getElementById('eq-edit').onclick = () => formEquipe(() => agendaEquipe(dia, lst));
  modal2.querySelectorAll('[data-eq-env]').forEach((b) => { b.onclick = () => { const p = eq.find((x) => x.nome === b.dataset.eqEnv); abreLink(zap(p.telefone, `Oi, ${p.nome}! Sua agenda de ${diaLongo(dia)}:\n\n` + linhasDe(p.nome).join('\n') + '\n\nEstúdio Thalita Gabriela')); }; });
}
function formExpediente() {
  const e = expediente();
  abrir('Expediente', `<p class="dica-txt">Os horários de atendimento de cada dia. Eles definem a agenda, a ocupação do mês e os horários que o robô pode oferecer.</p><div class="exp-g">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<div class="exp-l"><label class="chave"><input type="checkbox" id="ex-on-${d}" ${e[d] ? 'checked' : ''}>${['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][d]}</label><input type="time" id="ex-i-${d}" value="${e[d] ? e[d][0] : '09:00'}" aria-label="Início"><span>às</span><input type="time" id="ex-f-${d}" value="${e[d] ? e[d][1] : '18:00'}" aria-label="Fim"></div>`).join('')}</div>`,
    `<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok">Salvar</button>`);
  document.getElementById('ok').onclick = async () => { const n = {}; for (let d = 0; d < 7; d++) n[d] = marcado('ex-on-' + d) ? [v('ex-i-' + d), v('ex-f-' + d)] : null; await salvarConfig('atelie', Object.assign({}, D.config, { expediente: n })); fechar(); toast('Expediente salvo'); };
}
async function pdfAgenda() {
  const p = novoPdf(); if (!p) return;
  const sem = semanaDe(diaSel);
  const lst = D.agenda.filter((a) => sem.includes(a.data) && a.tipo !== 'espera' && a.status !== 'cancelado').sort((x, y) => (x.data + x.hora).localeCompare(y.data + y.hora));
  await cabecalho(p, 'Agenda da semana', dataBR(sem[0]) + ' a ' + dataBR(sem[6]));
  await tabelaPdf(p, 70, [{ t: 'Dia', x: 17 }, { t: 'Hora', x: 46 }, { t: 'Cliente', x: 66, w: 52 }, { t: 'Serviço', x: 120, w: 46 }, { t: 'Valor', x: 193, a: 'right' }], lst.map((a) => [diaLongo(a.data), (a.hora || '') + '-' + fimDe(a), a.tipo === 'bloqueio' ? '(compromisso) ' + (a.titulo || '') : cliente(a.clienteId).nome, a.servico || '', a.tipo === 'bloqueio' ? '' : brl(a.valor)]), 'Agenda da semana');
  rodapePdf(p);
  await baixar('Agenda ' + dataBR(sem[0]).replace(/\//g, '-') + '.pdf', p.output('blob'));
}

/* ---------- agenda no iPhone e no Google ---------- */
const linkCal = (tok) => location.origin + '/calendario/' + tok + '.ics';
function novoToken() { const b = crypto.getRandomValues(new Uint8Array(24)); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
async function formCalendario(trocar) {
  let tok = D.config.ics_token;
  if (!tok || trocar) { tok = novoToken(); try { await salvarConfig('atelie', Object.assign({}, D.config, { ics_token: tok })); } catch (e) { return; } }
  const url = linkCal(tok), webcal = url.replace(/^https?:/, 'webcal:');
  const google = 'https://calendar.google.com/calendar/render?cid=' + encodeURIComponent(webcal);
  abrir('Agenda no iPhone e no Google', `<p class="dica-txt">Tudo o que for marcado aqui aparece sozinho no Calendário do iPhone e no Google Agenda, com alerta 1 hora antes. Faça só uma vez em cada celular.</p>
    <div class="lista-op" style="margin-top:12px">
      <a class="btn-op" href="${esc(webcal)}"><svg class="ic"><use href="#i-agenda"/></svg><span><b>Adicionar no Calendário do iPhone</b><small>Abre o Calendário e pergunta se quer assinar. Toque em Assinar.</small></span></a>
      <a class="btn-op" href="${esc(google)}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-agenda"/></svg><span><b>Adicionar no Google Agenda</b><small>Abre o Google Agenda já com a agenda do estúdio para adicionar.</small></span></a>
      <button id="cal-copiar"><svg class="ic"><use href="#i-doc"/></svg><span><b>Copiar o link</b><small>Para colar à mão em outro aplicativo de agenda.</small></span></button>
    </div>
    <details class="como"><summary>iPhone: atualizar mais rápido</summary><ol><li>Ajustes → Apps → Calendário → Contas.</li><li>Toque em <b>Buscar</b> (Obter Novos Dados) e escolha <b>A cada 15 minutos</b>.</li></ol></details>
    <details class="como"><summary>Google Agenda: quanto demora</summary><p>O Google atualiza agendas assinadas sozinho, mas pode levar algumas horas. Para aparecer na hora, use o botão "Google Agenda" dentro do atendimento.</p></details>
    <p class="dica-txt" style="margin-top:12px">Esse link é secreto: quem tiver ele vê os horários e nomes das clientes. Se ele vazar, toque em "Trocar link" e assine de novo.</p>`,
    `<button class="btn btn-perigo" id="cal-trocar">Trocar link</button><button class="btn btn-cafe" data-fechar>Fechar</button>`);
  document.getElementById('cal-copiar').onclick = async () => { try { await navigator.clipboard.writeText(url); toast('Link copiado'); } catch (e) { prompt('Copie o link:', url); } };
  document.getElementById('cal-trocar').onclick = () => confirmarAcao('Trocar o link? As agendas já assinadas param de atualizar e precisam ser assinadas de novo.', 'Trocar', () => formCalendario(true));
}
function confirmarAcao(texto, rotulo, acao) { abrir2('Confirmar', `<p>${texto}</p>`, `<button class="btn btn-linha" data-fechar2>Cancelar</button><button class="btn btn-perigo" id="ca-sim">${rotulo}</button>`); document.getElementById('ca-sim').onclick = () => { fechar2(); acao(); }; }
function googleEvento(a) {
  const c = cliente(a.clienteId), d = (a.data || '').replace(/-/g, ''), h = (x) => (x || '').replace(':', '') + '00';
  const datas = a.hora ? `${d}T${h(a.hora)}/${d}T${h(fimDe(a))}` : `${d}/${d}`;
  const det = [c.telefone ? 'WhatsApp: ' + c.telefone : '', 'Valor: ' + brl(a.valor) + (a.sinal ? ' · entrada ' + brl(a.sinal) : ''), a.obs || ''].filter(Boolean).join('\n');
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(c.nome + ' · ' + (a.servico || 'Atendimento')) + '&dates=' + datas + '&ctz=America/Sao_Paulo&details=' + encodeURIComponent(det) + '&location=' + encodeURIComponent(a.local && a.local !== 'Estúdio' ? a.local : contato().end);
}

/* ---------- mensagens pré-definidas ---------- */
const VARS = [['cliente', 'Primeiro nome'], ['nome_completo', 'Nome completo'], ['servico', 'Serviço'], ['data', 'Data'], ['hora', 'Hora'], ['data_horario', 'Data e hora'], ['valor', 'Valor'], ['sinal', 'Sinal'], ['restante', 'Falta pagar'], ['pix', 'Pix'], ['endereco', 'Endereço'], ['site', 'Site'], ['instagram', 'Instagram'], ['avaliar', 'Link de avaliação'], ['profissionais', 'Profissionais']];
const msgOrd = () => D.mensagens.slice().sort((a, b) => (a.ordem || 0) - (b.ordem || 0) || (a.titulo || '').localeCompare(b.titulo || ''));
const msgPorTitulo = (t) => { t = String(t).toLowerCase(); return msgOrd().find((m) => (m.titulo || '').toLowerCase() === t) || msgOrd().find((m) => (m.titulo || '').toLowerCase().includes(t)); };
function preencher(txt, ctx) {
  ctx = ctx || {}; const c = ctx.cliente || {}, a = ctx.ag || {}, k = contato();
  const mp = { cliente: (c.nome || '').split(' ')[0], nome_completo: c.nome || '', servico: a.servico || '', data: a.data ? dataBR(a.data) : '', hora: a.hora || '', data_horario: a.data ? `para ${diaLongo(a.data)}${a.hora ? ', às ' + a.hora : ''}` : '', valor: a.valor ? brl(a.valor) : '', sinal: a.sinal ? brl(a.sinal) : '', restante: brl(ctx.restante != null ? ctx.restante : restante(a)), pix: D.config.pix || '(chave Pix)', endereco: k.end, site: k.url, instagram: '@' + k.ig, avaliar: AVALIAR_URL, profissionais: juntaNomes(profsDe(a).length ? profsDe(a) : [equipe()[0].nome]) };
  return String(txt || '').replace(/#\{(\w+)\}/g, (s, n) => (n in mp ? mp[n] : s));
}
function telaMensagens() {
  const q = (filtro.msg || '').toLowerCase();
  const lst = msgOrd().filter((m) => !q || (m.titulo + ' ' + m.texto).toLowerCase().includes(q));
  const ex = { cliente: D.clientes[0] || { nome: 'Maria Souza' }, ag: { servico: 'Maquiagem social', data: maisDias(hojeISO(), 1), hora: '14:00', valor: 180, sinal: 50 } };
  return bannerDemo() + topo('Mensagens pré-definidas', 'Textos prontos para mandar no WhatsApp, com links e arquivos', `<button class="btn btn-ouro" data-nova-msg><svg class="ic"><use href="#i-mais"/></svg>Nova mensagem</button>`) +
  (v2 ? '' : `<div class="demo">Falta aplicar a atualização do banco (migração 02) para salvar mensagens. Por enquanto elas não ficam gravadas.</div>`) +
  `<div class="ferr"><label class="busca"><svg class="ic"><use href="#i-busca"/></svg><input id="busca-msg" placeholder="Buscar por nome..." value="${esc(filtro.msg || '')}" aria-label="Buscar mensagens"></label></div>
  <div class="msgs">${lst.map((m) => `<article class="msg-c"><button class="msg-t" data-ed-msg="${esc(m.id)}"><b>${esc(m.titulo)}</b><p>${esc(preencher(m.texto, ex)).slice(0, 220)}</p>${m.anexoNome ? `<span class="selo"><svg class="ic"><use href="#i-anexo"/></svg>${esc(m.anexoNome)}</span>` : ''}</button><div class="msg-a"><button class="btn btn-leve btn-sm" data-enviar-msg="${esc(m.id)}"><svg class="ic"><use href="#i-whats"/></svg>Enviar para…</button><button class="btn btn-leve btn-sm" data-ed-msg="${esc(m.id)}"><svg class="ic"><use href="#i-editar"/></svg>Editar</button></div></article>`).join('') || `<div class="cartao">${vazio('doc', 'Nenhuma mensagem ainda.')}</div>`}</div>`;
}
function formMensagem(m) {
  m = Object.assign({ titulo: '', texto: '', ordem: D.mensagens.length + 1 }, m || {});
  let anexo = { url: m.anexoUrl || '', nome: m.anexoNome || '', caminho: m.anexoCaminho || '' };
  const ex = { cliente: D.clientes[0] || { nome: 'Maria Souza' }, ag: { servico: 'Maquiagem social', data: maisDias(hojeISO(), 1), hora: '14:00', valor: 180, sinal: 50 } };
  abrir(m.id ? 'Editar mensagem' : 'Nova mensagem', `<div class="form">${campo('m-tit', 'Nome da mensagem', m.titulo, 'text', 'inteiro')}
    <div class="campo inteiro"><label for="m-txt">Texto</label><textarea id="m-txt" style="min-height:180px">${esc(m.texto)}</textarea><div class="var-chips">${VARS.map(([k, n]) => `<button type="button" data-var="${k}" title="Insere #{${k}}">${n}</button>`).join('')}</div><small class="dica-txt" style="display:block;margin-top:8px">Toque num botão para colocar o dado da cliente no texto. Links (site, Instagram, Pix, formulários) podem ser colados direto no texto.</small></div>
    <div class="campo inteiro"><label>Arquivo junto (PDF ou imagem, até 10 MB)</label><div class="anexo-box" id="anexo-box"></div></div>
    <div class="campo inteiro"><label>Como a cliente vai receber</label><div class="previa-msg" id="m-prev"></div></div>
    ${campo('m-ord', 'Posição na lista', m.ordem, 'number')}</div>`,
    `${m.id ? '<button class="btn btn-perigo" id="del">Apagar</button>' : ''}<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok"><svg class="ic"><use href="#i-check"/></svg>Salvar</button>`);
  const txt = document.getElementById('m-txt'), prev = document.getElementById('m-prev'), box = document.getElementById('anexo-box');
  const atualiza = () => { prev.textContent = preencher(txt.value, ex) + (anexo.url ? '\n\n📎 ' + anexo.nome + ': ' + anexo.url : ''); };
  const desenhaAnexo = () => { box.innerHTML = anexo.url ? `<span class="selo"><svg class="ic"><use href="#i-anexo"/></svg>${esc(anexo.nome)}</span><button type="button" class="btn btn-leve btn-sm" id="anx-rm">Tirar arquivo</button>` : `<label class="btn btn-leve btn-sm enviar-ft"><svg class="ic"><use href="#i-anexo"/></svg>Escolher arquivo<input type="file" id="anx-up" accept="application/pdf,image/*"></label>`;
    const rm = document.getElementById('anx-rm'); if (rm) rm.onclick = () => { anexo = { url: '', nome: '', caminho: '' }; desenhaAnexo(); atualiza(); };
    const up = document.getElementById('anx-up'); if (up) up.onchange = async () => { const f = up.files[0]; if (!f) return; if (f.size > 10 * 1024 * 1024) { toast('Arquivo maior que 10 MB'); return; } box.innerHTML = '<span class="dica-txt">Enviando…</span>'; try { anexo = await enviarAnexo(f); } catch (e) { toast('Não consegui enviar o arquivo'); } desenhaAnexo(); atualiza(); }; };
  desenhaAnexo(); atualiza(); txt.addEventListener('input', atualiza);
  modal.querySelectorAll('[data-var]').forEach((b) => { b.onclick = () => { const s = txt.selectionStart ?? txt.value.length, e = txt.selectionEnd ?? s; const ins = '#{' + b.dataset.var + '}'; txt.value = txt.value.slice(0, s) + ins + txt.value.slice(e); txt.focus(); txt.setSelectionRange(s + ins.length, s + ins.length); atualiza(); }; });
  document.getElementById('ok').onclick = async () => { if (!v('m-tit').trim()) { toast('Dê um nome para a mensagem'); return; } if (!v2) { toast('Aplique a atualização do banco primeiro'); return; } await salvar('mensagens', { id: m.id, titulo: v('m-tit').trim(), texto: txt.value, anexoUrl: anexo.url || null, anexoNome: anexo.nome || null, anexoCaminho: anexo.caminho || null, ordem: Number(v('m-ord')) || 0 }); fechar(); toast('Mensagem salva'); };
  const del = document.getElementById('del'); if (del) del.onclick = () => confirmar('Apagar a mensagem ' + esc(m.titulo) + '?', async () => { if (!demo && m.anexoCaminho) await sb.storage.from('anexos').remove([m.anexoCaminho]); await apagar('mensagens', m.id); });
}
async function enviarAnexo(f) {
  const nome = (f.name || 'arquivo').replace(/[^\w.\-]+/g, '-').slice(-60);
  if (demo) return { url: URL.createObjectURL(f), nome: f.name, caminho: '' };
  const caminho = uid() + '-' + nome;
  const { error } = await sb.storage.from('anexos').upload(caminho, f, { contentType: f.type || 'application/octet-stream', cacheControl: '31536000' });
  if (error) throw error;
  return { url: sb.storage.from('anexos').getPublicUrl(caminho).data.publicUrl, nome: f.name, caminho };
}
function abrir2(titulo, corpo, rodape) { modal2.innerHTML = `<header><h3 id="m2-titulo">${titulo}</h3><button data-fechar2 aria-label="Fechar"><svg class="ic"><use href="#i-x"/></svg></button></header><div class="corpo">${corpo}</div>${rodape ? `<footer>${rodape}</footer>` : ''}`; fundo2.classList.add('aberto'); modal2.onclick = (e) => { if (e.target.closest('[data-fechar2]')) fechar2(); }; }
function fechar2() { fundo2.classList.remove('aberto'); }
function escolherCliente(cb) {
  abrir2('Para quem?', `<label class="busca"><svg class="ic"><use href="#i-busca"/></svg><input id="ec-q" placeholder="Nome da cliente" autocomplete="off"></label><div class="lista" id="ec-l" style="margin-top:10px"></div>`);
  const q = document.getElementById('ec-q'), l = document.getElementById('ec-l');
  const roda = () => { const t = q.value.trim().toLowerCase(); l.innerHTML = D.clientes.filter((c) => soDig(c.telefone) && (!t || (c.nome || '').toLowerCase().includes(t))).sort((a, b) => (a.nome || '').localeCompare(b.nome || '')).slice(0, 80).map((c) => `<button class="item" data-ec="${esc(c.id)}" style="text-align:left;width:100%"><div class="av">${esc(inicial(c.nome))}</div><div><b>${esc(c.nome)}</b><p>${esc(c.telefone)}</p></div></button>`).join('') || vazio('clientes', 'Nenhuma cliente com WhatsApp.'); l.querySelectorAll('[data-ec]').forEach((b) => { b.onclick = () => { fechar2(); cb(D.clientes.find((c) => c.id === b.dataset.ec)); }; }); };
  q.addEventListener('input', roda); roda(); setTimeout(() => q.focus(), 80);
}
function proxAgDe(c) { const h = hojeISO(); return ats().filter((a) => a.clienteId === c.id && a.data >= h && a.status !== 'cancelado').sort((p, q) => (p.data + p.hora).localeCompare(q.data + q.hora))[0] || ats().filter((a) => a.clienteId === c.id).sort((p, q) => (q.data || '').localeCompare(p.data || ''))[0]; }
function enviarMsg(ctx) {
  const lst = msgOrd();
  abrir2('Mensagem para ' + esc((ctx.cliente.nome || '').split(' ')[0]), `<div class="lista-op">${lst.map((m) => `<button data-pm="${esc(m.id)}"><svg class="ic"><use href="#i-doc"/></svg><span><b>${esc(m.titulo)}</b><small>${esc(preencher(m.texto, ctx)).slice(0, 90)}…</small></span></button>`).join('')}<button data-pm=""><svg class="ic"><use href="#i-editar"/></svg><span><b>Mensagem em branco</b></span></button></div>`);
  modal2.querySelectorAll('[data-pm]').forEach((b) => { b.onclick = () => { const m = D.mensagens.find((x) => x.id === b.dataset.pm); compor(ctx, m ? m.texto : '', m); }; });
}
function compor(ctx, texto, m) {
  const c = ctx.cliente; const anexo = m && m.anexoUrl ? { url: m.anexoUrl, nome: m.anexoNome } : null;
  const podeArquivo = anexo && navigator.canShare;
  abrir2('Mensagem para ' + esc((c.nome || '').split(' ')[0]), `<div class="campo"><label for="cmp-txt">Você pode ajustar antes de enviar</label><textarea id="cmp-txt" style="min-height:200px">${esc(preencher(texto, ctx))}</textarea></div>${anexo ? `<p class="dica-txt" style="margin-top:10px"><svg class="ic" style="width:16px;height:16px;vertical-align:-3px"><use href="#i-anexo"/></svg> ${esc(anexo.nome)}: vai como link no WhatsApp${podeArquivo ? ', ou como arquivo pelo botão Compartilhar' : ''}.</p>` : ''}`,
    `<button class="btn btn-leve" id="cmp-copiar">Copiar</button>${podeArquivo ? '<button class="btn btn-linha" id="cmp-arq"><svg class="ic"><use href="#i-anexo"/></svg>Compartilhar com arquivo</button>' : ''}<button class="btn btn-ouro" id="cmp-zap"><svg class="ic"><use href="#i-whats"/></svg>Abrir no WhatsApp</button>`);
  const t = () => document.getElementById('cmp-txt').value;
  document.getElementById('cmp-zap').onclick = () => { abreLink(zap(c.telefone, t() + (anexo ? '\n\n📎 ' + anexo.nome + ': ' + anexo.url : ''))); fechar2(); if (ctx.ag && ctx.ag.id) { enviadosHoje.add(ctx.ag.id); } };
  document.getElementById('cmp-copiar').onclick = async () => { try { await navigator.clipboard.writeText(t()); toast('Texto copiado'); } catch (e) { toast('Não consegui copiar'); } };
  const arq = document.getElementById('cmp-arq'); if (arq) arq.onclick = async () => { try { const r = await fetch(anexo.url); const b = await r.blob(); const f = new File([b], anexo.nome, { type: b.type }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: t() }); fechar2(); } else toast('Este aparelho não compartilha arquivos daqui'); } catch (e) { if (e.name !== 'AbortError') toast('Não consegui compartilhar'); } };
}

/* ---------- cobranças ---------- */
function telaCobrancas() {
  const devs = ats().filter((a) => a.status === 'realizado' && restante(a) > 0);
  const porCli = new Map(); devs.forEach((a) => { const k = a.clienteId || '-'; if (!porCli.has(k)) porCli.set(k, []); porCli.get(k).push(a); });
  const grupos = [...porCli.entries()].map(([k, l]) => ({ c: cliente(k), id: k, l: l.sort((p, q) => (q.data || '').localeCompare(p.data || '')), tot: l.reduce((s, a) => s + restante(a), 0) })).sort((p, q) => q.tot - p.tot);
  const total = grupos.reduce((s, g) => s + g.tot, 0);
  const q = (filtro.cob || '').toLowerCase();
  return bannerDemo() + topo('Cobranças', `${grupos.length} cliente${grupos.length === 1 ? '' : 's'} devendo · total ${brl(total)}`, '') +
  `<div class="ferr"><label class="busca"><svg class="ic"><use href="#i-busca"/></svg><input id="busca-cob" placeholder="Buscar por nome da cliente..." value="${esc(filtro.cob || '')}" aria-label="Buscar cobranças"></label></div>
  <p class="dica-txt">Aparecem aqui os atendimentos concluídos em que a cliente pagou menos que o valor. Use "Concluir" ou "Registrar pagamento" no atendimento para atualizar.</p>
  <div class="grade">${grupos.filter((g) => !q || (g.c.nome || '').toLowerCase().includes(q)).map((g) => `<div class="cartao cob"><div class="cob-cab"><b>${esc(g.c.nome)}</b><span>Devendo: <strong>${brl(g.tot)}</strong></span><button class="btn btn-leve btn-sm" data-cobrar="${esc(g.id)}"><svg class="ic"><use href="#i-whats"/></svg>Cobrar</button></div>${g.l.map((a) => `<div class="mov"><span class="sinal s">!</span><div><b>${esc(a.servico || 'Atendimento')}</b><p>${esc(dataBR(a.data))} ${esc(a.hora || '')} · total ${brl(a.valor)} · pago ${brl(pagoDe(a))}</p></div><strong style="color:var(--verm)">${brl(restante(a))}</strong><button class="btn btn-leve btn-sm" data-receber="${esc(a.id)}">Recebi</button></div>`).join('')}</div>`).join('') || `<div class="cartao">${vazio('dinheiro', 'Ninguém devendo. Tudo em dia!')}</div>`}</div>`;
}

/* ---------- importar contatos e planilhas ---------- */
const normTxt = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const chaveTel = (t) => soDig(t).slice(-8);
function telBR(t) { let d = soDig(t); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('55') && d.length >= 12) d = d.slice(2); if (d.length === 10 || d.length === 11) return foneBR(d); if (d.length === 8 || d.length === 9) return foneBR('31' + d); return t ? String(t).trim() : ''; }
function qpDecode(s) { try { const bytes = []; s = s.replace(/=\r?\n/g, ''); for (let i = 0; i < s.length; i++) { if (s[i] === '=' && /^[0-9A-F]{2}$/i.test(s.substr(i + 1, 2))) { bytes.push(parseInt(s.substr(i + 1, 2), 16)); i += 2; } else bytes.push(s.charCodeAt(i)); } return new TextDecoder().decode(new Uint8Array(bytes)); } catch (e) { return s; } }
function parseVcf(txt) {
  txt = txt.replace(/\r\n/g, '\n').replace(/=\n/g, '=\n').replace(/\n[ \t]/g, '');
  const out = [];
  txt.split(/BEGIN:VCARD/i).slice(1).forEach((bloco) => {
    const c = { nome: '', telefone: '', aniversario: '', email: '' }; let n = '', tels = [];
    bloco.split('\n').forEach((ln) => {
      const i = ln.indexOf(':'); if (i < 0) return; let k = ln.slice(0, i), val = ln.slice(i + 1).trim();
      if (/ENCODING=QUOTED-PRINTABLE/i.test(k)) val = qpDecode(val);
      val = val.replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\n/gi, ' ');
      const base = k.split(';')[0].split('.').pop().toUpperCase();
      if (base === 'FN') c.nome = val;
      else if (base === 'N') n = val.split(';').slice(0, 3).reverse().filter(Boolean).join(' ').trim();
      else if (base === 'TEL') tels.push({ v: val, cel: /CELL|MOBILE|IPHONE|WHATSAPP/i.test(k) });
      else if (base === 'BDAY') { const m = /(\d{4}|-{2})-?(\d{2})-?(\d{2})/.exec(val); if (m) c.aniversario = m[2] + '-' + m[3]; }
      else if (base === 'EMAIL' && !c.email) c.email = val;
    });
    if (!c.nome) c.nome = n;
    const t = tels.find((x) => x.cel) || tels[0]; if (t) c.telefone = telBR(t.v);
    if (c.nome || c.telefone) out.push(c);
  });
  return out;
}
function parseCsv(txt) {
  txt = txt.replace(/^﻿/, ''); const prim = txt.split('\n')[0] || '';
  const sepr = (prim.match(/;/g) || []).length > (prim.match(/,/g) || []).length ? ';' : (prim.match(/\t/g) || []).length > (prim.match(/,/g) || []).length ? '\t' : ',';
  const linhas = []; let campo2 = '', linha = [], aspas = false;
  for (let i = 0; i < txt.length; i++) { const ch = txt[i];
    if (aspas) { if (ch === '"') { if (txt[i + 1] === '"') { campo2 += '"'; i++; } else aspas = false; } else campo2 += ch; }
    else if (ch === '"') aspas = true; else if (ch === sepr) { linha.push(campo2); campo2 = ''; } else if (ch === '\n') { linha.push(campo2.replace(/\r$/, '')); linhas.push(linha); linha = []; campo2 = ''; } else campo2 += ch; }
  if (campo2 || linha.length) { linha.push(campo2); linhas.push(linha); }
  return linhas.filter((l) => l.some((x) => String(x).trim()));
}
async function carregaXlsx() { if (window.XLSX) return; await new Promise((ok, er) => { const s = document.createElement('script'); s.src = 'vendor/xlsx.mini.min.js'; s.onload = ok; s.onerror = er; document.head.append(s); }); }
const COLS = { nome: ['nome', 'cliente', 'name', 'nome completo', 'nome do cliente', 'first name', 'given name', 'contato'], sobrenome: ['sobrenome', 'last name', 'family name'], telefone: ['telefone', 'celular', 'whatsapp', 'whats', 'fone', 'phone', 'tel', 'numero', 'telefone 1', 'phone 1 - value', 'mobile phone', 'telefone celular'], aniversario: ['aniversario', 'nascimento', 'data de nascimento', 'birthday', 'niver', 'data nascimento'], instagram: ['instagram', 'insta'], email: ['email', 'e-mail', 'e-mail 1 - value'], obs: ['observacoes', 'observacao', 'obs', 'notas', 'notes', 'anotacoes'], data: ['data', 'dia', 'data do atendimento', 'data agendamento'], hora: ['hora', 'horario', 'inicio', 'hora inicio'], fim: ['fim', 'hora fim', 'termino'], servico: ['servico', 'servicos', 'procedimento', 'servico realizado'], valor: ['valor', 'preco', 'total', 'valor total'], sinal: ['sinal', 'entrada', 'adiantamento'], status: ['status', 'situacao'] };
function mapaCols(cab) { const m = {}; cab.forEach((h, i) => { const n = normTxt(h); for (const k in COLS) { if (m[k] == null && COLS[k].some((c) => n === c || (c.length > 4 && n.startsWith(c)))) m[k] = i; } }); return m; }
function dataPlan(v0) { if (v0 == null || v0 === '') return ''; if (typeof v0 === 'number' && v0 > 20000) { const d = new Date(Math.round((v0 - 25569) * 864e5)); return d.toISOString().slice(0, 10); } const s = String(v0).trim(); let m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/.exec(s); if (m) { const a = m[3].length === 2 ? '20' + m[3] : m[3]; return `${a}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; } m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); if (m) return m[0]; return ''; }
function horaPlan(v0) { if (typeof v0 === 'number' && v0 < 1) return hhmm(Math.round(v0 * 1440)); const m = /(\d{1,2})[:h](\d{2})?/.exec(String(v0 || '')); return m ? m[1].padStart(2, '0') + ':' + (m[2] || '00') : ''; }
const numPlan = (v0) => typeof v0 === 'number' ? v0 : Number(String(v0 || '').replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')) || 0;
async function lerPlanilha(f) {
  let rows;
  if (/\.xlsx?$/i.test(f.name)) { await carregaXlsx(); const wb = window.XLSX.read(await f.arrayBuffer(), { type: 'array' }); rows = window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: '' }); }
  else rows = parseCsv(await f.text());
  let hi = rows.findIndex((r) => { const m = mapaCols(r); return m.nome != null || m.telefone != null; }); if (hi < 0) hi = 0;
  const m = mapaCols(rows[hi]); const dados = rows.slice(hi + 1);
  const temAgenda = m.data != null && (m.servico != null || m.hora != null);
  const pega = (r, k) => (m[k] != null ? r[m[k]] : '');
  const itens = dados.map((r) => ({ nome: [String(pega(r, 'nome') || '').trim(), String(pega(r, 'sobrenome') || '').trim()].filter(Boolean).join(' '), telefone: telBR(pega(r, 'telefone')), aniversario: (dataPlan(pega(r, 'aniversario')) || '').slice(5), instagram: String(pega(r, 'instagram') || ''), obs: String(pega(r, 'obs') || ''),
    ag: temAgenda ? { data: dataPlan(pega(r, 'data')), hora: horaPlan(pega(r, 'hora')), horaFim: horaPlan(pega(r, 'fim')), servico: String(pega(r, 'servico') || ''), valor: numPlan(pega(r, 'valor')), sinal: numPlan(pega(r, 'sinal')), status: /cancel/i.test(pega(r, 'status')) ? 'cancelado' : '' } : null })).filter((x) => x.nome || x.telefone);
  return { itens, temAgenda };
}
function formImportar() {
  const temPicker = 'contacts' in navigator && 'ContactsManager' in window;
  abrir('Importar clientes', `<div class="imp-op">
    <button class="btn btn-ouro" id="imp-pick"><svg class="ic"><use href="#i-clientes"/></svg>Escolher dos contatos do celular</button>
    <label class="btn btn-cafe enviar-ft"><svg class="ic"><use href="#i-tel"/></svg>Arquivo de contatos (.vcf)<input type="file" accept=".vcf,text/vcard,text/x-vcard,text/directory" id="imp-vcf"></label>
    <label class="btn btn-linha enviar-ft"><svg class="ic"><use href="#i-doc"/></svg>Planilha (Excel ou CSV)<input type="file" accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" id="imp-plan"></label></div>
    <details class="como"><summary>iPhone: como tirar todos os contatos</summary><ol><li>Abra o app <b>Contatos</b> e toque em <b>Listas</b> (canto de cima, à esquerda).</li><li>Toque e segure <b>Todos os Contatos</b> e escolha <b>Exportar</b>.</li><li>Salve em <b>Arquivos</b>.</li><li>Volte aqui, toque em <b>Arquivo de contatos (.vcf)</b> e escolha o arquivo.</li></ol><p>No próximo passo você marca quem entra como cliente.</p></details>
    <details class="como"><summary>Android: como tirar os contatos</summary><ol><li>No Chrome do Android, use o botão <b>Escolher dos contatos do celular</b>, se ele aparecer.</li><li>Ou: app <b>Contatos</b> → Configurações → <b>Exportar</b> → salve o arquivo .vcf e escolha aqui.</li></ol></details>
    <details class="como"><summary>Do app Minha Agenda</summary><p>Se a Thalita conseguir uma planilha (Excel ou CSV) de clientes ou de agendamentos do Minha Agenda, escolha em <b>Planilha</b>: o app reconhece as colunas sozinho (nome, telefone, aniversário, data, hora, serviço, valor). Se o Minha Agenda não tiver exportação, peça ao suporte deles uma cópia dos seus dados (pela LGPD, ela tem direito a receber).</p></details>`);
  const pick = document.getElementById('imp-pick');
  if (pick) pick.onclick = async () => {
    if (!temPicker) return ajudaPicker();
    try { const cs = await navigator.contacts.select(['name', 'tel'], { multiple: true }); if (!cs.length) return; previaImport(cs.map((c) => ({ nome: (c.name || []).find(Boolean) || '', telefone: telBR((c.tel || []).find((t) => soDig(t).length >= 10) || (c.tel || [])[0] || '') })).filter((x) => x.nome || x.telefone), false, 'Contatos do celular'); } catch (e) { if (e && e.name !== 'AbortError') toast('Não consegui abrir os contatos'); }
  };
  document.getElementById('imp-vcf').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; previaImport(parseVcf(await f.text()), false, f.name); };
  document.getElementById('imp-plan').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const r = await lerPlanilha(f); previaImport(r.itens, r.temAgenda, f.name); } catch (err) { console.error(err); toast('Não consegui ler a planilha'); } };
}
function ajudaPicker() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  abrir2('Liberar os contatos', ios ? `<p>O iPhone deixa o app abrir a lista de contatos, mas essa opção vem desligada. Faça uma vez só:</p>
    <ol class="passos"><li>Abra <b>Ajustes</b> do iPhone.</li><li>Toque em <b>Apps</b> e depois em <b>Safari</b> (em iPhones mais antigos, <b>Safari</b> fica direto na lista).</li><li>Desça até o fim e toque em <b>Avançado</b>.</li><li>Toque em <b>Sinalizações em Destaque</b> (é a última opção da tela).</li><li>Procure <b>Contact Picker API</b> (a lista é em ordem alfabética, fica na letra C).</li><li>Ligue a chave dela.</li><li>Feche o app do estúdio por completo e abra de novo.</li></ol>
    ${standalone ? '<p class="dica-txt">Se mesmo assim o botão não abrir os contatos, abra o endereço do app pelo Safari (makeupthalita.pages.dev/app) e importe por lá: é só uma vez.</p>' : ''}
    <p class="dica-txt">Outra saída, que traz todos de uma vez: app Contatos → Listas → segure "Todos os Contatos" → Exportar → Salvar em Arquivos, e escolha o arquivo em "Arquivo de contatos (.vcf)".</p>`
    : `<p>Este navegador não abre a lista de contatos. No Android, use o <b>Google Chrome</b>. Ou exporte os contatos em arquivo (.vcf) e escolha em "Arquivo de contatos".</p>`, `<button class="btn btn-ouro" data-fechar2>Entendi</button>`);
}
function previaImport(itens, temAgenda, fonte) {
  const existentes = new Map(D.clientes.filter((c) => chaveTel(c.telefone)).map((c) => [chaveTel(c.telefone), c]));
  const porNome = new Map(D.clientes.map((c) => [normTxt(c.nome), c]));
  const vistos = new Set();
  const lst = itens.map((x, i) => { const k = chaveTel(x.telefone); const dup = (k && existentes.get(k)) || (!k && porNome.get(normTxt(x.nome))); const repetido = k && vistos.has(k); if (k) vistos.add(k); return Object.assign({ i, dup, repetido }, x); });
  const novos = lst.filter((x) => !x.dup && !x.repetido);
  const MAX = 400;
  abrir('Revisar importação', `<p class="dica-txt">${esc(fonte)}: ${itens.length} ${temAgenda ? 'linhas com agendamentos' : 'contatos'}. ${lst.length - novos.length} já estão cadastrados ou repetidos e vêm desmarcados.${temAgenda ? ' Os agendamentos dessas linhas também entram na agenda.' : ''}</p>
    <div class="ferr" style="gap:8px"><label class="busca"><svg class="ic"><use href="#i-busca"/></svg><input id="imp-q" placeholder="Filtrar" autocomplete="off"></label><button class="btn btn-leve btn-sm" id="imp-todos">Marcar todos</button><button class="btn btn-leve btn-sm" id="imp-nenhum">Desmarcar</button>${sel('imp-org', 'Origem', 'Indicação', ORIGENS.map((o) => [o, o]))}</div>
    <div class="imp-lista" id="imp-l">${lst.slice(0, temAgenda ? 2000 : 5000).map((x) => `<label class="imp-i ${x.dup || x.repetido ? 'dup' : ''}" data-nm="${esc(normTxt(x.nome + ' ' + x.telefone))}"><input type="checkbox" data-imp="${x.i}" ${x.dup || x.repetido ? '' : 'checked'}><span><b>${esc(x.nome || '(sem nome)')}</b><small>${esc(x.telefone || 'sem telefone')}${x.aniversario ? ' · niver ' + esc(x.aniversario.split('-').reverse().join('/')) : ''}${x.ag && x.ag.data ? ' · ' + dataBR(x.ag.data) + ' ' + esc(x.ag.servico || '') : ''}${x.dup ? ' · já cadastrada' : x.repetido ? ' · repetido' : ''}</small></span></label>`).join('')}</div>${lst.length > MAX ? '' : ''}`,
    `<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="imp-ok"><svg class="ic"><use href="#i-enviar"/></svg>Importar <span id="imp-n">${novos.length}</span></button>`);
  const conta = () => { document.getElementById('imp-n').textContent = modal.querySelectorAll('[data-imp]:checked').length; };
  modal.querySelectorAll('[data-imp]').forEach((x) => x.addEventListener('change', conta));
  document.getElementById('imp-todos').onclick = () => { modal.querySelectorAll('.imp-i:not([hidden]) [data-imp]').forEach((x) => { x.checked = true; }); conta(); };
  document.getElementById('imp-nenhum').onclick = () => { modal.querySelectorAll('.imp-i:not([hidden]) [data-imp]').forEach((x) => { x.checked = false; }); conta(); };
  document.getElementById('imp-q').addEventListener('input', (e) => { const q = normTxt(e.target.value); modal.querySelectorAll('.imp-i').forEach((l) => { l.hidden = q && !l.dataset.nm.includes(q); }); });
  document.getElementById('imp-ok').onclick = async () => {
    const marc = [...modal.querySelectorAll('[data-imp]:checked')].map((x) => lst[+x.dataset.imp]);
    if (!marc.length) { toast('Marque pelo menos um'); return; }
    const org = v('imp-org'); const btn = document.getElementById('imp-ok'); btn.disabled = true; btn.textContent = 'Importando…';
    try {
      const idPorChave = new Map(); D.clientes.forEach((c) => { if (chaveTel(c.telefone)) idPorChave.set(chaveTel(c.telefone), c.id); idPorChave.set('n:' + normTxt(c.nome), c.id); });
      const novosCli = []; const visto2 = new Set();
      marc.forEach((x) => { const k = chaveTel(x.telefone) || 'n:' + normTxt(x.nome); if (idPorChave.has(k) || visto2.has(k)) return; visto2.add(k); novosCli.push({ nome: x.nome || x.telefone, telefone: x.telefone, aniversario: x.aniversario || '', instagram: x.instagram || '', obs: x.obs || '', origem: org }); });
      const criados = await salvarVarios('clientes', novosCli);
      criados.forEach((c) => { if (chaveTel(c.telefone)) idPorChave.set(chaveTel(c.telefone), c.id); idPorChave.set('n:' + normTxt(c.nome), c.id); });
      let nAg = 0;
      if (temAgenda) {
        const ags = marc.filter((x) => x.ag && x.ag.data).map((x) => { const cid = idPorChave.get(chaveTel(x.telefone)) || idPorChave.get('n:' + normTxt(x.nome)); const st = x.ag.status || (x.ag.data < hojeISO() ? 'realizado' : 'confirmado'); return { tipo: 'atendimento', clienteId: cid, data: x.ag.data, hora: x.ag.hora || null, horaFim: x.ag.horaFim || (x.ag.hora ? hhmm(minutos(x.ag.hora) + 60) : null), servico: x.ag.servico, valor: x.ag.valor || 0, sinal: x.ag.sinal || 0, status: st, local: 'Estúdio', obs: 'Importado de ' + fonte }; });
        nAg = (await salvarVarios('agenda', ags)).length;
      }
      fechar(); toast(`${criados.length} cliente(s)${temAgenda ? ' e ' + nAg + ' agendamento(s)' : ''} importado(s)`);
    } catch (e) { console.error(e); toast('Erro ao importar: ' + (e.message || '')); btn.disabled = false; btn.textContent = 'Importar'; }
  };
}
async function salvarVarios(col, arr) {
  if (!arr.length) return [];
  if (demo) { const out = arr.map((o) => Object.assign({}, o, { id: uid() })); D[col].push(...out); render(); return out; }
  const out = [];
  for (let i = 0; i < arr.length; i += 200) { const { data, error } = await sb.from(col).insert(arr.slice(i, i + 200).map((o) => paraDB(o))).select(); if (error) throw error; out.push(...data.map(doDB)); }
  D[col].push(...out); render(); return out;
}

/* ---------- anamnese ---------- */
const ANAM = [['pele', 'Tipo de pele', ['', 'Seca', 'Normal', 'Mista', 'Oleosa', 'Sensível']], ['alergias', 'Alergias (produtos, cosméticos, látex)'], ['condicoes', 'Condições de pele (acne, rosácea, melasma, cicatrizes)'], ['lentes', 'Usa lentes de contato?', ['', 'Não', 'Sim']], ['cilios', 'Cílios postiços', ['', 'Gosta', 'Não gosta', 'Indiferente']], ['estilo', 'Estilo de make preferido', ['', 'Natural', 'Iluminada', 'Marcante', 'Glam']], ['nao_gosta', 'O que ela não gosta (cores, produtos, efeitos)'], ['obs', 'Observações da Thalita']];
function formAnamnese(c) {
  const an = c.anamnese || {};
  abrir('Anamnese de ' + esc((c.nome || '').split(' ')[0]), `<div class="form">${ANAM.map(([k, r, ops]) => ops ? sel('an-' + k, r, an[k] || '', ops.map((o) => [o, o || 'Não informado'])) : area('an-' + k, r, an[k] || '')).join('')}</div><p class="dica-txt" style="margin-top:12px">Atualizada em ${an.atualizada ? dataBR(an.atualizada) : 'nunca'}.</p>`,
    `<button class="btn btn-linha" data-fechar>Cancelar</button><button class="btn btn-ouro" id="ok">Salvar</button>`);
  document.getElementById('ok').onclick = async () => { if (!v2) { toast('Aplique a atualização do banco primeiro'); return; } const n = { atualizada: hojeISO() }; ANAM.forEach(([k]) => { n[k] = v('an-' + k); }); await salvar('clientes', Object.assign({}, c, { anamnese: n })); fechar(); toast('Anamnese salva'); };
}

/* ---------- uso do armazenamento ---------- */
async function mostraUso(el) {
  if (!el) return;
  if (demo || !v2) { el.innerHTML = '<p class="dica-txt">Disponível depois da atualização do banco.</p>'; return; }
  const { data, error } = await sb.rpc('uso_armazenamento'); if (error || !data) { el.innerHTML = '<p class="dica-txt">Não consegui medir agora.</p>'; return; }
  const mb = (b) => (b / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' MB';
  const barra = (usado, lim, rot) => { const p = Math.min(100, (usado / lim) * 100); return `<div class="uso"><div class="uso-t"><span>${rot}</span><b>${mb(usado)} de ${mb(lim)}</b></div><div class="meta" style="background:var(--bege)"><i style="width:${Math.max(1, p)}%;background:${p > 80 ? 'var(--verm)' : 'linear-gradient(90deg,var(--ouro),var(--ouro-c))'}"></i></div></div>`; };
  const l = data.linhas || {};
  el.innerHTML = barra(data.banco_bytes, 500 * 1048576, 'Banco de dados (textos)') + barra(data.arquivos_bytes, 1024 * 1048576, `Fotos e arquivos (${data.arquivos_qtd})`) + `<p class="dica-txt" style="margin-top:10px">${l.clientes} clientes · ${l.agenda} agendamentos · ${l.documentos} documentos · ${l.lancamentos} lançamentos. Cada agendamento ocupa menos de 1 KB, então o plano grátis comporta dezenas de milhares. As fotos são reduzidas antes de subir.</p>`;
}

/* ---------- relatórios de clientes (Financeiro) ---------- */
function blocoClientesRel() {
  const h = hojeISO(), ini12 = maisDias(h, -365);
  const real = ats().filter((a) => a.status === 'realizado' && a.data >= ini12 && a.data <= h);
  const porCli = agrupa(real, (a) => a.clienteId, (a) => a.valor).filter(([k]) => k !== 'Não informado');
  const primeira = new Map(); ats().filter((a) => a.status === 'realizado').forEach((a) => { const p = primeira.get(a.clienteId); if (!p || a.data < p) primeira.set(a.clienteId, a.data); });
  const recNovas = real.filter((a) => (primeira.get(a.clienteId) || '') >= ini12).reduce((s, a) => s + (Number(a.valor) || 0), 0);
  const recTot = real.reduce((s, a) => s + (Number(a.valor) || 0), 0);
  const pNovas = recTot ? Math.round((recNovas / recTot) * 100) : 0;
  const p = periodo(); const novasPer = D.clientes.filter((c) => noIntervalo((c.criadoEm || '').slice(0, 10), p)).length;
  return `<div class="grade g2" style="margin-top:16px">
    <div class="cartao"><h2>Clientes <small>últimos 12 meses</small></h2><div class="dl"><div><small>Total de clientes</small><b>${D.clientes.length}</b></div><div><small>Novas em ${esc(p.nome.toLowerCase())}</small><b>${novasPer}</b></div></div>
      <p style="font-size:13px;color:var(--taupe);margin:14px 0 6px">Receita por tipo de cliente</p><div class="pilha"><i style="width:${100 - pNovas}%;background:${COR_REC}" title="Antigas"></i><i style="width:${pNovas}%;background:${COR_DESP}" title="Novas"></i></div><div class="legenda" style="margin-top:6px"><span><i style="background:${COR_REC}"></i>Antigas ${100 - pNovas}%</span><span><i style="background:${COR_DESP}"></i>Novas ${pNovas}%</span></div></div>
    <div class="cartao"><h2>Melhores clientes <small>por receita, 12 meses</small></h2>${porCli.length ? `<table class="tabela"><thead><tr><th>#</th><th>Nome</th><th class="num">Receita</th></tr></thead><tbody>${porCli.slice(0, 12).map(([id, val], i) => `<tr class="clicavel" data-ficha="${esc(id)}"><td>${i + 1}º</td><td>${esc(cliente(id).nome)}</td><td class="num">${brl(val)}</td></tr>`).join('')}</tbody></table>` : vazio('clientes', 'Sem atendimentos realizados ainda.')}</div>
  </div>`;
}
function blocoFluxo() {
  const p = periodo(); if (fin.modo === 'ano') {
    const s = seriesMeses(fin.ano + '-12', 12).filter((x) => x.k <= hojeISO().slice(0, 7)); if (!s.length) return '';
    const comRec = s.filter((x) => x.rec > 0); const melhor = comRec.slice().sort((a, b) => b.rec - a.rec)[0], pior = comRec.slice().sort((a, b) => a.rec - b.rec)[0]; const media = comRec.length ? comRec.reduce((t, x) => t + x.rec, 0) / comRec.length : 0;
    return `<div class="cartao" style="margin-top:16px"><h2>Desempenho do ano</h2><div class="dl"><div><small>▲ Melhor mês</small><b style="color:var(--verde)">${melhor ? brl(melhor.rec) : '-'}</b>${melhor ? `<small>${esc(melhor.nome)}</small>` : ''}</div><div><small>▼ Pior mês</small><b style="color:var(--verm)">${pior ? brl(pior.rec) : '-'}</b>${pior ? `<small>${esc(pior.nome)}</small>` : ''}</div><div><small>Ganho médio</small><b>${brl(media)}</b></div></div></div>`;
  }
  const n = numeros(p); const mapa = new Map();
  n.real.forEach((a) => { const r = mapa.get(a.data) || { r: 0, d: 0 }; r.r += Number(a.valor) || 0; mapa.set(a.data, r); });
  n.ent.forEach((l) => { const r = mapa.get(l.data) || { r: 0, d: 0 }; r.r += Number(l.valor) || 0; mapa.set(l.data, r); });
  n.sai.forEach((l) => { const r = mapa.get(l.data) || { r: 0, d: 0 }; r.d += Number(l.valor) || 0; mapa.set(l.data, r); });
  const ds = [...mapa.keys()].sort();
  return `<div class="cartao" style="margin-top:16px"><h2>Fluxo de caixa diário <small>dias sem movimento não aparecem</small></h2>${ds.length ? `<table class="tabela"><thead><tr><th>Dia</th><th class="num">Receita</th><th class="num">Despesa</th><th class="num">Saldo</th></tr></thead><tbody>${ds.map((d) => { const r = mapa.get(d); return `<tr><td>${esc(dataBR(d).slice(0, 5))} <small style="color:var(--taupe)">${diaSemana(d)}</small></td><td class="num">${brl(r.r)}</td><td class="num">${brl(r.d)}</td><td class="num" style="color:${r.r - r.d < 0 ? 'var(--verm)' : 'inherit'}">${brl(r.r - r.d)}</td></tr>`; }).join('')}</tbody></table>` : vazio('dinheiro', 'Sem movimento no período.')}</div>`;
}

/* ---------- cliques do CRM ---------- */
async function cliquesCRM(t, ds) {
  if (ds.fab !== undefined) { document.getElementById('fab').classList.toggle('aberto'); return true; }
  if (t.closest('.fab-menu')) document.getElementById('fab').classList.remove('aberto');
  if (ds.verAg) { verAg(D.agenda.find((x) => x.id === ds.verAg)); return true; }
  if (ds.novoHora) { formAg({ data: diaSel, hora: ds.novoHora, horaFim: hhmm(minutos(ds.novoHora) + 60) }); return true; }
  if (ds.whatsAg) { menuWhats(D.agenda.find((x) => x.id === ds.whatsAg)); return true; }
  if (ds.delAg) { const a = D.agenda.find((x) => x.id === ds.delAg); confirmar('Apagar o agendamento de ' + esc(cliente(a.clienteId).nome) + '?', () => apagar('agenda', a.id)); return true; }
  if (ds.bloqueio !== undefined) { formBloqueio(); return true; }
  if (ds.espera !== undefined) { telaEspera(); return true; }
  if (ds.verEspera) { formEspera(D.agenda.find((x) => x.id === ds.verEspera)); return true; }
  if (ds.agendarEspera) { const e = D.agenda.find((x) => x.id === ds.agendarEspera); formAg(Object.assign({}, e, { data: e.data || diaSel, hora: '09:00', tipo: 'espera' })); return true; }
  if (ds.sem) { diaSel = maisDias(diaSel, Number(ds.sem)); render(); return true; }
  if (ds.mesAg !== undefined) { mesAg.mes = diaSel.slice(0, 7); verMes(); return true; }
  if (ds.mesNav) { const [a, m] = mesAg.mes.split('-').map(Number); const d = new Date(a, m - 1 + Number(ds.mesNav), 1); mesAg.mes = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); verMes(); return true; }
  if (ds.mesLista) { mesAg.lista = ds.mesLista === '1'; verMes(); return true; }
  if (ds.diaMes) { diaSel = ds.diaMes; fechar(); if (aba !== 'agenda') irPara('agenda'); else render(); return true; }
  if (ds.irAg) { const a = D.agenda.find((x) => x.id === ds.irAg); fechar(); if (a.data) diaSel = a.data; if (aba !== 'agenda') irPara('agenda'); else render(); setTimeout(() => verAg(a), 60); return true; }
  if (ds.buscaAg !== undefined) { buscarAg(); return true; }
  if (ds.aniv !== undefined) { verAniversariantes(); return true; }
  if (ds.parabens) { const c = D.clientes.find((x) => x.id === ds.parabens); const m = msgPorTitulo('aniversário'); compor({ cliente: c, ag: {} }, m ? m.texto : 'Feliz aniversário, #{cliente}! Um beijo da Thalita.', m); return true; }
  if (ds.lembretes !== undefined) { verLembretes(diaSel); return true; }
  if (ds.lembretesDia) { verLembretes(ds.lembretesDia); return true; }
  if (ds.lembrar) { const a = D.agenda.find((x) => x.id === ds.lembrar); const m = msgPorTitulo('lembrete'); compor({ cliente: cliente(a.clienteId), ag: a }, m ? m.texto : 'Oi, #{cliente}! Lembrete do seu horário #{data_horario}.', m); const o = modal2.querySelector('#cmp-zap'); if (o) { const f = o.onclick; o.onclick = () => { f(); enviadosHoje.add(a.id); verLembretes(verLembretes.dia); }; } return true; }
  if (ds.pdfAg !== undefined) { pdfAgenda(); return true; }
  if (ds.expediente !== undefined) { formExpediente(); return true; }
  if (ds.equipe !== undefined) { formEquipe(); return true; }
  if (ds.sincCal !== undefined) { if (demo) { toast('No modo demonstração não há link de agenda'); return true; } formCalendario(); return true; }
  if (ds.novaMsg !== undefined) { formMensagem(); return true; }
  if (ds.edMsg) { formMensagem(D.mensagens.find((x) => x.id === ds.edMsg)); return true; }
  if (ds.enviarMsg) { const m = D.mensagens.find((x) => x.id === ds.enviarMsg); escolherCliente((c) => compor({ cliente: c, ag: proxAgDe(c) || {} }, m.texto, m)); return true; }
  if (ds.msgCli) { const c = D.clientes.find((x) => x.id === ds.msgCli); if (!soDig(c.telefone)) { toast('Cliente sem WhatsApp cadastrado'); return true; } enviarMsg({ cliente: c, ag: proxAgDe(c) || {} }); return true; }
  if (ds.anamnese) { formAnamnese(D.clientes.find((x) => x.id === ds.anamnese)); return true; }
  if (ds.importar !== undefined) { formImportar(); return true; }
  if (ds.receber) { formPagamento(D.agenda.find((x) => x.id === ds.receber)); return true; }
  if (ds.cobrar) { const c = cliente(ds.cobrar); const l = ats().filter((a) => a.clienteId === ds.cobrar && a.status === 'realizado' && restante(a) > 0); const m = msgPorTitulo('cobrança'); compor({ cliente: c, ag: l[0] || {}, restante: l.reduce((s, a) => s + restante(a), 0) }, m ? m.texto : 'Oi, #{cliente}! Passando para lembrar do valor de #{restante}. Pix: #{pix}.', m); return true; }
  if (ds.cfiltro) { filtro.cli = ds.cfiltro; render(); return true; }
  return false;
}

/* ---------- render e eventos ---------- */
const tela = document.getElementById('tela');
const telas = { hoje: telaHoje, agenda: telaAgenda, clientes: telaClientes, documentos: telaDocumentos, financeiro: telaFinanceiro, servicos: telaServicos, fotos: telaFotos, catalogo: telaCatalogo, site: telaSite, mensagens: telaMensagens, cobrancas: telaCobrancas };
function render() {
  document.getElementById('nav').innerHTML = navHTML(); document.getElementById('inferior').innerHTML = navBaixo();
  if (aba === 'site' && tela.querySelector('#s-hero_titulo') && tela.contains(document.activeElement) && document.activeElement.id && document.activeElement.id.startsWith('s-')) return; /* não apaga o que está sendo digitado */
  const fid = document.activeElement && ['busca', 'busca-msg', 'busca-cob'].includes(document.activeElement.id) ? document.activeElement.id : null; const foco = fid ? document.activeElement.selectionStart : null;
  tela.innerHTML = telas[aba]();
  if (foco !== null) { const b = document.getElementById(fid); if (b) { b.focus(); b.setSelectionRange(foco, foco); } }
  if (aba === 'financeiro') ligaDica();
  if (aba === 'agenda') ligaAgenda();
}
document.addEventListener('click', async (e) => {
  const t = e.target.closest('button,[data-ficha],a'); if (!t) return;
  const ds = t.dataset;
  if (await cliquesCRM(t, ds)) return;
  if (ds.aba) return irPara(ds.aba);
  if (ds.mais !== undefined) return menuMais();
  if (ds.conta !== undefined) return telaConta();
  if (ds.novoAg !== undefined) return formAg(null, ds.cli);
  if (ds.edAg) return formAg(D.agenda.find((x) => x.id === ds.edAg));
  if (ds.novaCli !== undefined) return formCliente();
  if (ds.edCli) return formCliente(D.clientes.find((x) => x.id === ds.edCli));
  if (ds.ficha) { fichaId = ds.ficha; fechar(); fechar2(); if (aba !== 'clientes') { aba = 'clientes'; try { history.replaceState(null, '', '#clientes'); } catch (er) { } } render(); scrollTo(0, 0); return; }
  if (ds.voltar !== undefined) { fichaId = null; render(); return; }
  if (ds.novoDoc) return formDoc({ tipo: ds.novoDoc, clienteId: ds.cli || '' });
  if (ds.verDoc) return verDoc(D.documentos.find((x) => x.id === ds.verDoc));
  if (ds.novoServ !== undefined) return formServico();
  if (ds.edServ) return formServico(D.servicos.find((x) => x.id === ds.edServ));
  if (ds.config !== undefined) return formConfig();
  if (ds.relDocs !== undefined) return formRelDocs();
  if (ds.relFin !== undefined) return relatorioFinanceiro();
  if (ds.csv) return baixarCsv(ds.csv);
  if (ds.lanc) return formLanc({ tipo: ds.lanc, data: hojeISO(), forma: 'Pix' });
  if (ds.edLanc) return formLanc(D.lancamentos.find((x) => x.id === ds.edLanc));
  if (ds.baixa !== undefined) return formBaixa();
  if (ds.meta !== undefined) return formMeta();
  if (ds.fmodo) { fin.modo = ds.fmodo; render(); return; }
  if (ds.gerarCat !== undefined) return pdfCatalogo();
  if (ds.ajustesCat !== undefined) return formAjustesCat();
  if (ds.fcat) { const f = D.fotos.find((x) => x.id === ds.fcat); if (f) await salvar('fotos', Object.assign({}, f, { noCatalogo: !f.noCatalogo })); return; }
  if (ds.ffoto) { filtro.foto = ds.ffoto; render(); return; }
  if (ds.edFoto) return formFoto(D.fotos.find((x) => x.id === ds.edFoto));
  if (ds.mover) return moverFoto(ds.mover, Number(ds.dir));
  if (ds.escolher) { const id = ds.escolher; return escolherFoto(v(id), (url) => { document.getElementById(id).value = url; document.getElementById(id + '-img').src = srcFoto(url); }); }
  if (ds.salvarSite !== undefined) return salvarSite();
  if (ds.dia) { diaSel = ds.dia; render(); return; }
  if (ds.mes) { const [a, m] = mesVis.split('-').map(Number); const d = new Date(a, m - 1 + Number(ds.mes), 1); mesVis = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); render(); return; }
  if (ds.origem) { filtro.origem = ds.origem; render(); return; }
  if (ds.tipo) { filtro.tipo = ds.tipo; render(); return; }
});
document.addEventListener('input', (e) => { const k = { busca: 'busca', 'busca-msg': 'msg', 'busca-cob': 'cob' }[e.target.id]; if (k) { filtro[k] = e.target.value; render(); } });
document.addEventListener('change', (e) => {
  const el = e.target;
  const id = el.dataset && el.dataset.cat; if (id) { selCatalogo.mexeu = true; if (el.checked) selCatalogo.add(id); else selCatalogo.delete(id); render(); return; }
  if (el.id === 'f-mes' && el.value) { fin.mes = el.value; render(); return; }
  if (el.id === 'f-ano') { fin.ano = el.value; render(); return; }
  if (el.id === 'f-origem') { filtro.origem = el.value; render(); return; }
  if (el.id === 'ver-cancelados') { agVer.cancelados = el.checked; render(); return; }
  if (el.id === 'up-fotos' && el.files.length) { const cat = ['noiva', 'penteado', 'social'].includes(filtro.foto) ? filtro.foto : 'social'; enviarArquivos([...el.files], cat); }
});
render();
iniciar();
})();
