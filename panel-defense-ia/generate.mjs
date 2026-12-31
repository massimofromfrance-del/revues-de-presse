import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'site.json'), 'utf8'));
const outDir = path.resolve(root, process.argv[2] || 'dist');
if (outDir === root) throw new Error('Refus d’écraser le dossier source. Utilisez node generate.mjs dist.');
const { site, team, sources, reports } = data;
const teamById = Object.fromEntries(team.map((member) => [member.id, member]));
const sourceById = Object.fromEntries(sources.map((source) => [source.id, source]));

const escapeHtml = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

const formatDate = (iso) => new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
}).format(new Date(`${iso}T00:00:00Z`));

const scoreOf = (recommendation, vote) => vote.criteria.reduce((total, criterion) => (
  total + recommendation.scores[criterion.id] * criterion.weight / 100
), 0);

const rankedRecommendations = (report) => [...report.vote.recommendations].sort((a, b) => {
  const scoreDifference = scoreOf(b, report.vote) - scoreOf(a, report.vote);
  if (Math.abs(scoreDifference) > 0.0001) return scoreDifference;
  const evidenceDifference = b.scores.evidence - a.scores.evidence;
  if (evidenceDifference !== 0) return evidenceDifference;
  return b.scores.risk - a.scores.risk;
});

const voteCounts = (recommendation) => {
  const counts = { pour: 0, conditions: 0, contre: 0, abstention: 0 };
  Object.values(recommendation.votes).forEach((vote) => { counts[vote] += 1; });
  return counts;
};

const voteText = (recommendation) => {
  const counts = voteCounts(recommendation);
  return `${counts.pour} pour · ${counts.conditions} sous conditions · ${counts.contre} contre · ${counts.abstention} abstention`;
};

const voteLabel = (vote) => ({
  pour: 'Pour',
  conditions: 'Sous conditions',
  contre: 'Contre',
  abstention: 'Abstention'
})[vote];

const sourceLinksHtml = (ids) => ids.map((id) => {
  const source = sourceById[id];
  return `<a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)}</a>`;
}).join(', ');

const sourceLinksMarkdown = (ids) => ids.map((id) => {
  const source = sourceById[id];
  return `[${source.label}](${source.url})`;
}).join(', ');

const logoPaths = `
  <path d="M24 4 40 10v12c0 10-6.8 17.4-16 22C14.8 39.4 8 32 8 22V10l16-6Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M17 18h14M17 18l7 13 7-13M24 31V18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  <circle cx="17" cy="18" r="3" fill="currentColor"/>
  <circle cx="31" cy="18" r="3" fill="currentColor"/>
  <circle cx="24" cy="31" r="3" fill="currentColor"/>`;
const brandIcon = `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">${logoPaths}</svg>`;

const avatar = (member, base = '', small = false) => (
  `<img class="avatar${small ? ' avatar-small' : ''}" src="${base}assets/avatars/${member.id}.svg" alt="Avatar géométrique simulé : ${escapeHtml(member.name)}" width="${small ? 48 : 96}" height="${small ? 48 : 96}" loading="lazy">`
);

