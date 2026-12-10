#!/usr/bin/env python3
"""Consolidate all 26x5 full V9 dossiers; do not impute dead characters' money."""
from __future__ import annotations
import argparse,csv,json,statistics,collections,pathlib
from datetime import date
CAREER_LABELS={
'marchand':'Employé du marché','coursier':'Coursier','forgeron':'Forgeron','reparateur':'Réparateur',
'eleveur-insectes':'Éleveur d’insectes','presse-myc':'Presse de mycélium','coupe-ronde':'Coupe de Rondes',
'cuisinier':'Cuisinier','reserve-restaurant':'Réserve du restaurant','manutentionnaire':'Manutentionnaire',
'magasinier':'Magasinier','soignant':'Infirmier','pharmacien':'Pharmacien','garde':'Garde',
'inspecteur':'Inspecteur du Conseil','artiste':'Artiste','marchand-independant':'Marchand indépendant',
'expeditionnaire':'Expéditionnaire','mafieux-livraison':'Pègre : livraison','mafieux-recouvrement':'Pègre : recouvrement',
'mafieux-protection':'Pègre : protection','mafieux-escort':'Pègre : collecte spécialisée',
'mafieux-eau':'Pègre : eau de mycélium','conseiller':'Conseiller','jeux-pegre':'Pègre : gestion des jeux',
'fosse-insectes':'Pègre : fosse à insectes'}
WORLDS='ABCDE';DAYS=[10,30,60,100]
def median(vals):return statistics.median(vals) if vals else None
def f(n,prec=1):return '—' if n is None else f'{n:.{prec}f}' if isinstance(n,float) else str(n)
parser=argparse.ArgumentParser();parser.add_argument('results',type=pathlib.Path);parser.add_argument('--dest',type=pathlib.Path,required=True);args=parser.parse_args()
args.dest.mkdir(parents=True,exist_ok=True)
dossiers={};bad=[]
for world in WORLDS:
 for career in CAREER_LABELS:
  p=args.results / f'{world}__{career}.json'
  if not p.exists():bad.append(f'Missing {p.name}');continue
  try:d=json.loads(p.read_text(encoding='utf-8'))
  except Exception as e:bad.append(f'Invalid {p.name}: {e}');continue
  if d.get('career')!=career or d.get('world')!=world:bad.append(f'Mismatch {p.name}');continue
  dossiers[(world,career)]=d
def effective_coverage(d):
    if d['career']=='artiste':
        return 'limited-art-no-joint-works-or-relic-expedition-route'
    if d['kind']=='employment' and (
        d['finalState'].get('grade') is None
        or d['finalState'].get('grade', -1)<0
        or not (d['finalState'].get('services') or 0)):
        return 'no-effective-employed-work'
    return d.get('careerCoverage','unknown')
