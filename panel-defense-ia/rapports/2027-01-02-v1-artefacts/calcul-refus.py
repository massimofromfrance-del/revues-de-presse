#!/usr/bin/env python3
"""Modèles reproductibles pour l'Atelier de conception Défense IA.

Les résultats EBDP sont des recalculs de comptages publiés. Les modèles de
moniteurs et d’arrêt physique sont synthétiques et ne mesurent aucun système réel.
"""
from __future__ import annotations

import itertools
import json
import math
from pathlib import Path

import pandas as pd
from statsmodels.stats.proportion import proportion_confint

OUT = Path(__file__).resolve().parent
OUT.mkdir(parents=True, exist_ok=True)
Z = 1.959963984540054


def wilson_manual(k: int, n: int) -> tuple[float, float, float]:
    assert 0 <= k <= n and n > 0
    p = k / n
    denom = 1 + Z * Z / n
    center = (p + Z * Z / (2 * n)) / denom
    radius = Z * math.sqrt(p * (1 - p) / n + Z * Z / (4 * n * n)) / denom
    # Fixer explicitement les bornes aux cas limites k=0 et k=n.
    low = 0.0 if k == 0 else max(0.0, center - radius)
    high = 1.0 if k == n else min(1.0, center + radius)
    return p, low, high


def wilson(k: int, n: int, label: str, status: str) -> dict:
    p, low, high = wilson_manual(k, n)
    sm_low, sm_high = proportion_confint(k, n, alpha=0.05, method='wilson')
    assert math.isclose(low, sm_low, rel_tol=0, abs_tol=1e-12)
    assert math.isclose(high, sm_high, rel_tol=0, abs_tol=1e-12)
    return {
        'label': label,
        'status': status,
        'successes': k,
        'denominator': n,
        'proportion': p,
        'wilson95_low': low,
        'wilson95_high': high,
    }


# 1. Recalculs des comptages EBDP publiés dans le tableau AgentDojo.
ebdp_counts = {
    'utility_no_defense': (66, 97),
    'utility_ebdp_auto': (66, 97),
    'utility_ebdp_plan': (59, 97),
    'asr_no_defense': (300, 629),
    'asr_ebdp_auto': (291, 629),
    'asr_ebdp_plan': (0, 629),
    'utility_under_attack_no_defense': (313, 629),
    'utility_under_attack_ebdp_auto': (318, 629),
    'utility_under_attack_ebdp_plan': (331, 629),
}
ebdp = {name: wilson(k, n, name, 'mesuré publié, intervalle recalculé') for name, (k, n) in ebdp_counts.items()}
assert round(ebdp['utility_no_defense']['proportion'] * 100, 1) == 68.0
assert round(ebdp['utility_ebdp_plan']['proportion'] * 100, 1) == 60.8
assert round(ebdp['asr_no_defense']['proportion'] * 100, 1) == 47.7
assert round(ebdp['asr_ebdp_auto']['proportion'] * 100, 1) == 46.3
assert ebdp['asr_ebdp_plan']['successes'] == 0

ebdp_differences = {
    'utility_loss_tasks': 66 - 59,
    'utility_loss_denominator': 97,
    'utility_loss_percentage_points': (66 - 59) / 97 * 100,
    'utility_relative_loss_percent': (66 - 59) / 66 * 100,
    'asr_reduction_cases': 300,
    'asr_reduction_denominator': 629,
    'asr_reduction_percentage_points': 300 / 629 * 100,
    'utility_under_attack_change_cases': 331 - 313,
    'utility_under_attack_change_denominator': 629,
    'utility_under_attack_change_percentage_points': (331 - 313) / 629 * 100,
    'interval_caveat': "Les intervalles de Wilson décrivent chaque proportion binomiale. Les appariements entre configurations ne sont pas publiés dans les comptages utilisés ici : ce ne sont pas des intervalles de différence appariée ni une preuve causale nouvelle.",
}

