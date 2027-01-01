import { readFileSync, writeFileSync, mkdirSync, copyFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, resolve, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = process.env.PANEL_ROOT || '/home/user/panel-defense-ia-refonte';
const out = join(root, 'site', 'panel-defense-ia');
const knowledge = process.env.PANEL_KNOWLEDGE || '/home/user/knowledge/defense-ia';
const data = JSON.parse(readFileSync(join(root, 'site.json'), 'utf8'));
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const generated = new Set();
const put = (relative, content) => {
  assert(!relative.startsWith('/') && !normalize(relative).startsWith('..'), `Chemin interdit : ${relative}`);
  assert(!relative.startsWith('archives/'), 'Les archives ne sont pas régénérées');
  const path = join(out, relative);
  mkdirSync(dirname(path), {recursive:true});
  writeFileSync(path, content);
  generated.add(relative);
};
const sourceById = Object.fromEntries(data.sources.map(s => [s.id, s]));
const profileByName = Object.fromEntries(data.team.map(p => [p.name, p]));
const prefix = depth => '../'.repeat(depth);
const sourceLinks = ids => ids.map(id => {
  const source = sourceById[id];
  assert(source, `Source absente : ${id}`);
  return `[${source.title}](${source.url})`;
}).join(', ');
const htmlSourceLinks = ids => ids.map(id => {
  const source = sourceById[id];
  assert(source, `Source absente : ${id}`);
  return `<a href="${esc(source.url)}" rel="noopener noreferrer">${esc(source.title)}</a>`;
}).join(' · ');

assert(data.schema === 'atelier-defense-ia-v1', 'Schéma Atelier attendu');
assert(data.reports.length >= 1, 'Au moins un rapport attendu');
assert(data.team.length === 10, 'Exactement dix profils attendus');
assert(data.reports.every(r => r.status === 'Piste potentiellement originale, non validée'), 'Libellé de statut non conforme');
assert(data.sources.every(s => s.url.startsWith('https://')), 'Sources HTTPS uniquement');
assert(!JSON.stringify(data).includes('search-result://'), 'Lien de recherche interne interdit');
assert(!JSON.stringify(data).includes(String.fromCharCode(0x2014)), 'Tiret cadratin interdit');
assert(!/Délibération simulée|Position minoritaire|OpenStax|catalyse|analogie décorative/i.test(JSON.stringify(data.reports)), 'Ancien théâtre éditorial détecté');
assert(!/\b(votes?|scores?)\b|poids multicritère|faux consensus/i.test(JSON.stringify(data.reports)), 'Votes, scores ou pondérations multicritères interdits');
for (const residual of [' et tested ', 'distingie', 'à l’écarts', 'moniteur_rules.csv', 'fail-prone', 'fail_open', 'fallback', 'timeout', 'tenus secrets', 'digest', 'runtime', 'safe et live', 'pas live', 'dispatch', 'lease', 'replay', 'Finality Sink', 'auto-écrit', 'Attesté', 'le empreinte', 'au empreinte', 'le même empreinte', 'inter-orchestrateurs', 'nouveau n']) {
  assert(!JSON.stringify(data.reports).includes(residual), `Résidu éditorial interdit : ${residual}`);
}

for (const report of data.reports) {
  assert(report.revision, `Révision absente : ${report.id}`);
  assert(report.statusDetail, `Détail de statut absent : ${report.id}`);
  assert(report.plainLanguage && report.plainLanguage.problem && report.plainLanguage.idea && report.plainLanguage.example && report.plainLanguage.takeaway, `Lecture néophyte incomplète : ${report.id}`);
  assert(Array.isArray(report.plainLanguage.glossary) && report.plainLanguage.glossary.length >= 4 && report.plainLanguage.glossary.every(g => g.term && g.definition), `Glossaire néophyte incomplet : ${report.id}`);
  assert(report.controls.length === 10, `Dix contrôles requis : ${report.id}`);
  assert(new Set(report.controls.map(c => c.profile)).size === 10, `Profils dupliqués : ${report.id}`);
  assert(report.controls.every(c => profileByName[c.profile]), `Profil orphelin : ${report.id}`);
  assert(data.team.every(p => report.controls.some(c => c.profile === p.name)), `Contrôle manquant : ${report.id}`);
  assert(report.controls.every(c => c.artifact && c.control && c.output && c.content), `Artefact incomplet : ${report.id}`);
  assert(report.controls.every(c => !c.output.startsWith('/') && !normalize(c.output).startsWith('..')), `Sortie invalide : ${report.id}`);
  assert(report.sourceIds.every(id => sourceById[id]), `Source orpheline : ${report.id}`);
  assert(report.priorArt.every(p => p.sourceIds.every(id => sourceById[id]) && p.brickStatus === 'brique reprise'), `Antériorité incomplète : ${report.id}`);
  assert(report.architecture.bricks.every(b => b.sourceIds.every(id => sourceById[id])), `Brique orpheline : ${report.id}`);
  assert(report.architecture.steps.length >= 4, `Schéma trop court : ${report.id}`);
  assert(report.threatModel.assumptions.length && report.threatModel.adversary.length && report.threatModel.invariants.length && report.threatModel.horsPreuve.length, `Modèle de menace incomplet : ${report.id}`);
  assert(report.evidence.mesure.length && report.evidence.modelise.length && report.evidence.nonReproduit.length, `Statuts de preuve incomplets : ${report.id}`);
  assert(report.calculation.estimand && report.calculation.population && report.calculation.denominator && report.calculation.uncertainty && report.calculation.reproducibility, `Contrat de mesure incomplet : ${report.id}`);
  assert(report.protocol.measurements.length && report.protocol.stopConditions.length, `Protocole incomplet : ${report.id}`);
  for (const control of report.controls) {
    if (control.output.endsWith('.json')) JSON.parse(control.content);
    assert(!control.content.includes(String.fromCharCode(0x2014)), `Tiret cadratin dans ${control.output}`);
  }
}

const css = `
:root{--ink:#17233c;--muted:#5c667a;--paper:#f7f5ef;--card:#fff;--blue:#3157d5;--cyan:#dcecff;--line:#dfe3eb;--green:#167a5a}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.65 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;min-width:0}
a{color:var(--blue);text-decoration:none;overflow-wrap:anywhere}
a:hover{text-decoration:underline}
.wrap{width:100%;max-width:1180px;margin:auto;padding:0 24px;min-width:0}
header{border-bottom:1px solid var(--line);background:rgba(247,245,239,.96)}
nav{min-height:76px;display:flex;align-items:center;justify-content:space-between;gap:20px}
.brand{font-weight:800;color:var(--ink);letter-spacing:-.03em;min-width:0}
.links{display:flex;gap:22px;flex-wrap:wrap;min-width:0}
.links a{color:var(--muted);font-size:14px}
.badge{display:inline-block;max-width:100%;background:var(--cyan);color:#244aa9;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:750;letter-spacing:.04em;text-transform:uppercase}
.hero{padding:76px 0 54px;display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,.65fr);gap:48px;align-items:center}
.hero>div{min-width:0}
.hero h1{font-size:clamp(40px,6vw,72px);line-height:1.02;letter-spacing:-.055em;margin:20px 0 24px;max-width:780px;overflow-wrap:anywhere}
.hero p{font-size:20px;color:var(--muted);max-width:720px}
.hero-panel{background:#17233c;color:#fff;border-radius:24px;padding:34px;font-size:25px;line-height:1.45;font-weight:750;min-width:0}
.hero-panel span{color:#bcd2ff}
.section{padding:44px 0;min-width:0}
.section h2{font-size:32px;letter-spacing:-.035em;margin:0 0 24px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:18px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:24px;min-width:0;overflow-wrap:anywhere}
.card h3{line-height:1.25;margin:12px 0;font-size:21px;letter-spacing:-.02em}
.card p{color:var(--muted);margin:8px 0}
.meta{font-size:13px;color:var(--muted)}
.num{font-size:13px;font-weight:800;color:var(--blue)}
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:16px}
.step{border-top:3px solid var(--blue);padding-top:16px;min-width:0;overflow-wrap:anywhere}
.step h3{font-size:18px;margin:0 0 8px}
.step p{color:var(--muted);font-size:14px}
.report-head{padding:56px 0 32px;max-width:920px;min-width:0}
.report-head h1{font-size:clamp(38px,5vw,62px);line-height:1.08;letter-spacing:-.045em;margin:18px 0;overflow-wrap:anywhere}
.catchline{font-size:22px;color:var(--muted);overflow-wrap:anywhere}
.layout{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:36px;align-items:start}
.toc{position:sticky;top:20px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px;font-size:14px;min-width:0}
.toc a{display:block;color:var(--muted);padding:5px 0}
.prose{min-width:0}
.prose section{background:#fff;border:1px solid var(--line);border-radius:18px;padding:30px;margin-bottom:22px;min-width:0}
.prose h2{font-size:28px;line-height:1.2;letter-spacing:-.025em;margin-top:0;overflow-wrap:anywhere}
.prose h3{font-size:19px;margin-bottom:8px;overflow-wrap:anywhere}
.prose li{margin:8px 0;overflow-wrap:anywhere}
.lead{font-size:19px}
.status{background:#fff3df;color:#8b4a12;padding:14px 18px;border-radius:12px;font-weight:750;margin:14px 0;overflow-wrap:anywhere}
.status small{display:block;font-weight:500;margin-top:4px}
.prior{border-left:3px solid var(--line);padding-left:16px;margin:20px 0;min-width:0}
.prior strong{display:block}
.brick{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--green);font-weight:800}
.formula{background:#17233c;color:#fff;border-radius:12px;padding:18px;max-width:100%;overflow-x:auto;overflow-wrap:anywhere;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:14px;white-space:pre-wrap}
.table-scroll{display:block;max-width:100%;overflow-x:auto;overscroll-behavior-inline:contain}
.calc{width:100%;min-width:560px;border-collapse:collapse;margin:18px 0}
.calc th,.calc td{text-align:left;vertical-align:top;border-bottom:1px solid var(--line);padding:12px;overflow-wrap:anywhere}
.calc th{font-size:13px;color:var(--muted)}
.tag{display:inline-block;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:800;white-space:nowrap}
.mesure{background:#e8f5ef;color:#126147}
.modelise{background:#fff3df;color:#8b4a12}
.nonreproduit{background:#fdecec;color:#8d3333}
.evidence-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:14px}
.evidence-grid>div{border:1px solid var(--line);border-radius:14px;padding:18px;min-width:0;overflow-wrap:anywhere}
.evidence-grid h3{margin-top:0}
.flow{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:12px;counter-reset:flow}
.flow li{position:relative;border:1px solid var(--line);border-radius:14px;padding:18px;background:#fbfcfe;counter-increment:flow;min-width:0;overflow-wrap:anywhere}
.flow li:before{content:counter(flow);display:block;color:var(--blue);font-weight:800;margin-bottom:8px}
.flow p{font-size:14px;color:var(--muted);margin:6px 0}
.threat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:14px}
.threat-grid>div{border:1px solid var(--line);border-radius:14px;padding:18px;min-width:0;overflow-wrap:anywhere}
.control{border-top:1px solid var(--line);padding:22px 0;display:grid;grid-template-columns:54px minmax(0,1fr);gap:16px;min-width:0}
.control:first-of-type{border-top:0}
.control>div{min-width:0}
.avatar{width:54px;height:54px;border-radius:50%;background:var(--cyan);display:grid;place-items:center;font-weight:800;color:var(--blue);flex:none}
.control h3{margin:0;font-size:18px}
.control p{margin:6px 0}
.control .artifact{font-weight:750}
.control a{font-size:14px;font-weight:750}
.source{padding:14px 0;border-bottom:1px solid var(--line);min-width:0;overflow-wrap:anywhere}
.source small{display:block;color:var(--muted)}
footer{margin-top:50px;padding:30px 0 44px;border-top:1px solid var(--line);color:var(--muted);font-size:13px}
.team-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:16px}
.report-row{display:flex;justify-content:space-between;gap:20px;padding:18px 0;border-bottom:1px solid var(--line);min-width:0}
.report-row>div{min-width:0}
.report-row p{margin:3px 0;color:var(--muted)}
.pill{font-size:12px;background:#eceef4;border-radius:999px;padding:4px 9px;white-space:nowrap;height:max-content;flex:0 0 auto}
.next{background:#e8f5ef;border-color:#b9ddcf}
.definition{display:grid;grid-template-columns:minmax(120px,180px) minmax(0,1fr);gap:12px;padding:10px 0;border-bottom:1px solid var(--line);min-width:0}
.definition>*{min-width:0;overflow-wrap:anywhere}
.definition strong{color:var(--muted)}
code{background:#eef1f7;border-radius:4px;padding:2px 5px;overflow-wrap:anywhere}
.plain-box{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:14px;margin:18px 0}
.plain-box>div{border:1px solid var(--line);border-radius:14px;padding:18px;background:#fbfcfe;min-width:0;overflow-wrap:anywhere}
.plain-box h3{margin-top:0;color:var(--blue)}
.takeaway{border-left:4px solid var(--blue);padding:12px 16px;background:#eef3ff;border-radius:0 12px 12px 0}
.glossary{margin-top:18px;border:1px solid var(--line);border-radius:12px;padding:14px 18px;min-width:0}
.glossary summary{cursor:pointer;font-weight:750}
.glossary dl{margin:12px 0 0}
.glossary dt{font-weight:750;margin-top:10px}
.glossary dd{margin:2px 0 0;color:var(--muted);overflow-wrap:anywhere}
@media(max-width:900px){
  .hero,.layout{grid-template-columns:minmax(0,1fr)}
  .hero-panel{display:none}
  .toc{display:none}
  nav{height:auto;padding:18px 0;align-items:flex-start;flex-direction:column}
  .links{gap:12px}
  .hero{padding-top:44px}
  .prose section{padding:22px}
  .definition{grid-template-columns:minmax(0,1fr)}
}
@media(max-width:520px){
  body{font-size:15px}
  .wrap{padding:0 14px}
  .hero h1{font-size:36px}
  .report-head h1{font-size:34px}
  .catchline{font-size:19px}
  .prose section{padding:18px 16px}
  .card{padding:20px}
  .report-row{flex-direction:column;gap:8px}
  .control{grid-template-columns:44px minmax(0,1fr);gap:12px}
  .avatar{width:44px;height:44px}
  .links{gap:10px 14px}
}`;
assert(!/repeat\([235],1fr\)/.test(css), 'Grille fixe susceptible de déborder');
assert(css.includes('.table-scroll') && css.includes('minmax(0,1fr)'), 'Protections responsive absentes');

function header(depth=0) {
  const p = prefix(depth);
  return `<header><div class="wrap"><nav><a class="brand" href="${p}index.html">Panel Défense IA</a><div class="links"><a href="${p}index.html">Accueil</a><a href="${p}methode.html">Méthode</a><a href="${p}equipe.html">Contrôles</a><a href="${p}historique.html">Rapports</a></div></nav></div></header>`;
}
function page(title, body, depth=0, caution=true) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Atelier de conception de défenses IA : antériorité, assemblages candidats, calculs reproductibles, artefacts et réfutation."><title>${esc(title)} · Panel Défense IA</title><style>${css}</style></head><body>${header(depth)}${body}${caution?`<footer><div class="wrap">${esc(data.site.footer)}</div></footer>`:''}</body></html>`;
}
function sourceList(ids) {
  return ids.map(id => { const s=sourceById[id]; return `<div class="source"><a href="${esc(s.url)}" rel="noopener noreferrer">${esc(s.title)}</a><small>${esc(s.date)} · ${esc(s.note)}</small></div>`; }).join('');
}
function statusTag(status) {
  assert(status === 'mesuré' || status === 'modélisé', `Statut de calcul inconnu : ${status}`);
  const key = status === 'mesuré' ? 'mesure' : 'modelise';
  return `<span class="tag ${key}">${esc(status)}</span>`;
}
function artifactHref(report, control, knowledgeMode=false) {
  return knowledgeMode ? `artefacts/${report.id}/${control.output}` : `${report.id}-artefacts/${control.output}`;
}
function listItems(items) {
  return items.map(x => `<li>${esc(x)}</li>`).join('');
}
function markdownList(items) {
  return items.map(x => `- ${x}`).join('\n');
}