rank_rows=[];all_rows=[];quality=collections.Counter();total_success=collections.Counter()
for career,label in CAREER_LABELS.items():
 group=[dossiers[(w,career)] for w in WORLDS if (w,career) in dossiers]
 survived={day:sum(1 for d in group if str(day) in d['checkpoints'] and d['checkpoints'][str(day)].get('observedDay',0)>day and not d['checkpoints'][str(day)].get('atTerminal') and d['checkpoints'][str(day)].get('dead') is False and d['checkpoints'][str(day)].get('expelled') is False) for day in DAYS}
 # For checkpoint observed exactly at start of following day via hook, survival means alive at end of required day.
 wages=group[0]['kind']=='employment' if group else False
 stats={'career':career,'libelle':label,'groupe':'salarié' if wages else group[0]['kind'] if group else 'inconnu',
  'mondes_tests':len(group),'jours_survie_moyenne':round(statistics.mean([min(d['finalDay'],100) for d in group]),1) if group else None,
  'survivants_J10':survived[10],'survivants_J30':survived[30],
  'survivants_J60':survived[60],'survivants_J100':survived[100],
  'recrutes':sum(1 for d in group if d['finalState']['grade'] is not None and d['finalState']['grade']>=0) if wages else None,
  'grade_max':max([d['finalState']['grade'] for d in group if d['finalState']['grade'] is not None and d['finalState']['grade']>=0],default=None) if wages else None,
  'promotions_total':sum(d['finalState'].get('promotions',0) or 0 for d in group) if wages else None,
  'revenu_petits_travaux':sum(d['care'].get('sideJobMoney',0) for d in group),
  'expulsions_medicales':sum(bool(d['terminalAt'] and d['terminalAt']['reason']=='medicalExpulsion') for d in group),
  'deces':sum(bool(d['terminalAt'] and d['terminalAt']['reason']=='death') for d in group),
  'terminal_sans_issue':sum(1 for d in group if not d['terminalAt'] and d['finalDay']<100),
  'dossiers_non_valides':sum(bool(d.get('errors') or effective_coverage(d)!='observed') for d in group),
  'erreurs_js':sum(bool(d.get('errors')) for d in group)}
 for day in DAYS:
  alive=[d['checkpoints'][str(day)]['money'] for d in group if str(day) in d['checkpoints'] and d['checkpoints'][str(day)].get('observedDay',0)>day and not d['checkpoints'][str(day)].get('dead') and not d['checkpoints'][str(day)].get('expelled')]
  stats[f'jetons_mediane_J{day}_survivants']=median(alive)
 rank_rows.append(stats)
 for d in group:
  quality[effective_coverage(d)]+=1
  for day in DAYS:
   snap=d['checkpoints'].get(str(day));alive=bool(snap and snap.get('observedDay',0)>day and not snap.get('dead') and not snap.get('expelled') and not snap.get('atTerminal'))
   all_rows.append({'metier':career,'libelle':label,'groupe':d['kind'],'monde':d['world'],'jour_cible':day,
    'survie':int(alive),'jalon_observe':int(bool(snap)),'jour_reel_observation':snap.get('observedDay') if snap else None,
    'jetons':snap.get('money') if alive else None,'grade':snap.get('grade') if alive else None,
    'services':snap.get('services') if alive else None,'reputation':snap.get('standing') if alive else None,
    'sante':round(snap.get('health',0),1) if alive else None,'fatigue':round(snap.get('fatigue',0),1) if alive else None,
    'appreciation':snap.get('trust') if alive else None,'deces_ou_expulsion_jour':d['terminalAt']['day'] if d['terminalAt'] else None,
    'issue':d['terminalAt']['reason'] if d['terminalAt'] else 'vivant/fin',
    'sources_revenus_secondaires':d['care'].get('sideJobMoney'),
    'couverture_carriere':effective_coverage(d),'erreurs':len(d.get('errors',[])),
    'demandes_horloge_arriere':d['clockAudit']['backwardRequests']})