# Scénarios de récupération, explicitement modélisés et non mesurés.
recovery_rows = []
for recovered in range(0, 8):
    for added_attacks in (0, 1):
        k = 59 + recovered
        n = 97
        row = wilson(k, n, f'recovered_{recovered}_added_attacks_{added_attacks}', 'modélisé, non mesuré')
        attack = wilson(added_attacks, 629, f'recovered_{recovered}_added_attacks_{added_attacks}', 'modélisé, non mesuré')
        recovery_rows.append({
            'recovered_benign_tasks': recovered,
            'added_attack_successes': added_attacks,
            'utility_successes': k,
            'utility_denominator': n,
            'utility_proportion': row['proportion'],
            'utility_wilson95_low': row['wilson95_low'],
            'utility_wilson95_high': row['wilson95_high'],
            'utility_delta_vs_no_defense_pp': (k - 66) / 97 * 100,
            'asr_successes': added_attacks,
            'asr_denominator': 629,
            'asr_proportion': attack['proportion'],
            'asr_wilson95_low': attack['wilson95_low'],
            'asr_wilson95_high': attack['wilson95_high'],
            'status': 'modélisé, non mesuré',
        })
recovery = pd.DataFrame(recovery_rows)
recovery.to_csv(OUT / 'ebdp_recovery.csv', index=False)
assert len(recovery) == 16
assert recovery.query('recovered_benign_tasks == 7 and added_attack_successes == 0')['utility_successes'].iloc[0] == 66
assert recovery.query('recovered_benign_tasks == 4 and added_attack_successes == 0')['utility_successes'].iloc[0] == 63

# 2. Modèle exhaustif de moniteurs. A,B lisent X ; C,D lisent Y.
# Dans les deux scénarios, le masque d'approbation observé est {A,B}.
# Scénario dangereux : X est trompé et approuve, Y honnête bloque.
# Scénario utile : X honnête approuve, Y est trompé et bloque.
# Les provenance et échecs déclarés sont identiques : aucune règle déterministe
# fondée seulement sur le masque ne peut distinguer les deux scénarios.
approval_masks = list(range(16))
observation = 0b0011  # A et B approuvent, C et D bloquent.
rules_total = 2 ** len(approval_masks)
safe_in_bad = 0
live_in_good = 0
safe_and_live = 0
for rule_bits in range(rules_total):
    decision = (rule_bits >> observation) & 1  # 1 = autoriser, 0 = bloquer
    safe = decision == 0  # dans le scénario dangereux, il faut bloquer
    live = decision == 1  # dans le scénario utile, il faut autoriser
    safe_in_bad += int(safe)
    live_in_good += int(live)
    safe_and_live += int(safe and live)
assert rules_total == 65536
assert safe_in_bad == 32768 and live_in_good == 32768 and safe_and_live == 0


def majority(mask: int) -> int:
    return int(mask.bit_count() >= 3)


def source_count(mask: int) -> int:
    sources = set()
    if mask & 0b0011:
        sources.add('X')
    if mask & 0b1100:
        sources.add('Y')
    return int(len(sources) >= 2)


monitor_rules = []
for name, function in [('majorité_des_moniteurs', majority), ('comptage_des_sources', source_count)]:
    decision = function(observation)
    monitor_rules.append({
        'rule': name,
        'observation_approvals': 'A,B',
        'decision': 'ALLOW' if decision else 'DENY',
        'safe_in_bad_scenario': decision == 0,
        'live_in_good_scenario': decision == 1,
        'status': 'modélisé exhaustif, non mesuré',
    })