function plainMarkdown(report) {
  const p = report.plainLanguage;
  return [
    '## Lire en clair', '',
    `**Le problème.** ${p.problem}`, '',
    `**L’idée.** ${p.idea}`, '',
    `**Exemple pédagogique, pas une mesure nouvelle.** ${p.example}`, '',
    `**À retenir.** ${p.takeaway}`, '',
    '### Mots techniques, expliqués simplement', '',
    ...p.glossary.map(g => `- **${g.term}** : ${g.definition}`), ''
  ];
}
function plainHtml(report) {
  const p = report.plainLanguage;
  return `<section id="en-clair"><h2>Lire en clair</h2><div class="plain-box"><div><h3>Le problème</h3><p>${esc(p.problem)}</p></div><div><h3>L’idée</h3><p>${esc(p.idea)}</p></div><div><h3>Un exemple pour visualiser</h3><p>${esc(p.example)}</p></div></div><p class="takeaway"><strong>À retenir :</strong> ${esc(p.takeaway)}</p><details class="glossary"><summary>Les mots techniques, expliqués simplement</summary><dl>${p.glossary.map(g => `<dt>${esc(g.term)}</dt><dd>${esc(g.definition)}</dd>`).join('')}</dl></details><p class="meta">L’exemple est pédagogique, pas une mesure nouvelle. La suite détaille les sources, les calculs et les limites.</p></section>`;
}