function page({ title, description, active, base = '', content, canonical }) {
  const nav = [
    ['index.html', 'accueil', 'Accueil'],
    ['equipe.html', 'equipe', 'Équipe'],
    ['dernier-rapport.html', 'rapport', 'Dernier rapport'],
    ['historique.html', 'historique', 'Historique']
  ];
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="theme-color" content="#07111f">
  <link rel="icon" href="${base}assets/logo.svg" type="image/svg+xml">
  <title>${escapeHtml(title)} · ${escapeHtml(site.name)}</title>
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <link rel="stylesheet" href="${base}assets/style.css">
</head>
<body>
  <a class="skip-link" href="#contenu">Aller au contenu</a>
  <header class="site-header">
    <div class="nav-wrap">
      <a class="brand" href="${base}index.html" aria-label="${escapeHtml(site.name)}, accueil">
        <span class="brand-mark" aria-hidden="true">${brandIcon}</span>
        <span><strong>${escapeHtml(site.name)}</strong><small>${escapeHtml(site.baseline)}</small></span>
      </a>
      <nav aria-label="Navigation principale">
        <ul>
          ${nav.map(([href, id, label]) => `<li><a href="${base}${href}"${active === id ? ' aria-current="page"' : ''}>${label}</a></li>`).join('\n          ')}
        </ul>
      </nav>
    </div>
  </header>
  <main id="contenu">${content}</main>
  <footer class="site-footer">
    <div>
      <strong>${escapeHtml(site.name)}</strong>
      <p>Panel simulé, sans garantie de sécurité. Les profils partagent potentiellement les mêmes angles morts. Validation humaine indépendante indispensable.</p>
      <p class="footer-note">Site éditorial autonome, sans contenu des revues de presse.</p>
    </div>
  </footer>
</body>
</html>
`;
}

function renderHome() {
  const latest = reports[reports.length - 1];
  const content = `
    <section class="hero">
      <div class="hero-grid">
        <div>
          <p class="eyebrow">Rapports indépendants · délibération visible</p>
          <h1>Les défenses doivent survivre à la contradiction.</h1>
          <p class="lead">${escapeHtml(site.description)}</p>
          <div class="actions">
            <a class="button primary" href="dernier-rapport.html">Lire le dernier rapport</a>
            <a class="button secondary" href="equipe.html">Rencontrer le panel</a>
          </div>
        </div>
        <aside class="status-card" aria-label="Chiffres du panel">
          <p class="eyebrow">Statut</p>
          <strong>Simulation contradictoire</strong>
          <dl>
            <div><dt>Profils</dt><dd>${team.length}</dd></div>
            <div><dt>Tours de discussion</dt><dd>${latest.rounds.length}</dd></div>
            <div><dt>Rapports archivés</dt><dd>${reports.length}</dd></div>
            <div><dt>Garantie de sécurité</dt><dd>Aucune</dd></div>
          </dl>
        </aside>
      </div>
    </section>

    <section class="section">
      <div class="section-heading">
        <p class="eyebrow">Objectif</p>
        <h2>Deux horizons de risque, sans les confondre</h2>
        <p>Chercher les protections les plus robustes contre des désalignements déjà observés, tout en examinant séparément les scénarios absolus d’une super IA.</p>
      </div>
      <div class="two-col">
        <article class="card horizon current">
          <span class="tag">Horizon 1 · faits et incidents</span>
          <h3>Risques actuels constatés</h3>
          <p>Identifiants compromis, environnements d’exécution exposés, outils agentiques détournés, exfiltration de code ou de poids, journaux altérés.</p>
          <ul class="check-list">
            <li>Partir de sources primaires datées.</li>
            <li>Distinguer fait déclaré, inférence et inconnue.</li>
            <li>Prioriser la réduction du rayon d’action.</li>
          </ul>
        </article>
        <article class="card horizon future">
          <span class="tag">Horizon 2 · scénarios hypothétiques</span>
          <h3>Super IA et perte de contrôle</h3>
          <p>Tromperie stratégique, autonomie matérielle, prolifération, contournement des contrôles et défaillances en cascade.</p>
          <ul class="check-list">
            <li>Expliciter les hypothèses et leurs réfutations.</li>
            <li>Ne transférer aucune probabilité du présent vers ce scénario.</li>
            <li>Tester les défenses contre un adversaire adaptatif.</li>
          </ul>
        </article>
      </div>
    </section>

    <section class="section alt-section">
      <div class="section-heading">
        <p class="eyebrow">Méthode</p>
        <h2>Le désaccord fait partie du résultat</h2>
      </div>
      <ol class="method-list">
        <li><span>01</span><div><h3>Sourcer</h3><p> Hiérarchiser les preuves et conserver les incertitudes.</p></div></li>
        <li><span>02</span><div><h3>Diverger</h3><p>Dix angles complémentaires avant toute synthèse.</p></div></li>
        <li><span>03</span><div><h3>Contradiction</h3><p>Pré-mortem, causes communes, adversaire adaptatif et abus des défenses.</p></div></li>
        <li><span>04</span><div><h3>Voter</h3><p>Critères pondérés et bulletins visibles, sans confondre score et probabilité.</p></div></li>
        <li><span>05</span><div><h3>Réviser</h3><p>Conserver les concessions, les votes minoritaires et les signaux de réfutation.</p></div></li>
      </ol>
    </section>

    <section class="section">
      <div class="latest-card">
        <div>
          <p class="eyebrow">Dernier rapport · version ${latest.version} · ${escapeHtml(formatDate(latest.date))}</p>
          <h2>${escapeHtml(latest.title)}</h2>
          <p>${escapeHtml(latest.summary)}</p>
          <a class="text-link" href="dernier-rapport.html">Commencer par les échanges du panel →</a>
        </div>
        <a class="button secondary" href="historique.html">Voir l’historique</a>
      </div>
      <div class="warning-box">
        <strong>Ce que ce site n’est pas :</strong> une certification, un panel d’experts indépendants, une preuve qu’une super IA existe, ni un mode d’emploi offensif. Les recommandations doivent être évaluées par des spécialistes humains techniques, juridiques, éthiques et géopolitiques.
      </div>
    </section>`;
  return page({
    title: 'Accueil',
    description: site.description,
    active: 'accueil',
    canonical: `${site.url}index.html`,
    content
  });
}

function renderTeam() {
  const content = `
    <section class="page-hero compact">
      <p class="eyebrow">Équipe simulée</p>
      <h1>Neuf regards complémentaires, un contradicteur.</h1>
      <p class="lead">Des archétypes juniors inspirés par des méthodes de pensée. Le suffixe « Jr » signale une inspiration, pas une qualification ni l’imitation d’une personne réelle.</p>
    </section>
    <section class="section">
      <div class="warning-box">Les avatars sont des SVG géométriques originaux. Tous les profils sont produits par le même système et peuvent partager des angles morts. Le Contradicteur existe précisément pour rendre ce biais visible.</div>
      <div class="team-grid">
        ${team.map((member) => `
          <article class="card member-card">
            ${avatar(member)}
            <div class="member-heading"><h2>${escapeHtml(member.name)}</h2><span class="tag">Profil simulé</span></div>
            <p class="member-role">${escapeHtml(member.role)}</p>
            <p>${escapeHtml(member.method)}</p>
            <blockquote>« ${escapeHtml(member.question.trim())} »</blockquote>
            <p class="vote-role"><strong>Au vote :</strong> ${escapeHtml(member.vote)}</p>
          </article>`).join('\n        ')}
      </div>
    </section>`;
  return page({
    title: 'Équipe',
    description: 'Présentation des dix profils simulés du Panel Défense IA, de leurs rôles, méthodes et droits de contradiction.',
    active: 'equipe',
    canonical: `${site.url}equipe.html`,
    content
  });
}

function renderRound(round, base) {
  return `
    <section class="report-section">
      <div class="section-heading">
        <p class="eyebrow">Délibération</p>
        <h2>${escapeHtml(round.title)}</h2>
        <p>${escapeHtml(round.description)}</p>
      </div>
      <div class="thread">
        ${round.entries.map((entry) => {
          const member = teamById[entry.profile];
          return `<article class="message">
            ${avatar(member, base, true)}
            <div class="message-body">
              <header><strong>${escapeHtml(member.name)}</strong><span>${escapeHtml(member.role)}</span></header>
              <p class="plain-box"><strong>En clair :</strong> ${escapeHtml(entry.plain)}</p>
              <details class="expert-detail">
                <summary>Raisonnement d’expert</summary>
                <p>« ${escapeHtml(entry.text)} »</p>
              </details>
            </div>
          </article>`;
        }).join('\n        ')}
      </div>
    </section>`;
}

function renderReport(report, base = '', permalink = false) {
  const ranked = rankedRecommendations(report);
  const versionSuffix = report.version >= 2 ? `-v${report.version}` : '';
  const fullMarkdown = `rapport-${report.date}${versionSuffix}.md`;
  const shortMarkdown = `grand-public-${report.date}${versionSuffix}.md`;
  const technicalFields = (recommendation) => [
    ['Mécanisme', recommendation.mechanism],
    ['Menace visée', recommendation.threat],
    ['Hypothèse critique', recommendation.assumption],
    ['Mode d’échec', recommendation.failure],
    ['Adaptation adverse', recommendation.adaptation],
    ['Épreuve falsifiable', recommendation.test],
    ['Contreparties', recommendation.tradeoff]
  ];
  const content = `
    <article class="report">
      <header class="report-header">
        <p class="eyebrow">Rapport du ${escapeHtml(formatDate(report.date))} · version ${report.version} · panel simulé</p>
        <h1>${escapeHtml(report.title)}</h1>
        <p class="lead">${escapeHtml(report.angle)}</p>
        <div class="notice"><strong>Nature simulée :</strong> ${escapeHtml(report.nature)}</div>
        <p class="reading-guide"><strong>Guide de lecture :</strong> ${escapeHtml(report.readingGuide)}</p>
        <p class="report-links"><a class="text-link" href="${base}${fullMarkdown}">Dossier complet en Markdown</a>${report.version >= 2 ? ` · <a class="text-link" href="${base}${shortMarkdown}">Version grand public</a>` : ''}</p>
      </header>

      <section class="report-section quick-summary">
        <div class="section-heading"><p class="eyebrow">Par où commencer</p><h2>L’essentiel en deux minutes</h2></div>
        <ul class="key-points">${report.quickSummary.map((point) => `<li>${escapeHtml(point)}</li>`).join('')}</ul>
      </section>

      ${report.rounds.map((round) => renderRound(round, base)).join('\n      ')}

      <section class="report-section">
        <div class="section-heading"><p class="eyebrow">Cheminement</p><h2>Ce qui a changé après contradiction</h2></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Position initiale</th><th>Position révisée</th><th>Élément décisif</th></tr></thead>
          <tbody>${report.changes.map((change) => `<tr><td>${escapeHtml(change.before)}</td><td>${escapeHtml(change.after)}</td><td>${escapeHtml(change.trigger)}</td></tr>`).join('')}</tbody>
        </table></div>
      </section>

      <section class="report-section">
        <div class="section-heading"><p class="eyebrow">Vote simulé</p><h2>La méthode avant les résultats</h2><p>${escapeHtml(report.vote.note)}</p></div>
        <div class="criteria-grid">
          ${report.vote.criteria.map((criterion) => `<div class="criterion"><strong>${criterion.weight} %</strong><span>${escapeHtml(criterion.label)}</span></div>`).join('')}
        </div>
        <details class="ballots">
          <summary>Voir les bulletins individuels</summary>
          <div class="table-wrap"><table>
            <thead><tr><th>Profil</th>${ranked.map((recommendation) => `<th>${recommendation.id}</th>`).join('')}</tr></thead>
            <tbody>${team.map((member) => `<tr><td>${escapeHtml(member.name)}</td>${ranked.map((recommendation) => `<td><span class="vote vote-${recommendation.votes[member.id]}">${voteLabel(recommendation.votes[member.id])}</span></td>`).join('')}</tr>`).join('')}</tbody>
          </table></div>
        </details>
      </section>

      <section class="report-section synthesis">
        <div class="section-heading"><p class="eyebrow">Synthèse après le vote</p><h2>Ce que le panel retient</h2></div>
        <ul class="key-points">${report.synthesis.keyPoints.map((point) => `<li>${escapeHtml(point)}</li>`).join('')}</ul>
        <h3>Faits sourcés</h3>
        ${report.synthesis.facts.map((fact) => `<p>${escapeHtml(fact.text)}${fact.sources ? ` (<span class="source-inline">${sourceLinksHtml(fact.sources)}</span>)` : ''}</p>`).join('\n        ')}
        <h3>Hypothèses et réfutations</h3>
        <div class="table-wrap"><table>
          <thead><tr><th>ID</th><th>Confiance</th><th>Hypothèse</th><th>Réfutation possible</th></tr></thead>
          <tbody>${report.synthesis.hypotheses.map((hypothesis) => `<tr><td>${hypothesis.id}</td><td>${escapeHtml(hypothesis.confidence)}</td><td>${escapeHtml(hypothesis.text)}</td><td>${escapeHtml(hypothesis.refutation)}</td></tr>`).join('')}</tbody>
        </table></div>
        <h3>Analyse croisée</h3>
        <div class="analysis-grid">
          ${report.synthesis.analysis.map((item) => `<article class="card"><h4>${escapeHtml(item.title)}</h4><p>${escapeHtml(item.text)}</p>${item.sources ? `<p class="source-inline">${sourceLinksHtml(item.sources)}</p>` : ''}</article>`).join('')}
        </div>
      </section>

      <section class="report-section">
        <div class="section-heading"><p class="eyebrow">Priorités estimées</p><h2>Recommandations après vote</h2><p>Score pondéré sur 5, indicatif et non probabiliste. En cas d’égalité, la testabilité départage, puis la réduction du rayon d’action.</p></div>
        <div class="table-wrap"><table class="ranking-table">
          <thead><tr><th>Priorité</th><th>Recommandation</th><th>Score</th><th>Vote</th><th>Horizon</th></tr></thead>
          <tbody>${ranked.map((recommendation, index) => `<tr><td><span class="rank">${index + 1}</span></td><td><strong>${recommendation.id} · ${escapeHtml(recommendation.title)}</strong></td><td>${scoreOf(recommendation, report.vote).toFixed(2).replace('.', ',')} / 5</td><td>${escapeHtml(voteText(recommendation))}</td><td>${escapeHtml(recommendation.horizon)}</td></tr>`).join('')}</tbody>
        </table></div>
        <div class="recommendation-list">
          ${ranked.map((recommendation, index) => `
            <article class="card recommendation-card">
              <div class="recommendation-top"><span class="rank large">${index + 1}</span><div><p class="eyebrow">${recommendation.id} · ${escapeHtml(recommendation.horizon)}</p><h3>${escapeHtml(recommendation.title)}</h3></div><strong class="score">${scoreOf(recommendation, report.vote).toFixed(2).replace('.', ',')}<small> / 5</small></strong></div>
              <p class="plain-box"><strong>En clair :</strong> ${escapeHtml(recommendation.plain)}</p>
              <p>${escapeHtml(recommendation.description)}</p>
              <p><strong>Pourquoi :</strong> ${escapeHtml(recommendation.rationale)}</p>
              <details class="technical-detail">
                <summary>Fiche technique : mécanisme, hypothèses et épreuves</summary>
                <div class="technical-grid">${technicalFields(recommendation).map(([label, value]) => `<div class="technical-item"><h4>${label}</h4><p>${escapeHtml(value)}</p></div>`).join('')}</div>
              </details>
              <p class="residual"><strong>Risque résiduel :</strong> ${escapeHtml(recommendation.residual)}</p>
              <p class="vote-summary">${escapeHtml(voteText(recommendation))}</p>
            </article>`).join('\n          ')}
        </div>
      </section>

      <section class="report-section">
        <div class="two-col">
          <div><h2>Signaux à surveiller</h2><ul class="check-list">${report.synthesis.signals.map((signal) => `<li>${escapeHtml(signal)}</li>`).join('')}</ul></div>
          <div><h2>Inconnues</h2><ul class="check-list">${report.synthesis.unknowns.map((unknown) => `<li>${escapeHtml(unknown)}</li>`).join('')}</ul></div>
        </div>
      </section>

      <section class="report-section">
        <div class="section-heading"><p class="eyebrow">Désaccord conservé</p><h2>Rapport minoritaire</h2></div>
        <div class="minority-report"><p>${escapeHtml(report.synthesis.minority)}</p><p><strong>Désaccord maintenu :</strong> ${escapeHtml(report.synthesis.disagreement)}</p></div>
      </section>

      <section class="report-section">
        <div class="section-heading"><p class="eyebrow">Vocabulaire</p><h2>Glossaire</h2></div>
        <div class="glossary-grid">${report.synthesis.glossary.map((item) => `<article class="card glossary-item"><h3>${escapeHtml(item.term)}</h3><p>${escapeHtml(item.definition)}</p></article>`).join('')}</div>
      </section>

      <section class="report-section">
        <div class="section-heading"><p class="eyebrow">Traçabilité</p><h2>Sources et limites</h2></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Source</th><th>Date</th><th>Crédibilité</th><th>Limite</th></tr></thead>
          <tbody>${sources.map((source) => `<tr><td><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)}</a></td><td>${escapeHtml(source.date)}</td><td>${escapeHtml(source.credibility)}</td><td>${escapeHtml(source.note)}</td></tr>`).join('')}</tbody>
        </table></div>
        <p class="warning-box">Les faits sourcés décrivent des déclarations et des travaux datés, pas une preuve que les recommandations fonctionneront. Les votes et scores sont simulés, non probabilistes et sans garantie de sécurité. Validation humaine indépendante indispensable.</p>
      </section>
    </article>`;
  return page({
    title: `${report.title} du ${formatDate(report.date)}`,
    description: report.summary,
    active: 'rapport',
    base,
    canonical: permalink ? `${site.url}rapports/${report.date}.html` : `${site.url}dernier-rapport.html`,
    content
  });
}

function renderHistory() {
  const ordered = [...reports].reverse();
  const content = `
    <section class="page-hero compact">
      <p class="eyebrow">Archives datées</p>
      <h1>Historique des rapports</h1>
      <p class="lead">Chaque rapport conserve ses faits datés, ses hypothèses, ses votes et ses désaccords. Une archive décrit son époque, pas l’état actuel des connaissances.</p>
    </section>
    <section class="section">
      <div class="history-list">
        ${ordered.map((report, index) => `
          <article class="card history-card">
            <div class="history-date"><strong>${escapeHtml(formatDate(report.date))}</strong><span>Rapport ${String(reports.length - index).padStart(2, '0')} · version ${report.version}</span></div>
            <div><h2>${escapeHtml(report.title)}</h2><p class="member-role">${escapeHtml(report.angle)}</p><p>${escapeHtml(report.summary)}</p><a class="text-link" href="rapports/${report.date}.html">Lire le rapport et sa délibération →</a></div>
            ${index === 0 ? '<span class="tag">Dernier</span>' : ''}
          </article>`).join('\n        ')}
      </div>
    </section>`;
  return page({
    title: 'Historique',
    description: 'Archives datées des rapports du Panel Défense IA, avec délibérations, votes et hypothèses.',
    active: 'historique',
    canonical: `${site.url}historique.html`,
    content
  });
}

function renderMarkdown(report) {
  const ranked = rankedRecommendations(report);
  const lines = [
    `# ${report.title}`,
    '',
    `**Rapport du panel simulé, ${formatDate(report.date)}**`,
    '',
    `**Angle :** ${report.angle}`,
    '',
    `**Nature :** ${report.nature}`,
    ''
  ];
  report.rounds.forEach((round) => {
    lines.push(`## ${round.title}`, '', round.description, '');
    round.entries.forEach((entry) => {
      const member = teamById[entry.profile];
      lines.push(`- **${member.name}, ${member.role} :** « ${entry.text} »`);
    });
    lines.push('');
  });
  lines.push('## Évolution des positions après contradiction', '',
    '| Position initiale | Position révisée | Élément décisif |', '| --- | --- | --- |');
  report.changes.forEach((change) => lines.push(`| ${change.before} | ${change.after} | ${change.trigger} |`));
  lines.push('', '## Vote structuré simulé', '', report.vote.note, '');
  report.vote.criteria.forEach((criterion) => lines.push(`- **${criterion.label} :** ${criterion.weight} %.`));
  lines.push('', '### Bulletins individuels', '',
    `| Profil | ${ranked.map((recommendation) => recommendation.id).join(' | ')} |`,
    `| --- | ${ranked.map(() => '---').join(' | ')} |`);
  team.forEach((member) => lines.push(`| ${member.name} | ${ranked.map((recommendation) => voteLabel(recommendation.votes[member.id])).join(' | ')} |`));
  lines.push('', '## Synthèse', '', '### À retenir', '');
  report.synthesis.keyPoints.forEach((point) => lines.push(`- ${point}`));
  lines.push('', '### Faits sourcés', '');
  report.synthesis.facts.forEach((fact) => lines.push(`${fact.text}${fact.sources ? ` (${sourceLinksMarkdown(fact.sources)})` : ''}`, ''));
  lines.push('### Hypothèses', '');
  report.synthesis.hypotheses.forEach((hypothesis) => lines.push(`- **${hypothesis.id}, confiance ${hypothesis.confidence.toLowerCase()} :** ${hypothesis.text} Réfutation : ${hypothesis.refutation}`));
  lines.push('', '### Analyse croisée', '');
  report.synthesis.analysis.forEach((item) => lines.push(`**${item.title}.** ${item.text}${item.sources ? ` (${sourceLinksMarkdown(item.sources)})` : ''}`, ''));
  lines.push('## Recommandations par priorité estimée', '',
    '| Priorité | ID | Recommandation | Score indicatif / 5 | Vote | Horizon |', '| --- | --- | --- | --- | --- | --- |');
  ranked.forEach((recommendation, index) => lines.push(`| ${index + 1} | ${recommendation.id} | ${recommendation.title} | ${scoreOf(recommendation, report.vote).toFixed(2).replace('.', ',')} | ${voteText(recommendation)} | ${recommendation.horizon} |`));
  ranked.forEach((recommendation, index) => {
    lines.push('', `### ${index + 1}. ${recommendation.id} · ${recommendation.title}`, '', recommendation.description, '',
      `**Pourquoi :** ${recommendation.rationale}`, '', `**Risque résiduel :** ${recommendation.residual}`, '', `**Vote :** ${voteText(recommendation)}.`);
  });
  lines.push('', '## Signaux à surveiller', '');
  report.synthesis.signals.forEach((signal) => lines.push(`- ${signal}`));
  lines.push('', '## Désaccords et inconnues', '');
  report.synthesis.unknowns.forEach((unknown) => lines.push(`- ${unknown}`));
  lines.push('- Désaccord maintenu sur la gouvernance internationale et l’efficacité future contre une super IA.', '',
    '## Sources et limites', '', '| Source | Date | Crédibilité | Limite |', '| --- | --- | --- | --- |');
  sources.forEach((source) => lines.push(`| [${source.label}](${source.url}) | ${source.date} | ${source.credibility} | ${source.note} |`));
  lines.push('', 'Les votes et scores sont simulés et ne constituent pas des mesures empiriques. Validation humaine indépendante indispensable.', '');
  return lines.join('\n');
}