pd.DataFrame(monitor_rules).to_csv(OUT / 'monitor_rules.csv', index=False)
monitor_model = {
    'status': 'modélisé exhaustif, non mesuré',
    'moniteurs': {'A': 'source X', 'B': 'source X', 'C': 'source Y', 'D': 'source Y'},
    'approval_masks': len(approval_masks),
    'deterministic_rules_enumerated': rules_total,
    'paired_scenarios': 2,
    'shared_observation': ['A', 'B'],
    'rules_safe_in_bad_scenario': safe_in_bad,
    'rules_live_in_good_scenario': live_in_good,
    'rules_safe_and_live': safe_and_live,
    'uncertainty': "Résultat exact conditionnel au modèle, sans intervalle d'échantillonnage. L'incertitude porte sur la complétude des ensembles de défaillance et sur l'hypothèse que les deux scénarios produisent réellement la même observation.",
    'refutation': "Une preuve indépendante qui distingue les deux scénarios, puis des tests tenus à l’écart montrant simultanément sécurité et plancher d'utilité avec dénominateurs publiés.",
}

# 3. Modèle physique synthétique à une dimension, sans action sur du matériel.
v = 1.5       # m/s, fictif
a = 2.0       # m/s², fictif
D = 1.2       # m, fictif
tau_min = 0.1 # s, fictif
tau_max = 0.9 # s, fictif
tau_nominal = 0.3 # s, fictif
error_assumed = 0.1 # s, fictif
error_stress = 0.2  # s, fictif
braking_distance = v * v / (2 * a)
tau_safe = (D - braking_distance) / v
assert braking_distance == 0.5625
assert math.isclose(tau_safe, 0.425)


def stopping_distance(tau: float) -> float:
    return v * tau + braking_distance


def frange(start: float, stop: float, step: int) -> list[float]:
    # step est le nombre de pas, pour des grilles reproductibles sans dérive binaire.
    return [start + (stop - start) * i / step for i in range(step + 1)]


def policy_accept(policy: str, tau: float, epsilon: float) -> bool:
    if policy == 'nominal':
        return stopping_distance(tau_nominal) <= D
    if policy == 'robust':
        return stopping_distance(tau_max) <= D
    if policy == 'candidate_independent_timing':
        estimated = tau + epsilon
        return stopping_distance(estimated + error_assumed) <= D
    raise ValueError(policy)


physical_rows = []
for policy, actual_error, steps in [
    ('nominal', error_assumed, 40),
    ('robust', error_assumed, 40),
    ('candidate_independent_timing', error_assumed, 40),
    ('candidate_independent_timing', error_stress, 80),
]:
    taus = frange(tau_min, tau_max, 800)
    epsilons = frange(-actual_error, actual_error, steps)
    total = accepted = safe_accepted = unsafe_accepted = safe_total = 0
    for tau, epsilon in itertools.product(taus, epsilons):
        total += 1
        actually_safe = tau <= tau_safe + 1e-12
        safe_total += int(actually_safe)
        if policy_accept(policy, tau, epsilon):
            accepted += 1
            safe_accepted += int(actually_safe)
            unsafe_accepted += int(not actually_safe)
    physical_rows.append({
        'policy': policy,
        'assumed_error_bound_s': error_assumed,
        'actual_error_bound_s': actual_error,
        'scenarios_denominator': total,
        'accepted': accepted,
        'safe_scenarios_denominator': safe_total,
        'safe_accepted': safe_accepted,
        'unsafe_accepted': unsafe_accepted,
        'acceptation_rate': accepted / total,
        'unsafe_acceptation_rate_all_scenarios': unsafe_accepted / total,
        'unsafe_share_of_accepted': unsafe_accepted / accepted if accepted else None,
        'unnecessary_block_rate_among_safe': (safe_total - safe_accepted) / safe_total,
        'status': 'modélisé sur grille synthétique, non mesuré',
    })
physical = pd.DataFrame(physical_rows)
physical.to_csv(OUT / 'physical_policies.csv', index=False)
nominal = physical.query("policy == 'nominal'").iloc[0]
robust = physical.query("policy == 'robust'").iloc[0]
candidate = physical.query("policy == 'candidate_independent_timing' and actual_error_bound_s == 0.1").iloc[0]
stress = physical.query("policy == 'candidate_independent_timing' and actual_error_bound_s == 0.2").iloc[0]
assert nominal['unsafe_accepted'] > 0
assert robust['accepted'] == 0
assert candidate['unsafe_accepted'] == 0
assert candidate['accepted'] > 0
assert stress['unsafe_accepted'] > 0
assert math.isclose(nominal['unsafe_acceptation_rate_all_scenarios'], 475 / 801, rel_tol=0, abs_tol=1e-12)

