#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [sourceDir, outputDir, date] = process.argv.slice(2);
const fail = (message) => { throw new Error(message); };
const assert = (condition, message) => { if (!condition) fail(message); };
assert(sourceDir && outputDir && /^\d{4}-\d{2}-\d{2}$/.test(date || ''), 'Usage : node publish-daily.mjs <dossier-sources> <dossier-sortie> <AAAA-MM-JJ>');

const read = (file) => fs.readFileSync(file, 'utf8');
const clean = (text) => text
  .replaceAll('Aucune publication ni action sur un système réel n’a été effectuée.', 'La publication de ce rapport ne constitue pas une action sur un système d’IA réel.')
  .replaceAll('—', ',')
  .replaceAll('–', '-');
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const jsonForScript = (value) => JSON.stringify(value, null, 2).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');
const sha256 = (text) => crypto.createHash('sha256').update(text).digest('hex');

const paths = {
  full: path.join(sourceDir, `rapport-${date}.md`),
  public: path.join(sourceDir, `grand-public-${date}.md`),
  html: path.join(sourceDir, `panel-defense-ia-${date}.html`),
  data: path.join(sourceDir, 'site.json')
};
for (const [key, file] of Object.entries(paths)) assert(fs.existsSync(file), `Fichier source manquant (${key}) : ${file}`);

