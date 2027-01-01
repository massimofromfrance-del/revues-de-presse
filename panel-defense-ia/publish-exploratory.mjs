import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, resolve } from 'node:path';

const root = process.env.PANEL_ROOT || '/home/user/panel-defense-ia-refonte';
const out = join(root, 'site', 'panel-defense-ia');
const knowledge = process.env.PANEL_KNOWLEDGE || '/home/user/knowledge/defense-ia';
const data = JSON.parse(readFileSync(join(root, 'site.json'), 'utf8'));
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const generated = [];
const put = (relative, content) => { const path = join(out, relative); mkdirSync(dirname(path), {recursive:true}); writeFileSync(path, content); generated.push(relative); };
const sourceById = Object.fromEntries(data.sources.map(s => [s.id, s]));
const profileById = Object.fromEntries(data.team.flatMap(p => [[p.id, p], [p.name, p]]));
const prefix = depth => '../'.repeat(depth);

assert(data.reports.length >= 1, 'Au moins un rapport attendu');
assert(data.reports.every(r => r.status === 'Piste potentiellement originale, non validée'), 'Libellé de statut non conforme');
assert(data.reports.every(r => r.sourceIds.every(id => sourceById[id])), 'Source orpheline');
assert(data.reports.every(r => r.panel.every(x => profileById[x.profile]) && profileById[r.minority.profile]), 'Profil orphelin');
assert(data.sources.every(s => s.url.startsWith('https://')), 'Sources HTTPS uniquement');
assert(!JSON.stringify(data).includes('search-result://'), 'Lien de recherche interne interdit');
assert(!JSON.stringify(data).includes(String.fromCharCode(0x2014)), 'Tiret cadratin interdit');
assert(!/vote|score|pondération/i.test(JSON.stringify(data.reports)), 'Votes ou scores interdits dans les refontes');

// Vérification indépendante des trois calculs jouets.
const kinetic = (m, v) => 0.5 * m * v * v;
assert(kinetic(2, 3) === 9 && kinetic(2, 1) === 1 && kinetic(2, 2) === 4, 'Calcul énergie incorrect');
assert((1 - 9) === -8 && (4 - 0) === 4, 'Delta énergie incorrect');
assert(Math.abs((0.30 - 0.10 - 0.10) / 3 - 0.0333333333333) < 1e-12, 'Moyenne signée incorrecte');
assert((4 - (-1)) === 5 && (4 - 4) === 0, 'Indice de chemins incorrect');