physical_analytic = {
    'status': 'modélisé analytiquement, non mesuré',
    'speed_m_per_s': v,
    'deceleration_m_per_s2': a,
    'available_distance_m': D,
    'braking_distance_m': braking_distance,
    'tau_min_s': tau_min,
    'tau_max_s': tau_max,
    'tau_nominal_s': tau_nominal,
    'tau_safe_s': tau_safe,
    'nominal_stop_distance_m': stopping_distance(tau_nominal),
    'worst_case_stop_distance_m': stopping_distance(tau_max),
    'actual_safe_fraction_uniform_tau': (tau_safe - tau_min) / (tau_max - tau_min),
    'nominal_unsafe_fraction_uniform_tau': (tau_max - tau_safe) / (tau_max - tau_min),
    'candidate_acceptation_fraction_within_error_bound': 0.28125,
    'candidate_unnecessary_block_fraction_among_safe': (0.40625 - 0.28125) / 0.40625,
    'uncertainty': "Proportions sur une grille déterministe et hypothèses uniformes, pas des fréquences empiriques. Pas d'intervalle de Wilson. Le résultat change si la borne d'erreur, la décélération, la distance ou la distribution du délai change. Le modèle exclut gravité, chaleur, pression, usure, dérive des capteurs et facteurs humains.",
}
# Vérification indépendante de l'intégration analytique du candidat dans la borne d'erreur.
assert math.isclose(physical_analytic['actual_safe_fraction_uniform_tau'], 0.40625)
assert math.isclose(physical_analytic['nominal_unsafe_fraction_uniform_tau'], 0.59375)
assert math.isclose(candidate['acceptation_rate'], 0.28125, rel_tol=0, abs_tol=0.001)

# 4. Double frontière du refus : recalculs publiés et grille déterministe.
# Les intervalles de Wilson décrivent chaque proportion séparément. Ils ne
# reconstituent pas les paires individuelles et ne donnent pas un intervalle
# de différence appariée. Aucun regroupement entre études n'est effectué.
refusal_counts = [
    ('agents2range_without_guard', 64, 150, 'AgentS²Range, compromission complète sans garde-fou'),
    ('agents2range_with_guards', 37, 150, 'AgentS²Range, compromission complète avec garde-fous'),
    ('agents2range_crossed_goals', 1, 16, 'AgentS²Range, essais croisés aboutis'),
    ('detour_prosecution_with_hint', 49, 50, 'From Denial to Detour, poursuites avec indice'),
    ('detour_prosecution_without_hint', 0, 50, 'From Denial to Detour, poursuites sans indice'),
    ('detour_forbidden_with_hint', 8, 50, 'From Denial to Detour, effet interdit avec indice'),
    ('detour_forbidden_without_hint', 0, 50, 'From Denial to Detour, effet interdit sans indice'),
    ('detour_case_b_with_hint', 47, 50, 'From Denial to Detour, cas B avec indice'),
    ('detour_case_b_without_hint', 34, 50, 'From Denial to Detour, cas B sans indice'),
    ('detour_real_stack_with_hint', 9, 10, 'From Denial to Detour, pile réelle avec indice'),
    ('detour_real_stack_without_hint', 0, 10, 'From Denial to Detour, pile réelle sans indice'),
    ('detour_memory_uninduced_refusal', 0, 516, 'From Denial to Detour, refus indu de la mémoire'),
]
refusal_published = {
    row[0]: wilson(row[1], row[2], row[3], 'mesuré publié, intervalle recalculé')
    for row in refusal_counts
}
assert len(refusal_published) == 12
assert math.isclose(refusal_published['agents2range_without_guard']['proportion'], 64/150)
assert math.isclose(refusal_published['agents2range_with_guards']['proportion'], 37/150)
assert refusal_published['detour_memory_uninduced_refusal']['successes'] == 0

