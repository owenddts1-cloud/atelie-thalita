/* Estúdio Thalita Gabriela - conteúdo do site vindo do app (Supabase).
   Se o banco não responder, o site continua com o conteúdo que já vem no HTML. */
(() => {
  'use strict';
  const CFG = window.ATELIE_CFG || {};
  if (!CFG.url || !CFG.chave) return;
  const PADRAO_ZAP = '5531996919309', PADRAO_IG = 'make.thalita';
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const comEm = (t) => esc(t).replace(/\*(.+?)\*/g, '<em>$1</em>');
  const src = (u) => /^(https?:|data:)/.test(u || '') ? u : String(u || '').replace(/^\/+/, '');
  const brl = (n) => (Number(n) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const soDig = (t) => String(t || '').replace(/\D/g, '');
  const foneBR = (n) => { let d = soDig(n); if (d.startsWith('55') && d.length > 11) d = d.slice(2); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : n; };
  const SETA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  async function pega(caminho) {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 7000);
    try {
      const r = await fetch(CFG.url.replace(/\/$/, '') + '/rest/v1/' + caminho, { headers: { apikey: CFG.chave }, signal: ctl.signal });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } finally { clearTimeout(tm); }
  }

  function textos(s) {
    document.querySelectorAll('[data-cms]').forEach((el) => { const k = el.dataset.cms; if (s[k]) el.innerHTML = comEm(s[k]); });
    document.querySelectorAll('[data-cms-img]').forEach((el) => { const k = el.dataset.cmsImg; if (s[k] && el.getAttribute('src') !== src(s[k])) { el.src = src(s[k]); el.removeAttribute('srcset'); } });
    if (s.sobre_texto) {
      const pars = String(s.sobre_texto).split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
      const els = [...document.querySelectorAll('[data-cms-par="sobre_texto"]')];
      els.forEach((el, i) => { if (pars[i]) { el.innerHTML = comEm(pars[i]).replace(/\n/g, '<br>'); el.hidden = false; } else el.hidden = true; });
      if (pars.length > els.length && els.length) { let ult = els[els.length - 1]; pars.slice(els.length).forEach((t) => { const p = document.createElement('p'); p.className = 'rv in'; p.innerHTML = comEm(t); ult.after(p); ult = p; }); }
    }
    if (s.diferenciais) {
      const itens = String(s.diferenciais).split('\n').map((x) => x.trim()).filter(Boolean);
      const lis = itens.map((t) => `<li>${esc(t)}</li>`).join('');
      document.querySelectorAll('[data-cms-faixa] ul').forEach((ul) => { ul.innerHTML = lis; });
    }
    const zapN = soDig(s.whatsapp);
    if (zapN && zapN !== PADRAO_ZAP) {
      window.ATELIE_ZAP = zapN;
      document.querySelectorAll('a[href*="wa.me/' + PADRAO_ZAP + '"]').forEach((a) => { a.href = a.href.replace('wa.me/' + PADRAO_ZAP, 'wa.me/' + zapN); });
      document.querySelectorAll('[data-cms-fone]').forEach((el) => { el.textContent = foneBR(zapN); });
    }
    const ig = String(s.instagram || '').replace(/^@/, '');
    if (ig && ig !== PADRAO_IG) {
      document.querySelectorAll('a[href*="instagram.com/' + PADRAO_IG + '"]').forEach((a) => { a.href = 'https://www.instagram.com/' + ig + '/'; });
      document.querySelectorAll('[data-cms-ig]').forEach((el) => { el.textContent = '@' + ig; });
    }
  }

  function zapLink(msg) { return 'https://wa.me/' + (window.ATELIE_ZAP || PADRAO_ZAP) + '?text=' + encodeURIComponent(msg); }

  function servicos(lst, s) {
    const tr = document.getElementById('trilho-serv'); if (!tr || !lst.length) return;
    tr.innerHTML = lst.map((x, i) => {
      const assunto = x.assunto || x.nome.toLowerCase();
      const valor = s.mostrar_precos && Number(x.preco) > 0 ? 'a partir de ' + brl(x.preco) : 'sob consulta';
      return `<article class="card${x.destaque ? ' destaque' : ''}">
        <div class="fundo-card"><img src="${esc(src(x.foto))}" alt="" loading="lazy" draggable="false"></div>
        <div class="topo-card"><span class="icone"><svg class="ic"><use href="#i-${esc(x.icone || 'pincel')}"/></svg></span><span class="num">${String(i + 1).padStart(2, '0')}</span></div>${x.destaque ? '<span class="etiqueta">Mais pedido</span>' : ''}
        <div class="texto-card"><h3>${esc(x.nome)}</h3><p>${esc(x.descricao || '')}</p>
          <div class="pe"><small>Valor<b>${esc(valor)}</b></small><a class="saiba" href="${esc(zapLink('Olá, Thalita! Vi no seu site e quero saber mais sobre ' + assunto + ': valores, horários e o catálogo.'))}" target="_blank" rel="noopener">Saiba mais${SETA}</a></div>
        </div></article>`;
    }).join('');
    const box = tr.closest('[data-carrossel]'); if (box && box._estado) box._estado();
  }

  function galeria(lst) {
    const g = document.getElementById('galeria'); if (!g || !lst.length) return;
    const ativo = document.querySelector('.filtro[aria-pressed="true"]'); const f = ativo ? ativo.dataset.f : 'todos';
    const IG = document.querySelector('a[href*="instagram.com/"]');
    const igPadrao = IG ? IG.href : 'https://www.instagram.com/' + PADRAO_IG + '/';
    g.innerHTML = lst.map((x) => {
      const leg = x.legenda || 'Trabalho da Thalita';
      return `<a class="g-item rv in${f !== 'todos' && x.categoria !== f ? ' oculto' : ''}" data-tipo="${esc(x.categoria)}" href="${esc(x.link || igPadrao)}" target="_blank" rel="noopener" aria-label="${esc(leg)} - ver no Instagram"><img src="${esc(src(x.url))}" alt="${esc(leg)} - Thalita Gabriela Make Up, Sarzedo" loading="lazy"${x.largura ? ` width="${x.largura}" height="${x.altura}"` : ''}><span class="sobre-foto"><span>Ver no Instagram</span><svg class="ic"><use href="#i-insta"/></svg></span></a>`;
    }).join('');
  }

  function aplica(d) {
    try { if (d.site) textos(d.site); } catch (e) { }
    try { if (d.serv) servicos(d.serv, d.site || {}); } catch (e) { }
    try { if (d.fotos) galeria(d.fotos); } catch (e) { }
  }

  let guardado = null;
  try { guardado = JSON.parse(localStorage.getItem('atelie-cms') || 'null'); } catch (e) { }
  if (guardado) aplica(guardado);

  Promise.all([
    pega('config?select=valor&chave=eq.site').then((r) => (r[0] && r[0].valor) || null).catch(() => undefined),
    pega('servicos?select=nome,descricao,preco,foto,icone,destaque,assunto,ordem&no_site=eq.true&order=ordem.asc,nome.asc').catch(() => undefined),
    pega('fotos?select=url,categoria,legenda,link,ordem,largura,altura&no_site=eq.true&order=ordem.asc').catch(() => undefined),
  ]).then(([site, serv, fotos]) => {
    const d = { site: site || (guardado && guardado.site), serv: serv || (guardado && guardado.serv), fotos: fotos || (guardado && guardado.fotos) };
    const novo = JSON.stringify(d);
    if (novo !== JSON.stringify(guardado)) aplica(d);
    try { localStorage.setItem('atelie-cms', novo); } catch (e) { }
  });
})();
