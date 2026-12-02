// Calendário do Studio no formato .ics, para assinar no iPhone (Calendário) e no Google Agenda.
// Endereço: https://makeupthalita.pages.dev/calendario/<link secreto>.ics
// Só usa a chave pública do Supabase; quem decide se o link vale é a função agenda_ics no banco.
const SUPA = 'https://qcnckzzjsrlqouxqseej.supabase.co';
const CHAVE = 'sb_publishable_ydhxtToErRogs5bZSbS8Zw__VAG-_mh';

const pad = (n) => String(n).padStart(2, '0');
const limpa = (t) => String(t ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const brl = (v) => 'R$ ' + (Number(v) || 0).toFixed(2).replace('.', ',');
function dobra(linha) { // linhas de até 75 bytes, como pede o formato
  const out = []; let atual = '', bytes = 0;
  for (const ch of linha) { const b = new TextEncoder().encode(ch).length; if (bytes + b > 73) { out.push(atual); atual = ' '; bytes = 1; } atual += ch; bytes += b; }
  out.push(atual); return out.join('\r\n');
}
const hm = (h) => { const m = /^(\d{1,2}):(\d{2})/.exec(h || ''); return m ? [+m[1], +m[2]] : null; };
const dataIcs = (d) => d.replace(/-/g, '');
const somaMin = (d, h, mm) => { const t = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), h, mm)); return t; };
const fmtLocal = (t) => `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}T${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}00`;

export async function onRequestGet({ params }) {
  const token = String(params.token || '').replace(/\.ics$/i, '');
  if (!/^[A-Za-z0-9_-]{24,80}$/.test(token)) return new Response('Link inválido', { status: 404 });
  const r = await fetch(SUPA + '/rest/v1/rpc/agenda_ics', { method: 'POST', headers: { apikey: CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify({ chave: token }) });
  if (!r.ok) return new Response('Agenda indisponível', { status: 502 });
  const lista = await r.json();
  const agora = new Date(); const stamp = agora.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Atelie Thalita Gabriela//Agenda//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:Studio Thalita', 'X-WR-TIMEZONE:America/Sao_Paulo', 'REFRESH-INTERVAL;VALUE=DURATION:PT15M', 'X-PUBLISHED-TTL:PT15M',
    'BEGIN:VTIMEZONE', 'TZID:America/Sao_Paulo', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:-0300', 'TZOFFSETTO:-0300', 'TZNAME:-03', 'END:STANDARD', 'END:VTIMEZONE'];
  for (const a of lista) {
    if (!a.data) continue;
    const bloq = a.tipo === 'bloqueio';
    const ini = hm(a.hora), fim = hm(a.hora_fim);
    const resumo = bloq ? (a.titulo || 'Compromisso') : [a.cliente || 'Cliente', a.servico].filter(Boolean).join(' · ');
    const desc = bloq ? (a.obs || '') : [
      a.telefone ? 'WhatsApp: ' + a.telefone : '', a.servico ? 'Serviço: ' + a.servico : '', Array.isArray(a.profissionais) && a.profissionais.length ? 'Com: ' + a.profissionais.join(', ') : '',
      'Valor: ' + brl(a.valor) + (Number(a.sinal) ? ' · entrada ' + brl(a.sinal) : ''),
      a.status === 'pendente' ? 'Situação: à confirmar' : 'Situação: ' + a.status, a.obs ? 'Obs.: ' + a.obs : ''].filter(Boolean).join('\n');
    L.push('BEGIN:VEVENT', `UID:${a.id}@makeupthalita`, `DTSTAMP:${stamp}`);
    if (a.atualizado_em) L.push('LAST-MODIFIED:' + new Date(a.atualizado_em).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z');
    if (ini) {
      const t0 = somaMin(a.data, ini[0], ini[1]);
      let t1 = fim ? somaMin(a.data, fim[0], fim[1]) : new Date(t0.getTime() + 3600e3); if (t1 <= t0) t1 = new Date(t0.getTime() + 3600e3);
      L.push(`DTSTART;TZID=America/Sao_Paulo:${fmtLocal(t0)}`, `DTEND;TZID=America/Sao_Paulo:${fmtLocal(t1)}`);
    } else {
      const d1 = new Date(Date.UTC(+a.data.slice(0, 4), +a.data.slice(5, 7) - 1, +a.data.slice(8, 10) + 1));
      L.push(`DTSTART;VALUE=DATE:${dataIcs(a.data)}`, `DTEND;VALUE=DATE:${d1.toISOString().slice(0, 10).replace(/-/g, '')}`);
    }
    L.push('SUMMARY:' + limpa((a.status === 'pendente' && !bloq ? '(à confirmar) ' : '') + resumo));
    if (desc) L.push('DESCRIPTION:' + limpa(desc));
    if (!bloq) L.push('LOCATION:' + limpa(a.local && a.local !== 'Studio' && a.local !== 'Estúdio' && a.local !== 'Ateliê' ? a.local : 'Studio Thalita Gabriela - Rua Geraldo Nassif Salomão, 20, Centro, Sarzedo - MG'));
    L.push('TRANSP:OPAQUE', 'STATUS:' + (a.status === 'pendente' ? 'TENTATIVE' : 'CONFIRMED'));
    if (!bloq && ini) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + limpa(resumo), 'TRIGGER:-PT60M', 'END:VALARM');
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return new Response(L.map(dobra).join('\r\n') + '\r\n', {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Content-Disposition': 'inline; filename="atelie-thalita.ics"' },
  });
}