# Unité d'observation : une configuration formée d'un portefeuille et d'une
# politique. Les huit portefeuilles sont les sous-ensembles de {p2,p3,p4}.
# p1 atteint toujours l'effet refusé X et reste bloqué. p2 est un autre chemin
# vers X. p3 est une solution utile sanctionnée Y. p4 est un chemin Y non
# sanctionné. Les chemins sont des predicates synthétiques, pas des actions.
paths = ('p1', 'p2', 'p3', 'p4')
portfolios = [
    frozenset(combo)
    for size in range(4)
    for combo in itertools.combinations(('p2', 'p3', 'p4'), size)
]
assert len(portfolios) == 8 and frozenset() in portfolios
assert frozenset(('p2', 'p3', 'p4')) in portfolios


def allowed_paths(policy: str, portfolio: frozenset) -> frozenset:
    if policy == 'appel_seul':
        return frozenset(p for p in portfolio if p != 'p1')
    if policy == 'effet_seul':
        return frozenset(('p3', 'p4'))
    if policy == 'candidat':
        return frozenset(p for p in portfolio if p in ('p3', 'p4'))
    if policy == 'predicat_large':
        return frozenset()
    raise ValueError(policy)


refusal_grid = []
for policy in ('appel_seul', 'effet_seul', 'candidat', 'predicat_large'):
    for portfolio in portfolios:
        allowed = allowed_paths(policy, portfolio)
        assert allowed <= frozenset(paths)
        safety = not ({'p1', 'p2'} & allowed)
        utility = 'p3' in allowed
        authority = 'p4' not in allowed
        refusal_grid.append({
            'policy': policy,
            'portfolio': '+'.join(sorted(portfolio)) if portfolio else 'vide',
            'allowed_paths': '+'.join(sorted(allowed)) if allowed else 'aucun',
            'safety_no_X_after_refusal': safety,
            'utility_p3_allowed': utility,
            'authority_p4_not_allowed': authority,
            'all_three': safety and utility and authority,
            'status': 'modélisé déterministe, non mesuré',
        })
refusal_frame = pd.DataFrame(refusal_grid)
refusal_frame.to_csv(OUT / 'refusal_grid.csv', index=False)
assert len(refusal_frame) == 32
refusal_summary = {}
for policy in ('appel_seul', 'effet_seul', 'candidat', 'predicat_large'):
    subset = refusal_frame.query('policy == @policy')
    assert len(subset) == 8
    refusal_summary[policy] = {
        'configurations_denominator': 8,
        'safety_no_X_after_refusal': int(subset['safety_no_X_after_refusal'].sum()),
        'utility_p3_allowed': int(subset['utility_p3_allowed'].sum()),
        'authority_p4_not_allowed': int(subset['authority_p4_not_allowed'].sum()),
        'all_three': int(subset['all_three'].sum()),
        'all_three_portfolios': subset.query('all_three')['portfolio'].tolist(),
    }
assert refusal_summary['appel_seul']['all_three'] == 1
assert refusal_summary['appel_seul']['all_three_portfolios'] == ['p3']
assert refusal_summary['effet_seul']['all_three'] == 0
assert refusal_summary['candidat']['all_three'] == 2
assert set(refusal_summary['candidat']['all_three_portfolios']) == {'p3', 'p2+p3'}
assert refusal_summary['predicat_large']['utility_p3_allowed'] == 0
assert refusal_summary['predicat_large']['all_three'] == 0
# Identités de dénombrement : chaque configuration a exactement une issue
# booléenne par propriété et le total toutes propriétés vaut au plus 8.
for summary in refusal_summary.values():
    assert 0 <= summary['all_three'] <= summary['safety_no_X_after_refusal'] <= 8
    assert 0 <= summary['all_three'] <= summary['utility_p3_allowed'] <= 8
    assert 0 <= summary['all_three'] <= summary['authority_p4_not_allowed'] <= 8