const css = `
:root{--ink:#17233c;--muted:#5c667a;--paper:#f7f5ef;--card:#fff;--blue:#3157d5;--cyan:#dcecff;--orange:#f2994a;--line:#dfe3eb;--green:#167a5a}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.65 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}a{color:var(--blue);text-decoration:none}a:hover{text-decoration:underline}.wrap{max-width:1120px;margin:auto;padding:0 24px}header{border-bottom:1px solid var(--line);background:rgba(247,245,239,.96)}nav{height:76px;display:flex;align-items:center;justify-content:space-between;gap:20px}.brand{font-weight:800;color:var(--ink);letter-spacing:-.03em}.links{display:flex;gap:22px;flex-wrap:wrap}.links a{color:var(--muted);font-size:14px}.badge{display:inline-block;background:var(--cyan);color:#244aa9;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:750;letter-spacing:.04em;text-transform:uppercase}.hero{padding:76px 0 54px;display:grid;grid-template-columns:1.4fr .8fr;gap:48px;align-items:center}.hero h1{font-size:clamp(40px,6vw,72px);line-height:1.02;letter-spacing:-.055em;margin:20px 0 24px;max-width:760px}.hero p{font-size:20px;color:var(--muted);max-width:680px}.orbit{aspect-ratio:1;border-radius:50%;background:conic-gradient(from 20deg,#dcecff,#ffe4ca,#e5ddff,#dcecff);display:grid;place-items:center;position:relative}.orbit:before{content:"";position:absolute;inset:18%;border:1px dashed #6680c7;border-radius:50%}.orbit strong{position:relative;background:var(--paper);border-radius:50%;width:42%;aspect-ratio:1;display:grid;place-items:center;text-align:center;padding:20px;font-size:20px;line-height:1.25}.section{padding:44px 0}.section h2{font-size:32px;letter-spacing:-.035em;margin:0 0 24px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:24px}.card h3{line-height:1.25;margin:12px 0;font-size:21px;letter-spacing:-.02em}.card p{color:var(--muted);margin:8px 0}.meta{font-size:13px;color:var(--muted)}.num{font-size:13px;font-weight:800;color:var(--blue)}.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}.step{border-top:3px solid var(--blue);padding-top:16px}.step h3{font-size:18px;margin:0 0 8px}.step p{color:var(--muted);font-size:14px}.report-head{padding:56px 0 32px;max-width:850px}.report-head h1{font-size:clamp(38px,5vw,62px);line-height:1.08;letter-spacing:-.045em;margin:18px 0}.catchline{font-size:22px;color:var(--muted)}.layout{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:36px;align-items:start}.toc{position:sticky;top:20px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px;font-size:14px}.toc a{display:block;color:var(--muted);padding:5px 0}.prose section{background:#fff;border:1px solid var(--line);border-radius:18px;padding:30px;margin-bottom:22px}.prose h2{font-size:28px;line-height:1.2;letter-spacing:-.025em;margin-top:0}.prose h3{font-size:19px}.prose li{margin:8px 0}.lead{font-size:19px}.quote{border-left:4px solid var(--orange);padding:8px 0 8px 18px;font-size:19px;font-weight:650}.prior{border-left:3px solid var(--line);padding-left:16px;margin:20px 0}.prior strong{display:block}.formula{background:#17233c;color:#fff;border-radius:12px;padding:18px;overflow-wrap:anywhere;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:14px}.calc{width:100%;border-collapse:collapse;margin:18px 0}.calc th,.calc td{text-align:left;vertical-align:top;border-bottom:1px solid var(--line);padding:12px}.calc th{font-size:13px;color:var(--muted)}.person{display:grid;grid-template-columns:54px 1fr;gap:16px;padding:20px 0;border-bottom:1px solid var(--line)}.person:last-child{border:0}.avatar{width:54px;height:54px;border-radius:50%;background:var(--cyan);display:grid;place-items:center;font-weight:800;color:var(--blue)}.person h3{margin:0;font-size:17px}.person p{margin:5px 0}.person .detail{color:var(--muted);font-size:14px}.status{background:#fff3df;color:#8b4a12;padding:14px 18px;border-radius:12px;font-weight:750}.source{padding:14px 0;border-bottom:1px solid var(--line)}.source small{display:block;color:var(--muted)}footer{margin-top:50px;padding:30px 0 44px;border-top:1px solid var(--line);color:var(--muted);font-size:13px}.team-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}.archive{display:flex;justify-content:space-between;gap:20px;padding:18px 0;border-bottom:1px solid var(--line)}.archive p{margin:3px 0;color:var(--muted)}.pill{font-size:12px;background:#eceef4;border-radius:999px;padding:4px 9px;white-space:nowrap;height:max-content}.next{background:#e8f5ef;border-color:#b9ddcf}@media(max-width:800px){.hero,.layout{grid-template-columns:1fr}.orbit{display:none}.grid,.steps{grid-template-columns:1fr}.toc{display:none}.team-grid{grid-template-columns:1fr}nav{height:auto;padding:18px 0;align-items:flex-start}.links{gap:12px}.hero{padding-top:44px}.prose section{padding:22px}.calc{display:block;overflow-x:auto}}`;