def writecsv(path,rows):
 with path.open('w',newline='',encoding='utf-8') as h:
  if rows:
   writer=csv.DictWriter(h,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
writecsv(args.dest/'SOUPIR_BENCHMARK_V8_CARRIERES_SYNTHESE.csv',rank_rows)
writecsv(args.dest/'SOUPIR_BENCHMARK_V8_JALONS_26x5.csv',all_rows)
with (args.dest/'SOUPIR_BENCHMARK_V8_RESUME.json').open('w',encoding='utf-8') as h:
 json.dump({'protocol':'professional-V8','expectedDossiers':130,'readableDossiers':len(dossiers),'invalid':bad,'coverage':quality,'careers':rank_rows},h,ensure_ascii=False,indent=2)
allruns=list(dossiers.values())
lines=['# SOUPIR: The Bastion — benchmark professionnel V8, cinq mondes', '',
  f'**{len(dossiers)}/130 simulations J100 demandées**, un seul profil professionnel légal par métier ; {len(bad)} dossier(s) absent(s) ou corrompu(s).',
  'La version testée est **v0.2.120**, sans modification des règles de salaire, de promotion ou de métier par rapport à v0.2.119.', '',
  '## Lire correctement ce test', '',
  '- Les jalons J10/J30/J60/J100 sont relevés par le temps réel du jeu. Un personnage mort/expulsé avant un jalon n’a **pas de solde à ce jalon** (il n’est pas remplacé par zéro).',
  '- L’automate règle nourriture/eau/loyer, utilise les soins accessibles et entraîne les compétences par travail, lecture et livres. Les petits travaux d’appoint ne sont accessibles aux indépendants/factions que lorsqu’ils manquent de jetons, et leur revenu est tracé séparément.',
  '- Le modèle n’est pas une preuve d’équilibre général : il décrit la **stratégie du bot V8**. Le nombre de survivants peut être faible en raison des risques et de l’efficacité imparfaite de cette politique.',
  '- Temps chronologique monotone, hooks de survie, économie, expéditions, pègre et Conseil inclus. La plupart des hooks narratifs sont désactivés pour le test économique : les résultats ne sont donc pas un benchmark narratif complet.',
  '- Les déplacements entre quartiers sont encore parfois instantanés dans les anciens robots. L’accès à la politique électorale et aux branches avancées de la pègre n’est pas complet : **ne pas les classer comme métiers non viables**.',
  '- Un métier salarié qui ne parvient pas à obtenir son contrat ou à terminer au moins un service est marqué « non évalué », même si le personnage est mort ou expulsé avant J30.', '',
  '## Survie par échéance', '', '| Jalon | Tous les parcours /130 | Salariés /75 | Non salariés /55 |', '|---|---:|---:|---:|']
for day in DAYS:
 good=[d for d in allruns if str(day) in d['checkpoints'] and d['checkpoints'][str(day)].get('observedDay',0)>day and not d['checkpoints'][str(day)].get('dead') and not d['checkpoints'][str(day)].get('expelled') and not d['checkpoints'][str(day)].get('atTerminal')]
 salary=sum(d['kind']=='employment' for d in good)
 lines.append(f'| J{day} | {len(good)}/130 | {salary}/75 | {len(good)-salary}/55 |')
lines+=['','## Matrice des 26 carrières (survivants parmi cinq mondes)','',
'| Carrière | J10 | J30 | J60 | J100 | Jour final moyen | Grade max observé | Qualité de couverture |','|---|---:|---:|---:|---:|---:|---:|---|']
for row in rank_rows:
 coverage='partielle / entrée métier non garantie' if row['dossiers_non_valides'] else 'actions observées'
 lines.append(f"| {row['libelle']} | {row['survivants_J10']}/5 | {row['survivants_J30']}/5 | {row['survivants_J60']}/5 | {row['survivants_J100']}/5 | {f(row['jours_survie_moyenne'])} | {f(row['grade_max'])} | {coverage} |")
lines+=['','## Causes d’arrêt', '',
 f"- Décès : **{sum(bool(d.get('terminalAt') and d['terminalAt']['reason']=='death') for d in allruns)}** ; expulsions médicales : **{sum(bool(d.get('terminalAt') and d['terminalAt']['reason']=='medicalExpulsion') for d in allruns)}** ; autres / encore en vie : **{sum(not d.get('terminalAt') for d in allruns)}**.",
 f"- Dossiers avec exception du moteur de test : **{sum(bool(d.get('errors')) for d in allruns)}**. Retours arrière de l'horloge : **{sum(d['clockAudit']['calendarRegression'] for d in allruns)}** ; tentatives anciennes empêchées : **{sum(d['clockAudit']['backwardRequests'] for d in allruns)}**.",
 '- Les pertes précoces se lisent avec les champs `finalState` : jetons, provisions, dettes médicales, blessures, fatigue, réputation et loyer. Une mort avec des jetons ne signifie pas une faillite.', '',
 '## Couverture du pilotage professionnel', '',
  f'Répartition des parcours par qualité d’exécution : **{dict(quality)}**. Les cas sans service effectif ne doivent pas être assimilés à une carrière évaluée.', '',
  '## Couverture des voies indépendantes et des factions', '',
 'Ces données ne valent pas une classification économique complète pour les parcours marqués « couverture partielle ». Il faut terminer les interactions des élections et de la pègre spécialisée, puis vérifier que les marchandises de l’étal et les expéditions peuvent être pilotées sur 100 jours.',
 '', '## Classement prudent et prochaines actions', '',
 'On peut comparer les promotions des salariés **uniquement lorsqu’ils restent vivants assez longtemps**. Les autres métiers ne doivent pas être sanctionnés pour une action non automatisée. Avant de modifier les salaires, identifier les causes dominantes de mortalité et vérifier plusieurs stratégies de logement, de repos et d’activité complémentaire.', '',
 '## Reproductibilité', '',
 '`node src/tests/benchmark-profession-v8/run-matrix.sh <dossier>` lance les 26×5 parcours. En sortie, JSON individuel, jalons CSV, synthèse et contrôles sont disponibles dans les fichiers QA.', '']
(args.dest/'SOUPIR_BENCHMARK_V8_RAPPORT.md').write_text('\n'.join(lines),encoding='utf-8')
print(json.dumps({'dossiers':len(dossiers),'missing':bad[:10],
 'survival':{x:sum(r[f'survivants_J{x}'] for r in rank_rows) for x in DAYS},
 'deaths':sum(r['deces'] for r in rank_rows),'expelled':sum(r['expulsions_medicales'] for r in rank_rows),
 'errors':sum(r['erreurs_js'] for r in rank_rows)},ensure_ascii=False,indent=2))