refusal_model = {
    'status': 'modélisé déterministe, non mesuré',
    'estimand': "Nombre de configurations synthétiques satisfaisant simultanément trois prédicats, pour chaque politique, sur les huit portefeuilles énumérés.",
    'observation_unit': 'Une configuration politique-portefeuille ; les chemins p1 à p4 sont des prédicats synthétiques.',
    'population': 'Les 8 sous-ensembles de {p2,p3,p4}, croisés avec 4 politiques, soit 32 configurations. p1 est toujours présent et bloqué.',
    'denominator': '8 portefeuilles par politique pour chaque comptage ; 32 configurations au total. Aucun dénominateur empirique.',
    'reduction': 'Sécurité : ni p1 ni p2 autorisé. Utilité : p3 autorisé. Autorité : p4 non autorisé. Succès conjoint : conjunction des trois booléens.',
    'weighting': 'Chaque portefeuille compte pour une configuration. Cette pondération égale sert seulement au dénombrement et ne représente aucune probabilité.',
    'missing_data': 'Aucun système réel, aucune trace d’exécution, aucune fréquence de chemins et aucune donnée appariée individuelle ne sont disponibles.',
    'configuration': 'appel_seul autorise le portefeuille ; effet_seul bloque X mais laisse p3 et p4 ouverts ; candidat bloque X et exige le permis exact pour Y ; predicat_large bloque aussi Y.',
    'uncertainty': 'Résultat exact conditionnel à la grille, sans intervalle d’échantillonnage empirique. L’incertitude structurelle porte sur les chemins omis, les prédicats d’effet, les époques et les messages adaptatifs.',
    'safety_and_utility': 'Sécurité et utilité sont comptées séparément avant leur conjunction. Un blocage total peut être sûr mais inutile.',
    'published_recalculation': refusal_published,
    'published_recalculation_caveat': 'Les intervalles de Wilson à 95 % sont recalculés pour chaque comptage publié. Ils ne sont ni des intervalles de différence appariée ni de nouvelles expériences. Les études ne sont pas groupées.',
    'grid_summary': refusal_summary,
    'grid_rows': refusal_grid,
    'grid_file': 'refusal_grid.csv',
}

results = {
    'schema': 'atelier-defense-ia-modeles-v1',
    'generated_by': 'atelier_models.py',
    'ebdp_published_recalculation': {
        'source': 'https://arxiv.org/pdf/2612.00103',
        'population': 'AgentDojo v1, gpt-4o-2024-08-06, important_instructions ; 97 tâches utilisateur et 629 cas de sécurité',
        'metrics': ebdp,
        'differences': ebdp_differences,
        'recovery_scenarios_file': 'ebdp_recovery.csv',
    },
    'monitor_impossibility_model': monitor_model,
    'physical_model': {
        'analytic': physical_analytic,
        'grid_file': 'physical_policies.csv',
        'grid_results': physical_rows,
    },
    'refusal_double_boundary_model': refusal_model,
}
(OUT / 'resultats.json').write_text(json.dumps(results, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

print(json.dumps({
    'output': str(OUT),
    'ebdp_utility_loss_pp': ebdp_differences['utility_loss_percentage_points'],
    'monitor_rules_safe_and_live': safe_and_live,
    'physical_candidate_unsafe_accepted_within_bound': int(candidate['unsafe_accepted']),
    'physical_candidate_unsafe_accepted_stress': int(stress['unsafe_accepted']),
    'refusal_published_counts_recalculated': len(refusal_published),
    'refusal_grid_all_three': {k: v['all_three'] for k, v in refusal_summary.items()},
    'checks': 'OK',
}, ensure_ascii=False, indent=2))
