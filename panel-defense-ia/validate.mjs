import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(root, process.argv[2] || 'dist');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'site.json'), 'utf8'));
const { team, sources, reports } = data;
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const ids = new Set(team.map((member) => member.id));
const sourceIds = new Set(sources.map((source) => source.id));

assert(ids.size === team.length, 'Identifiants de profils dupliqués');
assert(sourceIds.size === sources.length, 'Identifiants de sources dupliqués');
assert(team.filter((member) => member.id !== 'contradicteur').every((member) => member.name.endsWith(' Jr')), 'Suffixe Jr manquant');
assert(team.find((member) => member.id === 'contradicteur').name === 'Le Contradicteur', 'Nom du Contradicteur inattendu');

const scoreOf = (recommendation, vote) => vote.criteria.reduce((total, criterion) => total + recommendation.scores[criterion.id] * criterion.weight / 100, 0);
const summary = [];

for (const report of reports) {
  assert(report.rounds.length >= 2, `Pas assez de tours pour ${report.date}`);
  for (const round of report.rounds) {
    for (const entry of round.entries) {
      assert(ids.has(entry.profile), `Profil inconnu : ${entry.profile}`);
      if (report.version >= 2) {
        assert(entry.plain?.trim() && entry.text?.trim(), `Double niveau de lecture incomplet : ${report.date}/${entry.profile}`);
      }
    }
    if (report.version >= 2) assert(round.entries.length === team.length, `Tour incomplet : ${report.date}/${round.title}`);
  }
  if (report.version >= 2) {
    assert(report.quickSummary.length >= 3 && report.quickSummary.length <= 5, `Résumé initial invalide : ${report.date}`);
    assert(report.readingGuide?.trim(), `Guide de lecture absent : ${report.date}`);
    assert(report.synthesis.glossary.length >= 8, `Glossaire trop court : ${report.date}`);
    assert(report.synthesis.minority?.trim() && report.synthesis.disagreement?.trim(), `Rapport minoritaire absent : ${report.date}`);
  }
  const weight = report.vote.criteria.reduce((total, criterion) => total + criterion.weight, 0);
  assert(weight === 100, `Poids du vote différent de 100 pour ${report.date}`);
  for (const recommendation of report.vote.recommendations) {
    if (report.version >= 2) {
      const requiredFields = ['plain', 'mechanism', 'threat', 'assumption', 'failure', 'adaptation', 'test', 'tradeoff', 'rationale', 'residual'];
      for (const field of requiredFields) assert(recommendation[field]?.trim(), `Champ ${field} absent pour ${recommendation.id}`);
    }
    for (const criterion of report.vote.criteria) {
      const score = recommendation.scores[criterion.id];
      assert(Number.isInteger(score) && score >= 1 && score <= 5, `Score invalide pour ${recommendation.id}/${criterion.id}`);
    }
    assert(Object.keys(recommendation.votes).length === team.length, `Bulletins incomplets pour ${recommendation.id}`);
    for (const member of team) {
      assert(['pour', 'conditions', 'contre', 'abstention'].includes(recommendation.votes[member.id]), `Vote invalide pour ${recommendation.id}/${member.id}`);
    }
  }
  for (const fact of report.synthesis.facts) {
    for (const source of fact.sources || []) assert(sourceIds.has(source), `Source inconnue : ${source}`);
  }
  const ranked = [...report.vote.recommendations].sort((a, b) => {
    const difference = scoreOf(b, report.vote) - scoreOf(a, report.vote);
    if (Math.abs(difference) > 0.0001) return difference;
    return b.scores.evidence - a.scores.evidence || b.scores.risk - a.scores.risk;
  });
  summary.push({ date: report.date, ranking: ranked.map((recommendation, index) => ({ priority: index + 1, id: recommendation.id, score: Number(scoreOf(recommendation, report.vote).toFixed(2)) })) });
}

const required = ['index.html', 'equipe.html', 'dernier-rapport.html', 'historique.html', 'assets/style.css', 'assets/logo.svg'];
for (const file of required) assert(fs.existsSync(path.join(outDir, file)), `Fichier manquant : ${file}`);
for (const report of reports.filter((item) => item.version >= 2)) {
  const suffix = `-v${report.version}`;
  for (const prefix of ['rapport', 'grand-public']) {
    const name = `${prefix}-${report.date}${suffix}.md`;
    const generated = fs.readFileSync(path.join(outDir, name), 'utf8');
    const archived = fs.readFileSync(path.join(root, name), 'utf8');
    assert(generated === archived, `Copie Markdown différente : ${name}`);
    assert(!generated.includes('—'), `Tiret cadratin dans ${name}`);
  }
}
assert(fs.readdirSync(path.join(outDir, 'assets', 'avatars')).filter((file) => file.endsWith('.svg')).length === team.length, 'Nombre d’avatars incorrect');

const htmlFiles = [];
const walk = (directory) => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html')) htmlFiles.push(full);
  }
};
walk(outDir);
let linkCount = 0;
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  assert(html.includes('<html lang="fr">'), `Langue absente : ${file}`);
  assert(!html.includes('>PD</span>'), `Ancienne icône PD dans ${file}`);
  assert(html.includes('assets/logo.svg'), `Favicon absent : ${file}`);
  assert((html.match(/<h1[ >]/g) || []).length === 1, `Nombre de H1 incorrect : ${file}`);
  assert(!html.includes('—'), `Tiret cadratin dans ${file}`);
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const link = match[1];
    if (/^(?:https?:|mailto:|#|data:)/.test(link)) continue;
    const clean = link.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = path.resolve(path.dirname(file), clean);
    assert(fs.existsSync(target), `Lien local cassé dans ${path.relative(outDir, file)} : ${link}`);
    linkCount += 1;
  }
}

const latest = fs.readFileSync(path.join(outDir, 'dernier-rapport.html'), 'utf8');
const tour = latest.indexOf('Tour 1');
const synthesis = latest.indexOf('Synthèse');
const recommendations = latest.indexOf('Recommandations après vote');
assert(tour >= 0 && tour < synthesis && synthesis < recommendations, 'Ordre du rapport incorrect');
const latestReport = reports[reports.length - 1];
if (latestReport.version >= 2) {
  for (const label of ['L’essentiel en deux minutes', 'Guide de lecture', 'Rapport minoritaire', 'Glossaire', 'Sources et limites']) {
    assert(latest.includes(label), `Section absente du rapport : ${label}`);
  }
  const expertDetails = (latest.match(/<summary>Raisonnement d’expert<\/summary>/g) || []).length;
  const technicalDetails = (latest.match(/<summary>Fiche technique : mécanisme, hypothèses et épreuves<\/summary>/g) || []).length;
  assert(expertDetails === latestReport.rounds.length * team.length, `Raisonnements experts incorrects : ${expertDetails}`);
  assert(technicalDetails === latestReport.vote.recommendations.length, `Fiches techniques incorrectes : ${technicalDetails}`);
}

console.log(JSON.stringify({ ok: true, htmlPages: htmlFiles.length, localLinksChecked: linkCount, avatars: team.length, reports: summary }, null, 2));