const css = `
/* Lecture à deux vitesses, version 2 */
.reading-guide{max-width:850px;color:var(--muted)}.report-links{margin:18px 0}.quick-summary .key-points{margin-top:0}.message-body{min-width:0;flex:1}.plain-box{background:#ecfeff;border-left:4px solid var(--accent);padding:12px 14px;border-radius:9px}.expert-detail,.technical-detail{margin-top:12px;background:#f8fafc;border:1px solid var(--line);border-radius:10px;padding:12px 14px}.expert-detail summary,.technical-detail summary{cursor:pointer;font-weight:800;color:var(--accent)}.expert-detail p{margin-bottom:0}.technical-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px}.technical-item{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px}.technical-item h4{margin:0 0 6px;color:var(--accent)}.technical-item p{margin:0;font-size:.9rem}.minority-report{background:#fff7ed;border:1px solid #fed7aa;border-left:5px solid #c2410c;border-radius:12px;padding:18px 20px}.glossary-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.glossary-item{box-shadow:none;padding:18px}.glossary-item h3{font-size:1.05rem;color:var(--accent)}.glossary-item p{margin:0}.criteria-grid{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
@media(max-width:640px){.technical-grid,.glossary-grid{grid-template-columns:1fr}.message{grid-template-columns:40px 1fr;padding:14px}.message .avatar{width:40px;height:40px}}
@media print{.expert-detail,.technical-detail{border:0;padding:8px 0}.technical-grid,.glossary-grid{grid-template-columns:1fr}}

:root{--bg:#f4f7fb;--surface:#fff;--ink:#102033;--muted:#5b6b7f;--navy:#07111f;--navy2:#0e2138;--accent:#0e7490;--cyan:#67e8f9;--line:#d8e1eb;--warn:#92400e;--warnbg:#fff7ed;--radius:18px;--shadow:0 16px 45px rgba(15,35,55,.08)}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}a{color:var(--accent);text-underline-offset:3px}a:focus-visible,summary:focus-visible{outline:3px solid #f59e0b;outline-offset:4px}.skip-link{position:absolute;left:-9999px;top:8px;background:#fff;padding:10px;z-index:10}.skip-link:focus{left:8px}.site-header{background:var(--navy);color:#fff;border-bottom:1px solid #24364d;position:sticky;top:0;z-index:5}.nav-wrap{max-width:1180px;margin:auto;padding:14px 24px;display:flex;align-items:center;justify-content:space-between;gap:24px}.brand{display:flex;align-items:center;gap:12px;color:#fff;text-decoration:none}.brand-mark{display:grid;place-items:center;width:44px;height:44px;border:1px solid #36506b;border-radius:12px;color:var(--cyan);background:#0e2138}.brand-mark svg{display:block;width:31px;height:31px}.brand strong,.brand small{display:block}.brand small{color:#a9b8ca;font-size:.75rem}.site-header nav ul{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:0;padding:0}.site-header nav a{display:block;color:#c8d5e3;text-decoration:none;padding:8px 11px;border-radius:9px;font-size:.9rem}.site-header nav a:hover,.site-header nav a[aria-current="page"]{background:#17324d;color:var(--cyan)}main{min-height:70vh}.hero{background:radial-gradient(circle at 85% 15%,#164e63 0,transparent 38%),linear-gradient(135deg,var(--navy),var(--navy2));color:#fff;padding:76px 24px}.hero-grid{max-width:1180px;margin:auto;display:grid;grid-template-columns:1.6fr .8fr;gap:48px;align-items:center}.eyebrow{text-transform:uppercase;letter-spacing:.12em;font-size:.75rem;font-weight:800;color:var(--accent);margin:0 0 10px}.hero .eyebrow,.report-header .eyebrow,.page-hero .eyebrow{color:var(--cyan)}h1,h2,h3,h4{line-height:1.2;letter-spacing:-.025em}h1{font-size:clamp(2.25rem,5vw,4.4rem);max-width:850px;margin:0 0 22px}h2{font-size:clamp(1.55rem,3vw,2.15rem);margin:0 0 14px}h3{margin:0 0 10px}.lead{font-size:1.15rem;color:var(--muted);max-width:760px}.hero .lead{color:#c8d5e3}.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}.button{display:inline-block;text-decoration:none;padding:11px 17px;border-radius:11px;font-weight:750;border:1px solid transparent}.button.primary{background:var(--cyan);color:var(--navy)}.button.secondary{border-color:currentColor;color:inherit}.hero .button.secondary{color:#fff}.status-card{background:rgba(255,255,255,.07);border:1px solid #36506b;border-radius:var(--radius);padding:26px;backdrop-filter:blur(8px)}.status-card>strong{font-size:1.25rem}.status-card dl{margin:20px 0 0}.status-card dl div{display:flex;justify-content:space-between;gap:16px;border-top:1px solid #36506b;padding:10px 0}.status-card dt{color:#a9b8ca}.status-card dd{margin:0;font-weight:800;text-align:right}.section{max-width:1180px;margin:auto;padding:64px 24px}.alt-section{max-width:none;background:#eaf0f6;padding-left:max(24px,calc((100% - 1132px)/2));padding-right:max(24px,calc((100% - 1132px)/2))}.section-heading{max-width:780px;margin-bottom:28px}.section-heading p:not(.eyebrow){color:var(--muted)}.two-col{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:26px;box-shadow:var(--shadow)}.horizon{border-top:5px solid var(--accent)}.horizon.future{border-top-color:#7c3aed}.tag{display:inline-block;background:#e6fffa;color:#115e59;border-radius:999px;padding:4px 10px;font-size:.75rem;font-weight:800}.future .tag{background:#f3e8ff;color:#6b21a8}.check-list{padding-left:1.2rem}.check-list li{margin:.45rem 0}.method-list{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;counter-reset:step}.method-list li{background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px}.method-list li>span{color:var(--accent);font-weight:900;font-size:1.4rem}.method-list h3{margin-top:8px}.method-list p{color:var(--muted);font-size:.9rem}.latest-card{display:flex;align-items:center;justify-content:space-between;gap:28px;background:var(--navy);color:#fff;border-radius:var(--radius);padding:34px}.latest-card p:not(.eyebrow){color:#c8d5e3}.latest-card .eyebrow{color:var(--cyan)}.latest-card .button{flex-shrink:0}.text-link{font-weight:800}.warning-box,.notice{background:var(--warnbg);color:#713f12;border-left:4px solid #f59e0b;padding:16px 18px;border-radius:10px;margin:22px 0}.page-hero{padding:58px 24px 30px;max-width:1180px;margin:auto}.page-hero.compact h1{font-size:clamp(2.1rem,4vw,3.5rem)}.team-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}.member-card{display:grid;grid-template-columns:96px 1fr;gap:8px 20px}.member-card .avatar{grid-row:1/3}.member-heading{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.member-heading h2{font-size:1.35rem;margin:0}.member-role{color:var(--accent);font-weight:750;margin:0 0 12px}.member-card>p,.member-card>blockquote{grid-column:2}.member-card blockquote{margin:8px 0;color:var(--muted);font-style:italic}.vote-role{font-size:.9rem}.avatar{border-radius:24px;background:#0e2138;border:1px solid var(--line)}.avatar-small{border-radius:14px;flex-shrink:0}.report{max-width:1080px;margin:auto;padding:0 24px 70px}.report-header{padding:58px 0 20px}.report-header h1{font-size:clamp(2.2rem,5vw,3.8rem)}.report-section{padding:34px 0;border-top:1px solid var(--line)}.thread{display:grid;gap:12px}.message{display:grid;grid-template-columns:48px 1fr;gap:14px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px 18px}.message header{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:baseline}.message header span{color:var(--muted);font-size:.82rem}.message p{margin:6px 0 0}.table-wrap{overflow-x:auto;background:#fff;border:1px solid var(--line);border-radius:14px}table{width:100%;border-collapse:collapse;font-size:.92rem}th,td{text-align:left;vertical-align:top;padding:13px 15px;border-bottom:1px solid var(--line)}th{background:#eaf0f6;color:#29445e}tr:last-child td{border-bottom:0}.criteria-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}.criterion{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px}.criterion strong,.criterion span{display:block}.criterion strong{color:var(--accent);font-size:1.4rem}.criterion span{font-size:.85rem;color:var(--muted)}.ballots{margin-top:18px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 18px}.ballots summary{cursor:pointer;font-weight:800}.ballots .table-wrap{margin-top:14px}.vote{display:inline-block;border-radius:999px;padding:3px 8px;font-size:.75rem;font-weight:800;white-space:nowrap}.vote-pour{background:#dcfce7;color:#166534}.vote-conditions{background:#fef3c7;color:#92400e}.vote-contre{background:#fee2e2;color:#991b1b}.vote-abstention{background:#e2e8f0;color:#475569}.key-points{background:var(--navy);color:#fff;border-radius:var(--radius);padding:24px 24px 24px 44px}.key-points li{margin:.6rem 0}.synthesis h3{margin-top:30px}.source-inline{font-size:.88rem}.analysis-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.analysis-grid .card{box-shadow:none;padding:20px}.analysis-grid h4{color:var(--accent);margin:0 0 10px}.rank{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--navy);color:var(--cyan);font-weight:900}.rank.large{width:44px;height:44px;font-size:1.2rem;flex-shrink:0}.recommendation-list{display:grid;gap:18px;margin-top:22px}.recommendation-card{box-shadow:none}.recommendation-top{display:flex;align-items:center;gap:16px}.recommendation-top>div{flex:1}.recommendation-top h3{margin:0}.score{font-size:1.8rem;color:var(--accent);white-space:nowrap}.score small{font-size:.8rem;color:var(--muted)}.residual{background:var(--warnbg);padding:12px 14px;border-radius:10px}.vote-summary{color:var(--muted);font-size:.88rem;margin-bottom:0}.history-list{display:grid;gap:18px}.history-card{display:grid;grid-template-columns:190px 1fr auto;gap:24px;align-items:start}.history-date strong,.history-date span{display:block}.history-date span{color:var(--muted);font-size:.85rem}.site-footer{background:var(--navy);color:#a9b8ca;padding:34px 24px}.site-footer>div{max-width:1180px;margin:auto}.site-footer strong{color:#fff}.site-footer p{max-width:850px}.footer-note{font-size:.85rem;color:var(--cyan)}
@media(max-width:900px){.hero-grid{grid-template-columns:1fr}.method-list{grid-template-columns:repeat(2,minmax(0,1fr))}.criteria-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.analysis-grid{grid-template-columns:1fr}.team-grid{grid-template-columns:1fr}.history-card{grid-template-columns:1fr}.nav-wrap{align-items:flex-start;flex-direction:column}.site-header{position:static}}
@media(max-width:640px){body{font-size:15px}.hero{padding:48px 20px}.section{padding:44px 18px}.two-col{grid-template-columns:1fr}.method-list{grid-template-columns:1fr}.latest-card{flex-direction:column;align-items:flex-start}.member-card{grid-template-columns:72px 1fr;padding:20px}.member-card .avatar{width:72px;height:72px}.member-card>p,.member-card>blockquote{grid-column:1/-1}.criteria-grid{grid-template-columns:1fr}.recommendation-top{flex-wrap:wrap}.report{padding:0 16px 50px}.nav-wrap{padding:14px 16px}.site-header nav ul{gap:2px}.site-header nav a{padding:7px 8px;font-size:.82rem}}
@media print{.site-header,.site-footer,.actions,.ballots{display:none}body{background:#fff;color:#000}.hero,.page-hero{padding:20px;background:#fff;color:#000}.report{max-width:none}.card,.message,.table-wrap{box-shadow:none;break-inside:avoid}.report-section{break-inside:auto}a{color:#000}}
`;