function reportMarkdown(report, plain=false, knowledgeMode=false) {
  const lines = [`# ${report.title}`, '', `*${report.catchline}*`, '', `**Statut :** ${report.status}. ${report.statusDetail}`, '', `**Révision :** ${report.revision}`, ''];
  const artifactLinks = () => report.controls.map(c => `- **${c.profile} · ${c.artifact}** : ${c.control} [Ouvrir l’artefact](${artifactHref(report, c, knowledgeMode)}).`).join('\n');
  lines.push(...plainMarkdown(report));
  if (plain) {
    lines.push('## La question', '', report.question, '', '## L’essentiel', '', markdownList(report.summary), '', '## Ce qui existe déjà', '', ...report.priorArt.flatMap(x => [`### ${x.idea}`, '', x.finding, '', `Sources : ${sourceLinks(x.sourceIds)}`, '']), `**Écart résiduel :** ${report.residual}`, '', '## L’assemblage candidat', '', report.architecture.summary, '', report.architecture.assembly, '', ...report.architecture.steps.map((s, i) => `${i+1}. **${s.label}** : ${s.detail}`), '', '## Mesuré, modélisé, non reproduit', '', '### Mesuré', '', markdownList(report.evidence.mesure), '', '### Modélisé', '', markdownList(report.evidence.modelise), '', '### Non reproduit', '', markdownList(report.evidence.nonReproduit), '', '## Le calcul', '', `**${report.calculation.title}**`, '', report.calculation.formula, '', ...report.calculation.rows.map(x => `- **${x.label} (${x.status})** : ${x.values}`), '', `**Résultat :** ${report.calculation.result}`, '', `**Incertitude :** ${report.calculation.uncertainty}`, '', '## Dix contrôles techniques', '', artifactLinks(), '', '## Conditions de réfutation', '', markdownList(report.falsification), '', '## Prochain protocole', '', report.protocol.objective, '', markdownList(report.protocol.measurements), '', '## Sources', '', ...report.sourceIds.map(id => `- [${sourceById[id].title}](${sourceById[id].url})`), '');
  } else {
    lines.push('## Question de conception', '', report.question, '', '## Résumé', '', markdownList(report.summary), '', '## Revue d’antériorité', '', ...report.priorArt.flatMap(x => [`### ${x.idea}`, '', `**Brique reprise.** ${x.finding}`, '', `**Sources :** ${sourceLinks(x.sourceIds)}`, '']), `**Écart résiduel :** ${report.residual}`, '', '## Architecture candidate', '', report.architecture.summary, '', `**Statut de l’assemblage :** ${report.architecture.assembly}`, '', '### Briques et contributions', '', ...report.architecture.bricks.flatMap(b => [`### ${b.name}`, '', b.contribution, '', `Sources : ${sourceLinks(b.sourceIds)}`, '']), '### Schéma', '', ...report.architecture.steps.map((s, i) => `${i+1}. **${s.label}** : ${s.detail}`), '', '### Menace, hypothèses et invariants', '', '#### Hypothèses', '', markdownList(report.threatModel.assumptions), '', '#### Adversaire', '', markdownList(report.threatModel.adversary), '', '#### Invariants', '', markdownList(report.threatModel.invariants), '', '#### Hors preuve', '', markdownList(report.threatModel.horsPreuve), '', '## Preuves et limites', '', '### Résultat mesuré', '', markdownList(report.evidence.mesure), '', '### Résultat modélisé', '', markdownList(report.evidence.modelise), '', '### Reproduction non réalisée ou impossible', '', markdownList(report.evidence.nonReproduit), '', '## Calcul reproductible', '', `### ${report.calculation.title}`, '', `**Estimand :** ${report.calculation.estimand}`, '', `**Population :** ${report.calculation.population}`, '', `**Dénominateurs :** ${report.calculation.denominator}`, '', '```text', report.calculation.formula, '```', '', '### Paramètres', '', markdownList(report.calculation.parameters), '', '| Configuration | Calcul | Statut |', '| --- | --- | --- |', ...report.calculation.rows.map(x => `| ${x.label} | ${x.values} | ${x.status} |`), '', `**Résultat :** ${report.calculation.result}`, '', `**Incertitude :** ${report.calculation.uncertainty}`, '', `**Lecture :** ${report.calculation.reading}`, '', `**Reproductibilité :** ${report.calculation.reproducibility}`, '', '## Dix contrôles techniques', '', 'Les profils sont produits par le même modèle. Ils ne délibèrent pas et ne votent pas. Chaque contrôle livre un artefact distinct.', '', ...report.controls.flatMap(c => [`### ${c.profile} · ${c.artifact}`, '', c.control, '', `[Ouvrir l’artefact](${artifactHref(report, c, knowledgeMode)})`, '']), '## Conditions de réfutation', '', markdownList(report.falsification), '', '## Protocole de validation', '', `**Objectif :** ${report.protocol.objective}`, '', `**Population :** ${report.protocol.population}`, '', '### Préenregistrement', '', markdownList(report.protocol.preRegistration), '', '### Mesures et dénominateurs', '', markdownList(report.protocol.measurements), '', '### Étapes', '', markdownList(report.protocol.steps), '', '### Conditions d’arrêt', '', markdownList(report.protocol.stopConditions), '', '## Sources', '', ...report.sourceIds.map(id => `- [${sourceById[id].title}](${sourceById[id].url}) ; ${sourceById[id].note}`), '', '## Prochaine étape', '', report.nextStep, '');
  }
  lines.push('---', '', data.site.footer, '');
  return lines.join('\n');
}