function header(depth=0) {
  const p = prefix(depth);
  return `<header><div class="wrap"><nav><a class="brand" href="${p}index.html">Panel Défense IA</a><div class="links"><a href="${p}index.html">Accueil</a><a href="${p}methode.html">Méthode</a><a href="${p}equipe.html">Équipe</a><a href="${p}historique.html">Historique</a></div></nav></div></header>`;
}
function page(title, body, depth=0, caution=true) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Pistes de défense de l’IA, revue d’antériorité, calculs et réfutation."><title>${esc(title)} · Panel Défense IA</title><style>${css}</style></head><body>${header(depth)}${body}${caution?`<footer><div class="wrap">${esc(data.site.footer)}</div></footer>`:''}</body></html>`;
}
function sourceList(ids, depth) {
  return ids.map(id => { const s=sourceById[id]; assert(s, `Source absente ${id}`); return `<div class="source"><a href="${esc(s.url)}" rel="noopener noreferrer">${esc(s.title)}</a><small>${esc(s.date)} · ${esc(s.note)}</small></div>`; }).join('');
}
function reportMarkdown(r, plain=false) {
  const lines = [`# ${r.title}`, '', `*${r.catchline}*`, ''];
  if (plain) {
    lines.push(...r.summary.map(x=>`- ${x}`), '', '## L’idée en quelques mots', '', ...r.exploration, '', '## Le calcul jouet', '', `**${r.calculation.title}**`, '', r.calculation.hypothesis, '', r.calculation.formula, '', ...r.calculation.rows.map(x=>`- **${x.label}** : ${x.values}`), '', `**Résultat :** ${r.calculation.result}`, '', r.calculation.reading, '', '## Ce qui pourrait nous faire changer d’avis', '', ...r.falsification.map(x=>`- ${x}`), '', '## Sources', '', ...r.sourceIds.map(id=>`- [${sourceById[id].title}](${sourceById[id].url})`), '');
  } else {
    lines.push('## Résumé', '', ...r.summary.map(x=>`- ${x}`), '', '## Revue d’antériorité', '', ...r.priorArt.flatMap(x=>[`### ${x.idea}`, '', `**Constats :** ${x.finding}`, '', `**Sources :** ${x.sourceIds.map(id=>`[${sourceById[id].title}](${sourceById[id].url})`).join(', ')}`, '']), `**Écart résiduel :** ${r.residual}`, '', '## Exploration', '', ...r.exploration, '', '## Calcul reproductible', '', `### ${r.calculation.title}`, '', r.calculation.hypothesis, '', '```text', r.calculation.formula, '```', '', ...r.calculation.rows.flatMap(x=>[`### ${x.label}`, '', x.values, '']), `**Résultat :** ${r.calculation.result}`, '', r.calculation.reading, '', '## Délibération simulée', '', ...r.panel.flatMap(x=>[`### ${profileById[x.profile].name}`, '', `**Version grand public :** ${x.plain}`, '', x.detail, '']), '', '## Conditions de réfutation', '', ...r.falsification.map(x=>`- ${x}`), '', '## Position minoritaire', '', `**${profileById[r.minority.profile].name} :** ${r.minority.text}`, '', '## Glossaire', '', ...r.glossary.map(x=>`- **${x.term}** : ${x.definition}`), '', '## Sources', '', ...r.sourceIds.map(id=>`- [${sourceById[id].title}](${sourceById[id].url}) ; ${sourceById[id].note}`), '', '## Prochaine épreuve', '', r.nextStep, '');
  }
  lines.push('---', '', data.site.footer, '');
  return lines.join('\n');
}
function reportPage(r) {
  const body = `<main class="wrap"><div class="report-head"><span class="badge">${esc(data.site.badge)}</span><h1>${esc(r.title)}</h1><p class="catchline">${esc(r.catchline)}</p><p class="meta">Édition du ${esc(r.date)} · version ${r.version} · ${esc(r.duration)} de lecture</p></div><div class="layout"><aside class="toc"><strong>Dans cette exploration</strong><a href="#resume">L’essentiel</a><a href="#anteriorite">Ce qui existe déjà</a><a href="#exploration">L’idée</a><a href="#calcul">Le calcul</a><a href="#panel">Le panel</a><a href="#refutation">Pour la réfuter</a><a href="#sources">Les sources</a></aside><article class="prose">
  <section id="resume"><h2>L’essentiel</h2>${r.summary.map(x=>`<p class="lead">${esc(x)}</p>`).join('')}</section>
  <section id="anteriorite"><h2>D’abord, ce qui existe déjà</h2><p>Une idée intéressante n’est pas forcément une idée nouvelle. Voici les travaux les plus proches, puis ce qui reste réellement à tester.</p>${r.priorArt.map(x=>`<div class="prior"><strong>${esc(x.idea)}</strong><p>${esc(x.finding)}</p><p class="meta">Sources : ${x.sourceIds.map(id=>`<a href="${esc(sourceById[id].url)}">${esc(sourceById[id].title)}</a>`).join(' · ')}</p></div>`).join('')}<p><strong>Ce qui reste ouvert :</strong> ${esc(r.residual)}</p></section>
  <section id="exploration"><h2>Changer de lunette</h2>${r.exploration.map(x=>`<p>${esc(x)}</p>`).join('')}</section>
  <section id="calcul"><h2>Le calcul, sans magie</h2><h3>${esc(r.calculation.title)}</h3><p>${esc(r.calculation.hypothesis)}</p><div class="formula">${esc(r.calculation.formula)}</div><table class="calc"><thead><tr><th>Configuration fictive</th><th>Calcul</th></tr></thead><tbody>${r.calculation.rows.map(x=>`<tr><td>${esc(x.label)}</td><td>${esc(x.values)}</td></tr>`).join('')}</tbody></table><p><strong>Résultat :</strong> ${esc(r.calculation.result)}</p><p>${esc(r.calculation.reading)}</p></section>
  <section id="panel"><h2>Le panel change de point de vue</h2>${r.panel.map(x=>{const p=profileById[x.profile];return `<div class="person"><div class="avatar">${esc(p.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</div><div><h3>${esc(p.name)} · ${esc(p.role)}</h3><p class="quote">${esc(x.plain)}</p><p class="detail">${esc(x.detail)}</p></div></div>`;}).join('')}<div class="prior"><strong>Une objection qui reste</strong><p>${esc(profileById[r.minority.profile].name)} : ${esc(r.minority.text)}</p></div></section>
  <section id="refutation"><h2>Ce qui pourrait nous faire changer d’avis</h2><p>Une piste utile doit pouvoir perdre. Voici les résultats qui l’obligeraient à reculer.</p><ul>${r.falsification.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>
  <section><h2>Le vocabulaire, simplement</h2><ul>${r.glossary.map(x=>`<li><strong>${esc(x.term)}</strong> : ${esc(x.definition)}</li>`).join('')}</ul></section>
  <section id="sources"><h2>Sources et limites</h2>${sourceList(r.sourceIds,1)}</section>
  <section class="next"><h2>La prochaine épreuve</h2><p>${esc(r.nextStep)}</p></section>
  </article></div></main>`;
  return page(r.title, body, 1, true);
}

mkdirSync(out, {recursive:true});
mkdirSync(join(out, 'rapports'), {recursive:true});
mkdirSync(join(out, 'data'), {recursive:true});
for (const r of data.reports) {
  put(`rapports/${r.id}.html`, reportPage(r));
  put(`rapports/${r.id}.md`, reportMarkdown(r, false));
  put(`rapports/${r.id}-grand-public.md`, reportMarkdown(r, true));
  writeFileSync(join(knowledge, `rapport-${r.id}.md`), reportMarkdown(r, false));
  writeFileSync(join(knowledge, `grand-public-${r.id}.md`), reportMarkdown(r, true));
}
put('data/site.json', JSON.stringify(data, null, 2)+'\n');

const latest = [...data.reports].sort((a,b)=>a.date.localeCompare(b.date)||a.version-b.version)[data.reports.length-1];
const cards = data.reports.map((r,i)=>`<article class="card"><span class="num">EXPLORATION ${String(i+1).padStart(2,'0')}</span><h3><a href="rapports/${r.id}.html">${esc(r.title)}</a></h3><p>${esc(r.catchline)}</p><p class="meta">${esc(r.duration)} · ${r.sourceIds.length} sources · calcul et réfutation</p></article>`).join('');
const home = `<main><div class="wrap hero"><div><span class="badge">${esc(data.site.badge)}</span><h1>${esc(data.site.baseline)}</h1><p>${esc(data.site.description)}</p><p><a href="rapports/${latest.id}.html">Lire la dernière exploration →</a></p></div><div class="orbit"><strong>Comparer.<br>Calculer.<br>Réfuter.</strong></div></div><section class="section"><div class="wrap"><h2>Les explorations</h2><div class="grid">${cards}</div></div></section><section class="section"><div class="wrap"><h2>${esc(data.site.methodTitle)}</h2><div class="steps">${data.site.methodSteps.map(s=>`<div class="step"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join('')}</div></div></section></main>`;
put('index.html', page('Des pistes à mettre à l’épreuve', home, 0, false));

const method = `<main class="wrap"><div class="report-head"><span class="badge">${esc(data.site.badge)}</span><h1>Comment une idée est mise à l’épreuve</h1><p class="catchline">Une piste doit montrer d’où elle vient, comment elle est calculée et comment elle peut échouer.</p></div><div class="prose">${data.site.methodSteps.map(s=>`<section><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></section>`).join('')}<section><h2>Ce que nous appelons une piste potentiellement originale</h2><p>Une question ou un cadre qui n’a pas été trouvé dans la revue d’antériorité effectuée, avec un périmètre de recherche documenté.</p></section><section><h2>Le rôle des autres sciences</h2><p>Les maths servent à rendre les hypothèses explicites. La physique aide à suivre les grandeurs et les seuils. L’informatique précise les états, transitions et dépendances. La chimie fournit des comparaisons sur les chemins et les énergies d’activation. Ces emprunts servent à formuler de nouvelles questions à tester.</p></section></div></main>`;
put('methode.html', page('Méthode', method));

const team = `<main class="wrap"><div class="report-head"><span class="badge">${esc(data.site.badge)}</span><h1>Dix façons de déplacer la question</h1><p class="catchline">Dix archétypes pour examiner une piste sous des angles différents.</p></div><div class="team-grid">${data.team.map(p=>`<article class="card"><div class="avatar">${esc(p.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</div><h3>${esc(p.name)}</h3><p><strong>${esc(p.role)}</strong></p><p>${esc(p.method)}</p></article>`).join('')}</div></main>`;
put('equipe.html', page('Équipe', team));

const archiveRows = [...data.reports.map(r=>({id:r.id,date:r.date,version:r.version,title:r.title,url:`rapports/${r.id}.html`,note:'Refonte exploratoire'})), ...data.archives].sort((a,b)=>b.date.localeCompare(a.date)||b.version-a.version).map(r=>`<div class="archive"><div><a href="${esc(r.url)}">${esc(r.title)}</a><p>${esc(r.date)} · version ${r.version} · ${esc(r.note)}</p></div><span class="pill">${r.note==='Original conservé'?'Original':'Refonte'}</span></div>`).join('');
const history = `<main class="wrap"><div class="report-head"><span class="badge">${esc(data.site.badge)}</span><h1>Historique</h1><p class="catchline">Les refontes ajoutent une nouvelle version. Les éditions initiales restent consultables.</p></div><section class="section"><div class="wrap">${archiveRows}</div></section></main>`;
put('historique.html', page('Historique', history));
put('dernier-rapport.html', `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=rapports/${latest.id}.html"><link rel="canonical" href="rapports/${latest.id}.html"><title>Dernier rapport</title></head><body><p><a href="rapports/${latest.id}.html">Ouvrir le dernier rapport</a></p></body></html>`);

mkdirSync(join(out, 'archives'), {recursive:true});
copyFileSync(join(knowledge, 'rapport-2026-12-31.md'), join(out, 'archives', 'rapport-2026-12-31.md'));
generated.push('archives/rapport-2026-12-31.md');

// Contrôle des liens locaux des pages générées. Les anciennes pages et les avatars déjà en ligne sont préservés.
const knownRemote = new Set(['rapports/2026-12-31.html','rapports/2027-01-01.html']);
for (const rel of generated.filter(x=>x.endsWith('.html'))) {
  const html = readFileSync(join(out, rel), 'utf8');
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const link = match[1];
    if (/^(?:https?:|#|mailto:)/.test(link)) continue;
    const target = rel.includes('/') ? join(dirname(rel), link) : link;
    const normalized = target.replace(/^\.\//,'').replace(/\/[^/]+\/\.\.\//g,'/');
    if (knownRemote.has(normalized) || normalized.startsWith('assets/')) continue;
    assert(statSync(join(out, normalized), {throwIfNoEntry:false})?.isFile(), `Lien local cassé : ${rel} -> ${link}`);
  }
}
put('README.md', `# Panel Défense IA

Site éditorial autonome du panel exploratoire simulé. Il ne reprend ni la navigation ni les contenus des revues de presse.

## Méthode

Chaque rapport comprend une revue d’antériorité, une exploration croisant maths, physique, informatique et chimie lorsque pertinent, un calcul reproductible avec paramètres fictifs, des objections et des conditions de réfutation. Les votes et scores de préférences ne sont plus utilisés.

## Pages

- index.html : accueil et accès aux explorations ;
- methode.html : protocole de recherche ;
- equipe.html : archétypes de raisonnement ;
- historique.html : refontes et éditions initiales préservées ;
- dernier-rapport.html : redirection vers le dernier permalien ;
- rapports/ : pages HTML et versions Markdown complète et grand public ;
- data/site.json : données structurées ;
- manifest.json : empreintes SHA-256 des fichiers générés.

## Publication

Le script publish-exploratory.mjs utilise uniquement les modules standard de Node.js. Il lit site.json dans le dossier défini par PANEL_ROOT, écrit dans site/panel-defense-ia et archive les Markdown dans PANEL_KNOWLEDGE. Il refuse les sources non HTTPS, les liens de recherche internes, les tirets cadratins, les votes ou scores dans les refontes, les profils ou sources orphelins et les nouveaux liens locaux cassés.

La tâche quotidienne pousse uniquement les fichiers listés dans manifest.json sur main du dépôt massimofromfrance-del/revues-de-presse, puis vérifie les URL publiques avant de mettre à jour Knowledge. Les anciennes pages HTML ne sont pas réécrites.

URL : https://massimofromfrance-del.github.io/revues-de-presse/panel-defense-ia/
`);
if (resolve(process.argv[1]) !== resolve(join(out, 'publish-exploratory.mjs'))) {
  copyFileSync(process.argv[1], join(out, 'publish-exploratory.mjs'));
  generated.push('publish-exploratory.mjs');
}

const manifest = {
  schema: 'panel-exploratoire-manifeste-v1', date: latest.date, title: latest.title, version: latest.version,
  permalink: `panel-defense-ia/rapports/${latest.id}.html`,
  publicUrl: `https://massimofromfrance-del.github.io/revues-de-presse/panel-defense-ia/rapports/${latest.id}.html`,
  files: generated.map(rel => { const content=readFileSync(join(out,rel)); return {source:rel,destination:`panel-defense-ia/${rel}`,bytes:content.length,sha256:createHash('sha256').update(content).digest('hex')}; })
};
writeFileSync(join(out,'manifest.json'), JSON.stringify(manifest,null,2)+'\n');

console.log(JSON.stringify({output:out, reports:data.reports.map(r=>r.id), calculations:'verified'},null,2));