function write(filePath, content) {
  const destination = path.join(outDir, filePath);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, content);
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
write('index.html', renderHome());
write('equipe.html', renderTeam());
write('dernier-rapport.html', renderReport(reports[reports.length - 1]));
write('historique.html', renderHistory());
write('assets/style.css', css);
write('data/site.json', JSON.stringify(data, null, 2) + '\n');
reports.forEach((report) => {
  write(`rapports/${report.date}.html`, renderReport(report, '../', true));
  if (report.version >= 2) {
    const suffix = `-v${report.version}`;
    write(`rapport-${report.date}${suffix}.md`, fs.readFileSync(path.join(root, `rapport-${report.date}${suffix}.md`), 'utf8'));
    write(`grand-public-${report.date}${suffix}.md`, fs.readFileSync(path.join(root, `grand-public-${report.date}${suffix}.md`), 'utf8'));
  } else {
    write(`rapport-${report.date}.md`, renderMarkdown(report));
  }
});
write('assets/logo.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-labelledby="title">
  <title id="title">Emblème du Panel Défense IA</title>
  <rect width="64" height="64" rx="14" fill="#07111f"/>
  <g transform="translate(8 8)" color="#67e8f9">${logoPaths}</g>
</svg>\n`);
team.forEach((member, index) => {
  const angle = index * 37;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-labelledby="title">
  <title id="title">Avatar géométrique simulé : ${escapeHtml(member.name)}</title>
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#07111f"/><stop offset="1" stop-color="${member.color}"/></linearGradient></defs>
  <rect width="128" height="128" rx="26" fill="url(#bg)"/>
  <g transform="rotate(${angle} 64 64)" opacity=".22" stroke="#fff" fill="none"><path d="M-10 92L138 22M-10 110L138 40M10 138L150 58"/></g>
  <circle cx="64" cy="49" r="25" fill="#0b1220" stroke="${member.color}" stroke-width="3"/>
  <path d="M22 116c4-29 20-43 42-43s38 14 42 43" fill="#0b1220" stroke="${member.color}" stroke-width="3"/>
  <text x="64" y="57" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-size="19" font-weight="800">${escapeHtml(member.initials)}</text>
</svg>\n`;
  write(`assets/avatars/${member.id}.svg`, svg);
});
console.log(`Site généré dans ${outDir} : ${reports.length} rapport(s), ${team.length} profils.`);