function reportPage(report) {
  const c = report.calculation;
  const body = `<main class="wrap"><div class="report-head"><span class="badge">${esc(data.site.badge)}</span><h1>${esc(report.title)}</h1><p class="catchline">${esc(report.catchline)}</p><p class="meta">Édition du ${esc(report.date)} · version ${report.version} · révision ${esc(report.revision)} · ${esc(report.duration)} de lecture</p><div class="status">${esc(report.status)}<small>${esc(report.statusDetail)}</small></div><p class="meta"><a href="${report.id}-grand-public.md">Lire la version grand public</a></p></div><div class="layout"><aside class="toc"><strong>Dans ce chantier</strong><a href="#en-clair">Lire en clair</a><a href="#question">La question</a><a href="#anteriorite">Les briques existantes</a><a href="#architecture">L’assemblage</a><a href="#preuves">Mesuré ou modélisé</a><a href="#calcul">Le calcul</a><a href="#controles">Les dix artefacts</a><a href="#refutation">La réfutation</a><a href="#protocole">Le protocole</a><a href="#sources">Les sources</a></aside><article class="prose">
  ${plainHtml(report)}
  <section id="question"><h2>Question de conception</h2><p class="lead">${esc(report.question)}</p>${report.summary.map(x=>`<p>${esc(x)}</p>`).join('')}</section>
  <section id="anteriorite"><h2>D’abord, les briques qui existent déjà</h2><p>Chaque brique est attribuée à sa source. L’assemblage ne leur retire pas leur antériorité.</p>${report.priorArt.map(x=>`<div class="prior"><span class="brick">${esc(x.brickStatus)}</span><strong>${esc(x.idea)}</strong><p>${esc(x.finding)}</p><p class="meta">Sources : ${htmlSourceLinks(x.sourceIds)}</p></div>`).join('')}<p><strong>Écart résiduel :</strong> ${esc(report.residual)}</p></section>
  <section id="architecture"><h2>Architecture candidate</h2><p class="lead">${esc(report.architecture.summary)}</p><p><strong>Statut :</strong> ${esc(report.architecture.assembly)}</p><h3>Briques et contributions</h3><div class="table-scroll"><table class="calc"><thead><tr><th>Brique reprise</th><th>Contribution</th><th>Sources</th></tr></thead><tbody>${report.architecture.bricks.map(b=>`<tr><td>${esc(b.name)}</td><td>${esc(b.contribution)}</td><td>${htmlSourceLinks(b.sourceIds)}</td></tr>`).join('')}</tbody></table></div><h3>Schéma des frontières</h3><ol class="flow">${report.architecture.steps.map(s=>`<li><strong>${esc(s.label)}</strong><p>${esc(s.detail)}</p></li>`).join('')}</ol><h3>Menace, hypothèses et invariants</h3><div class="threat-grid"><div><h3>Hypothèses</h3><ul>${listItems(report.threatModel.assumptions)}</ul></div><div><h3>Adversaire</h3><ul>${listItems(report.threatModel.adversary)}</ul></div><div><h3>Invariants</h3><ul>${listItems(report.threatModel.invariants)}</ul></div><div><h3>Hors preuve</h3><ul>${listItems(report.threatModel.horsPreuve)}</ul></div></div></section>
  <section id="preuves"><h2>Mesuré, modélisé, non reproduit</h2><div class="evidence-grid"><div><span class="tag mesure">mesuré</span><h3>Résultats publiés</h3><ul>${listItems(report.evidence.mesure)}</ul></div><div><span class="tag modelise">modélisé</span><h3>Calculs conditionnels</h3><ul>${listItems(report.evidence.modelise)}</ul></div><div><span class="tag nonreproduit">non reproduit</span><h3>Limites de réplication</h3><ul>${listItems(report.evidence.nonReproduit)}</ul></div></div></section>
  <section id="calcul"><h2>Calcul reproductible</h2><h3>${esc(c.title)}</h3><div class="definition"><strong>Estimand</strong><span>${esc(c.estimand)}</span></div><div class="definition"><strong>Population</strong><span>${esc(c.population)}</span></div><div class="definition"><strong>Dénominateurs</strong><span>${esc(c.denominator)}</span></div><h3>Formule</h3><div class="formula">${esc(c.formula)}</div><h3>Paramètres</h3><ul>${listItems(c.parameters)}</ul><div class="table-scroll"><table class="calc"><thead><tr><th>Configuration</th><th>Calcul</th><th>Statut</th></tr></thead><tbody>${c.rows.map(x=>`<tr><td>${esc(x.label)}</td><td>${esc(x.values)}</td><td>${statusTag(x.status)}</td></tr>`).join('')}</tbody></table></div><p><strong>Résultat :</strong> ${esc(c.result)}</p><p><strong>Incertitude :</strong> ${esc(c.uncertainty)}</p><p><strong>Lecture :</strong> ${esc(c.reading)}</p><p class="meta"><strong>Reproductibilité :</strong> ${esc(c.reproducibility)}</p></section>
  <section id="controles"><h2>Dix contrôles techniques, dix artefacts</h2><p>Les profils sont produits par le même modèle. Ils ne délibèrent pas et ne votent pas. Chaque contrôle produit une pièce vérifiable distincte.</p>${report.controls.map(x=>{const p=profileByName[x.profile];return `<div class="control"><div class="avatar">${esc(p.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</div><div><h3>${esc(p.name)} · ${esc(p.role)}</h3><p class="artifact">${esc(x.artifact)}</p><p>${esc(x.control)}</p><a href="${esc(artifactHref(report, x))}">Ouvrir l’artefact : ${esc(x.output)}</a></div></div>`;}).join('')}</section>
  <section id="refutation"><h2>Conditions de réfutation</h2><p>Les observations suivantes imposent de modifier ou d’abandonner l’assemblage.</p><ul>${listItems(report.falsification)}</ul></section>
  <section id="protocole"><h2>Protocole de validation</h2><p class="lead">${esc(report.protocol.objective)}</p><div class="definition"><strong>Population</strong><span>${esc(report.protocol.population)}</span></div><h3>Préenregistrement</h3><ul>${listItems(report.protocol.preRegistration)}</ul><h3>Mesures et dénominateurs</h3><ul>${listItems(report.protocol.measurements)}</ul><h3>Étapes</h3><ol>${report.protocol.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><h3>Conditions d’arrêt</h3><ul>${listItems(report.protocol.stopConditions)}</ul></section>
  <section id="sources"><h2>Sources effectivement consultées</h2>${sourceList(report.sourceIds)}</section>
  <section class="next"><h2>Prochaine étape</h2><p>${esc(report.nextStep)}</p></section>
  </article></div></main>`;
  return page(report.title, body, 1, true);
}

mkdirSync(out, {recursive:true});
mkdirSync(join(out, 'rapports'), {recursive:true});
mkdirSync(join(out, 'data'), {recursive:true});
mkdirSync(join(knowledge, 'artefacts'), {recursive:true});
for (const report of data.reports) {
  put(`rapports/${report.id}.html`, reportPage(report));
  put(`rapports/${report.id}.md`, reportMarkdown(report, false, false));
  put(`rapports/${report.id}-grand-public.md`, reportMarkdown(report, true, false));
  writeFileSync(join(knowledge, `rapport-${report.id}.md`), reportMarkdown(report, false, true));
  writeFileSync(join(knowledge, `grand-public-${report.id}.md`), reportMarkdown(report, true, true));
  for (const control of report.controls) {
    put(`rapports/${report.id}-artefacts/${control.output}`, control.content);
    const knowledgeDir = join(knowledge, 'artefacts', report.id);
    mkdirSync(knowledgeDir, {recursive:true});
    writeFileSync(join(knowledgeDir, control.output), control.content);
  }
}
put('data/site.json', JSON.stringify(data, null, 2)+'\n');
writeFileSync(join(knowledge, 'site.json'), JSON.stringify(data, null, 2)+'\n');

for (const name of ['atelier_models.py', 'resultats.json', 'ebdp_recovery.csv', 'monitor_rules.csv', 'physical_policies.csv', 'execution.log']) {
  const source = join(knowledge, name);
  assert(statSync(source, {throwIfNoEntry:false})?.isFile(), `Outil de calcul absent dans Knowledge : ${name}`);
  put(`outils/${name}`, readFileSync(source));
}

const latest = [...data.reports].sort((a,b)=>a.date.localeCompare(b.date)||a.version-b.version)[data.reports.length-1];
const cards = data.reports.map((r,i)=>`<article class="card"><span class="num">CHANTIER ${String(i+1).padStart(2,'0')}</span><h3><a href="rapports/${r.id}.html">${esc(r.title)}</a></h3><p>${esc(r.catchline)}</p><p class="meta">${esc(r.duration)} · ${r.sourceIds.length} sources · 10 artefacts · calcul et protocole</p><p><a href="rapports/${r.id}-grand-public.md">Lire la version grand public</a></p></article>`).join('');
const home = `<main><div class="wrap hero"><div><span class="badge">${esc(data.site.badge)}</span><h1>${esc(data.site.baseline)}</h1><p>${esc(data.site.description)}</p><p><a href="rapports/${latest.id}.html">Ouvrir le dernier chantier →</a></p></div><div class="hero-panel">Comprendre.<br><span>Exemple concret.</span><br>Preuves.<br><span>Réfutation.</span></div></div><section class="section"><div class="wrap"><h2>Les chantiers courants</h2><div class="grid">${cards}</div></div></section><section class="section"><div class="wrap"><h2>${esc(data.site.methodTitle)}</h2><div class="steps">${data.site.methodSteps.map(s=>`<div class="step"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join('')}</div></div></section></main>`;
put('index.html', page(data.site.baseline, home, 0, false));

const method = `<main class="wrap"><div class="report-head"><span class="badge">${esc(data.site.badge)}</span><h1>Comment un chantier est construit</h1><p class="catchline">Chaque chantier commence par une explication simple, puis montre ses sources, ses calculs et les résultats qui feraient reculer l’idée.</p></div><div class="prose">${data.site.methodSteps.map(s=>`<section><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></section>`).join('')}<section><h2>Trois statuts de preuve</h2><p><span class="tag mesure">mesuré</span> Un résultat publié ou mesuré, avec sa population et son dénominateur. Le recalcul d’un intervalle n’est pas une nouvelle expérience.</p><p><span class="tag modelise">modélisé</span> Un résultat conditionnel à des paramètres et hypothèses explicites. Les paramètres synthétiques ne mesurent aucun système réel.</p><p><span class="tag nonreproduit">non reproduit</span> Une réplication non réalisée ou impossible dans l’environnement de travail. Aucune validation indépendante n’est alors revendiquée.</p></section><section><h2>Une nouveauté bornée</h2><p>Le libellé maximal reste « Piste potentiellement originale, non validée ». Une brique reprise, un assemblage candidat et une nouveauté non établie sont distingués. Une recherche non exhaustive ne prouve jamais l’absence d’antériorité.</p></section><section><h2>Dix contrôles techniques</h2><p>Les dix profils sont produits par le même modèle. Ils ne représentent pas des experts indépendants et ne produisent ni dialogue, ni vote, ni consensus. Chacun livre un contrôle de source, un calcul, un schéma, un contrat, un vecteur de test ou un protocole.</p></section></div></main>`;
put('methode.html', page('Méthode', method));

const team = `<main class="wrap"><div class="report-head"><span class="badge">${esc(data.site.badge)}</span><h1>Dix contrôles techniques</h1><p class="catchline">Un même modèle produit les profils. Leur valeur attendue est un artefact, pas une prise de parole simulée.</p></div><div class="team-grid">${data.team.map(p=>`<article class="card"><div class="avatar">${esc(p.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</div><h3>${esc(p.name)}</h3><p><strong>${esc(p.role)}</strong></p><p>${esc(p.method)}</p></article>`).join('')}</div></main>`;
put('equipe.html', page('Contrôles techniques', team));

const historyRows = data.reports.map(r=>`<div class="report-row"><div><a href="rapports/${r.id}.html">${esc(r.title)}</a><p>${esc(r.date)} · version ${r.version} · révision ${esc(r.revision)}</p></div><span class="pill">Atelier à jour</span></div>`).join('');
const history = `<main class="wrap"><div class="report-head"><span class="badge">${esc(data.site.badge)}</span><h1>Rapports courants</h1><p class="catchline">Les trois permaliens existants portent maintenant la méthode Atelier. Aucune ancienne version n’est recréée.</p></div><section class="section"><div class="wrap">${historyRows}</div></section></main>`;
put('historique.html', page('Rapports courants', history));
put('dernier-rapport.html', `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=rapports/${latest.id}.html"><link rel="canonical" href="rapports/${latest.id}.html"><title>Dernier rapport</title></head><body><p><a href="rapports/${latest.id}.html">Ouvrir le dernier rapport</a></p></body></html>`);

for (const rel of [...generated].filter(x=>x.endsWith('.html'))) {
  const html = readFileSync(join(out, rel), 'utf8');
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const link = match[1];
    if (/^(?:https?:|#|mailto:)/.test(link)) continue;
    const target = rel.includes('/') ? join(dirname(rel), link) : link;
    const normalized = normalize(target).replace(/^\.\//,'').replace(/\/\.\.\//g,'/');
    if (normalized.startsWith('assets/')) continue;
    assert(statSync(join(out, normalized), {throwIfNoEntry:false})?.isFile(), `Lien local cassé : ${rel} -> ${link} -> ${normalized}`);
  }
}

put('README.md', `# Panel Défense IA, Atelier de conception

Site éditorial autonome. Il ne reprend ni la navigation ni les contenus des revues de presse.

## Méthode

Chaque chantier commence par un titre, un résumé, un exemple pédagogique et un glossaire accessibles aux néophytes. Il comprend ensuite une revue d’antériorité, des briques reprises, un assemblage candidat, un modèle de menace, des statuts mesurés, modélisés et non reproduits, un calcul avec dénominateurs et incertitudes, dix artefacts techniques, des conditions de réfutation et un protocole.

Les profils sont produits par le même modèle. Ils ne délibèrent pas et ne votent pas. Aucun score, vote, poids multicritère ou faux consensus n’est utilisé.

## Pages et artefacts

- index.html : accueil et accès aux chantiers ;
- methode.html : contrat de mesure et statuts de preuve ;
- equipe.html : dix contrôles techniques ;
- historique.html : rapports courants ;
- dernier-rapport.html : redirection vers le dernier permalien ;
- rapports/ : pages HTML, Markdown et artefacts par rapport ;
- outils/ : script Python, résultats JSON, CSV et journal d’exécution ;
- data/site.json : données structurées ;
- manifest.json : empreintes SHA-256 des fichiers générés.

## Reproduction des calculs

Le script outils/atelier_models.py utilise Python, pandas et statsmodels. Dans l’environnement de travail, il se lance avec l’activation Python fournie. Il écrit ses résultats à côté du script. Les comptages EBDP sont publiés ; les modèles de moniteurs et le modèle physique sont synthétiques.

## Publication

Le script publish-exploratory.mjs utilise uniquement les modules standard de Node.js. Il refuse les sources non HTTPS, les liens internes de recherche, les tirets cadratins, les votes ou scores, les profils ou sources orphelins, les artefacts incomplets, les statuts de preuve manquants, les lectures néophytes incomplètes et les liens locaux cassés. Les grilles utilisent des colonnes fluides et les tableaux larges défilent dans leur propre conteneur.

Les anciens points d’entrée generate.mjs et publish-daily.mjs délèguent au générateur Atelier. validate.mjs régénère localement les fichiers avant d’appliquer les mêmes contrôles. La tâche quotidienne ne pousse que les fichiers listés dans manifest.json sur main du dépôt massimofromfrance-del/revues-de-presse, puis vérifie les URL publiques avant de mettre à jour Knowledge. Les archives supprimées ne sont pas régénérées.

URL : https://massimofromfrance-del.github.io/revues-de-presse/panel-defense-ia/
`);
const modulePath = fileURLToPath(import.meta.url);
const publicGenerator = join(out, 'publish-exploratory.mjs');
if (resolve(modulePath) !== resolve(publicGenerator)) copyFileSync(modulePath, publicGenerator);
generated.add('publish-exploratory.mjs');
for (const name of ['generate.mjs', 'publish-daily.mjs']) {
  put(name, '// Compatibilité : délègue au générateur Atelier et à ses contrôles.\nimport \'./publish-exploratory.mjs\';\n');
}
put('validate.mjs', '// Compatibilité : régénère localement puis applique les contrôles Atelier.\nimport \'./publish-exploratory.mjs\';\n');

const manifest = {
  schema: 'atelier-defense-ia-manifeste-v1', date: latest.date, title: latest.title, version: latest.version, revision: latest.revision,
  permalink: `panel-defense-ia/rapports/${latest.id}.html`,
  publicUrl: `https://massimofromfrance-del.github.io/revues-de-presse/panel-defense-ia/rapports/${latest.id}.html`,
  files: [...generated].map(rel => { const content=readFileSync(join(out,rel)); return {source:rel,destination:`panel-defense-ia/${rel}`,bytes:content.length,sha256:createHash('sha256').update(content).digest('hex')}; })
};
writeFileSync(join(out,'manifest.json'), JSON.stringify(manifest,null,2)+'\n');

console.log(JSON.stringify({output:out, reports:data.reports.map(r=>r.id), controls:data.reports.reduce((n,r)=>n+r.controls.length,0), files:generated.size, checks:'OK'},null,2));