const fullMarkdown = clean(read(paths.full));
const publicMarkdown = clean(read(paths.public));
let template = clean(read(paths.html));
const site = JSON.parse(clean(read(paths.data)));
const matching = site.reports.filter((report) => report.date === date);
assert(matching.length === 1, `Le rapport ${date} doit être unique dans site.json.`);
const report = matching[0];
assert(report.title && report.nature && report.summary, 'Titre, nature et résumé obligatoires.');
assert(Array.isArray(report.rounds) && report.rounds.length === 3, 'Le rapport doit contenir exactement trois tours.');
const entries = report.rounds.flatMap((round) => {
  assert(Array.isArray(round.entries) && round.entries.length > 0, `Tour incomplet : ${round.title || 'sans titre'}`);
  return round.entries;
});
assert(entries.length >= 10, 'Au moins dix interventions sont requises.');
for (const entry of entries) {
  assert(entry.profile && entry.plain && entry.text, `Intervention incomplète : ${entry.profile || 'profil inconnu'}`);
}
assert(Array.isArray(report.quickSummary) && report.quickSummary.length >= 3, 'Résumé en deux minutes incomplet.');
assert(Array.isArray(report.glossary) && report.glossary.length >= 5, 'Glossaire incomplet.');
assert(Array.isArray(report.sourceIds) && report.sourceIds.length > 0, 'Sources manquantes.');
for (const id of report.sourceIds) {
  const source = site.sources.find((item) => item.id === id);
  assert(source && /^https:\/\//.test(source.url || ''), `Source absente ou non HTTPS : ${id}`);
}
assert(site.team?.length >= 2, 'Équipe simulée manquante.');

const criteria = report.vote?.criteria;
assert(Array.isArray(criteria) && criteria.length > 0, 'Critères de vote manquants.');
const weightTotal = criteria.reduce((sum, criterion) => sum + Number(criterion.weight), 0);
assert(weightTotal === 100, `Les poids totalisent ${weightTotal} %, pas 100 %.`);
assert(Array.isArray(report.vote.recommendations) && report.vote.recommendations.length > 0, 'Recommandations manquantes.');
const recommendationIds = new Set();
for (const recommendation of report.vote.recommendations) {
  assert(!recommendationIds.has(recommendation.id), `Recommandation dupliquée : ${recommendation.id}`);
  recommendationIds.add(recommendation.id);
  for (const field of ['id','title','plain','mechanism','threat','assumption','failure','adaptation','test','tradeoffs','residual','voteText']) {
    assert(recommendation[field], `Champ ${field} manquant dans ${recommendation.id}.`);
  }
  const calculated = criteria.reduce((sum, criterion) => {
    const note = Number(recommendation.scores?.[criterion.id]);
    assert(Number.isFinite(note) && note >= 1 && note <= 5, `Note invalide : ${recommendation.id}/${criterion.id}`);
    return sum + note * Number(criterion.weight);
  }, 0) / 100;
  assert(Number.isFinite(recommendation.weightedScore) && Math.abs(calculated - recommendation.weightedScore) < 0.005, `Score incohérent pour ${recommendation.id} : ${recommendation.weightedScore} au lieu de ${calculated.toFixed(2)}.`);
  recommendation.weightedScore = Number(calculated.toFixed(2));
  recommendation.scoreLabel = `${recommendation.weightedScore.toFixed(2).replace('.', ',')} / 5`;
}

for (const [name, text] of [['rapport complet', fullMarkdown], ['version grand public', publicMarkdown], ['données', JSON.stringify(site)]]) {
  assert(!text.includes('search-result://'), `Lien de recherche interne dans ${name}.`);
  assert(!/\bnews-[A-Z0-9]{5,}\b/i.test(text), `Identifiant de news interne dans ${name}.`);
}
assert(!fullMarkdown.includes('—') && !publicMarkdown.includes('—'), 'Tiret cadratin dans un Markdown.');

const sameDate = site.reports.filter((item) => item.date === date);
const suffix = sameDate.length > 1 ? `-v${report.version || 1}` : '';
const slug = `${date}${suffix}`;
const fullName = `rapport-${date}${suffix}.md`;
const publicName = `grand-public-${date}${suffix}.md`;
report.publicationStatus = 'publie';
report.fullReportMarkdown = fullMarkdown;
report.synthesis = report.synthesis || {};
report.synthesis.grandPublicMarkdown = publicMarkdown;
report.archives = {full: `rapports/${fullName}`, public: `rapports/${publicName}`};
site.currentReportDate = date;
delete site.localEdition;
site.publication = {
  status: 'publie',
  automatic: true,
  note: 'Publication automatique après contrôles de structure, de sources, de scores et de liens. Une validation humaine indépendante reste requise pour le fond.'
};

const standaloneReport = JSON.parse(JSON.stringify(report));
standaloneReport.archives = {full: fullName, public: publicName};
const standaloneSite = {...site, reports: [standaloneReport]};
const dataJson = jsonForScript(standaloneSite);
const jsonBlock = /(<script id="site-data" type="application\/json">)[\s\S]*?(<\/script>)/;
assert(jsonBlock.test(template), 'Bloc de données HTML introuvable.');
template = template.replace(jsonBlock, `$1\n${dataJson}\n$2`);
const header = `<header><h1>Panel Défense IA</h1><div class="subtitle">Comprendre, contredire, protéger. Un panel simulé qui distingue les faits, les hypothèses et les désaccords.</div><span class="badge">Édition du ${escapeHtml(report.date)}</span><span class="badge ok">Publié après contrôles</span><span class="badge">Défensif et stratégique</span></header>`;
template = template.replace(/<header>[\s\S]*?<\/header>/, header);
const nav = `<nav aria-label="Navigation principale"><button onclick="location.href='../index.html'">Accueil</button><button onclick="location.href='../historique.html'">Historique</button><button data-page="rapport" class="active">Rapport</button></nav>`;
template = template.replace(/<nav aria-label="Navigation principale">[\s\S]*?<\/nav>/, nav);
template = template.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(report.title)} | Panel Défense IA</title>`);
template = template.replace(/const safeUrl=.*;\n/, 'const safeUrl=u=>/^https:\\/\\//.test(String(u))?String(u):\'#\';\n');
const bootstrap = "document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{const p=b.dataset.page;if(p==='accueil')renderHome();if(p==='equipe')renderTeam();if(p==='rapport')renderReport(data.reports[data.reports.length-1]);if(p==='historique')renderHistory();setPage(p)});\nrenderHome();";
assert(template.includes(bootstrap), 'Point d’entrée HTML inattendu.');
template = template.replace(bootstrap, "renderReport(data.reports[0]);setPage('rapport');");

const css = `:root{color-scheme:dark;--bg:#08111f;--panel:#101d30;--text:#e8eef7;--muted:#a9b8cb;--line:#2b405c;--accent:#67e8f9;--warn:#fbbf24}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.65 system-ui,-apple-system,Segoe UI,sans-serif}a{color:var(--accent)}header,main,nav{max-width:1000px;margin:auto;padding:24px 20px}header{border-bottom:1px solid var(--line);max-width:none}header>div,nav>div{max-width:1000px;margin:auto}h1,h2{line-height:1.2}h1{margin:0 0 10px;font-size:clamp(1.8rem,4vw,3rem)}nav{padding-top:12px;padding-bottom:12px}nav>div{display:flex;gap:14px;flex-wrap:wrap}.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:20px;margin:16px 0}.muted{color:var(--muted)}.warning{color:var(--warn)}.button{display:inline-block;border:1px solid var(--accent);border-radius:9px;padding:10px 15px;text-decoration:none;margin:5px 8px 5px 0}.meta{font-size:.92rem;color:var(--muted)}li{margin:7px 0}`;
const page = (title, body) => `<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>${css}</style></head><body><header><div><h1>Panel Défense IA</h1><div class="muted">Panel simulé, défensif et non opérationnel. Les votes ne sont ni des probabilités ni des garanties.</div></div></header><nav><div><a href="index.html">Accueil</a><a href="dernier-rapport.html">Dernier rapport</a><a href="historique.html">Historique</a></div></nav><main>${body}</main></body></html>`;

const indexBody = `<section class="card"><div class="meta">Édition du ${escapeHtml(report.date)}, version ${escapeHtml(report.version || 1)}</div><h2>${escapeHtml(report.title)}</h2><p>${escapeHtml(report.summary)}</p><p class="warning">${escapeHtml(report.nature)}</p><a class="button" href="rapports/${slug}.html">Lire le rapport du jour</a><a class="button" href="rapports/${publicName}">Version grand public</a><a class="button" href="rapports/${fullName}">Dossier complet Markdown</a></section><section class="card"><h2>L’essentiel en deux minutes</h2><ul>${report.quickSummary.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section><section class="card"><h2>Validation humaine</h2><p>Ce rapport simule une délibération et ne constitue pas une expertise externe. Une validation humaine indépendante, technique, juridique, éthique et géopolitique reste indispensable.</p></section>`;
const indexHtml = page(`Panel Défense IA | ${report.date}`, indexBody);

const byDate = new Map();
for (const item of site.reports) {
  const current = byDate.get(item.date);
  if (!current || Number(item.version || 1) > Number(current.version || 1)) byDate.set(item.date, item);
}
const historyItems = [...site.reports].sort((a, b) => b.date.localeCompare(a.date) || Number(b.version || 1) - Number(a.version || 1)).map((item) => {
  let href;
  if (item === report) href = `rapports/${slug}.html`;
  else if (byDate.get(item.date) === item) href = `rapports/${item.date}.html`;
  else href = item.archives?.full || `rapport-${item.date}${Number(item.version || 1) > 1 ? `-v${item.version}` : ''}.md`;
  return `<section class="card"><div class="meta">${escapeHtml(item.date)}, version ${escapeHtml(item.version || 1)}</div><h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item.summary || item.angle || '')}</p><a class="button" href="${escapeHtml(href)}">Ouvrir</a></section>`;
}).join('\n');
const historyHtml = page('Historique | Panel Défense IA', `<h2>Historique</h2><p class="muted">Les éditions datées sont préservées. Le contenu d’une archive n’est pas réécrit par l’édition courante.</p>${historyItems}`);
const redirectHtml = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=rapports/${slug}.html"><title>Dernier rapport | Panel Défense IA</title></head><body><p>Redirection vers le <a href="rapports/${slug}.html">rapport du ${escapeHtml(report.date)}</a>.</p><script>location.replace('rapports/${slug}.html');</script></body></html>`;

const files = new Map([
  ['index.html', indexHtml],
  ['historique.html', historyHtml],
  ['dernier-rapport.html', redirectHtml],
  [`rapports/${slug}.html`, template],
  [`rapports/${fullName}`, fullMarkdown],
  [`rapports/${publicName}`, publicMarkdown],
  ['data/site.json', `${JSON.stringify(site, null, 2)}\n`]
]);

const resolvedOutputDir = path.resolve(outputDir);
const parent = path.dirname(resolvedOutputDir);
fs.mkdirSync(parent, {recursive: true});
const temporary = fs.mkdtempSync(path.join(parent, '.publish-'));
const write = (relative, content) => {
  const destination = path.join(temporary, relative);
  fs.mkdirSync(path.dirname(destination), {recursive: true});
  fs.writeFileSync(destination, content);
};
const validateLinks = (relative, html) => {
  for (const match of html.matchAll(/(?:href|src)=["']([^"']+)["']/g)) {
    const url = match[1];
    if (/^(?:https?:\/\/|mailto:|#|data:|javascript:)/.test(url)) continue;
    const cleanUrl = url.split('#')[0].split('?')[0];
    if (!cleanUrl) continue;
    const target = path.resolve(path.dirname(path.join(temporary, relative)), cleanUrl);
    const historicalArchive = relative === 'historique.html' && /^(?:rapports\/)?(?:\d{4}-\d{2}-\d{2}(?:-v\d+)?\.html|(?:rapport|grand-public)-\d{4}-\d{2}-\d{2}(?:-v\d+)?\.md)$/.test(cleanUrl);
    assert(target.startsWith(temporary + path.sep) && (fs.existsSync(target) || historicalArchive), `Lien local cassé dans ${relative} : ${url}`);
  }
};

try {
  for (const [relative, content] of files) write(relative, content);
  for (const [relative, content] of files) {
    assert(!content.includes('search-result://'), `Lien interne dans ${relative}.`);
    assert(!content.includes('local_non_publie') && !content.includes('pret_non_publie'), `Statut local dans ${relative}.`);
    assert(!content.includes('Non publié') && !content.includes('non publié'), `Mention non publié dans ${relative}.`);
    assert(!content.includes('—') && !content.includes('–'), `Tiret typographique dans ${relative}.`);
    if (relative.endsWith('.html')) validateLinks(relative, content);
  }
  for (const [name, markdown] of [[fullName, fullMarkdown], [publicName, publicMarkdown]]) {
    for (const match of markdown.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      assert(/^https:\/\//.test(match[1]), `Lien Markdown non public dans ${name} : ${match[1]}`);
    }
  }
  const manifest = {
    date,
    title: report.title,
    version: report.version || 1,
    permalink: `panel-defense-ia/rapports/${slug}.html`,
    publicUrl: `${site.site.url}rapports/${slug}.html`,
    weightsTotal: weightTotal,
    interventionCount: entries.length,
    recommendationCount: report.vote.recommendations.length,
    scores: Object.fromEntries(report.vote.recommendations.map((item) => [item.id, item.weightedScore])),
    files: [...files.entries()].map(([relative, content]) => ({
      source: relative,
      destination: `panel-defense-ia/${relative}`,
      bytes: Buffer.byteLength(content),
      sha256: sha256(content)
    }))
  };
  write('manifest.json', `${JSON.stringify(manifest, null, 2)}\n`);
  fs.rmSync(resolvedOutputDir, {recursive: true, force: true});
  fs.renameSync(temporary, resolvedOutputDir);
  console.log(JSON.stringify(manifest, null, 2));
} catch (error) {
  fs.rmSync(temporary, {recursive: true, force: true});
  throw error;
}
