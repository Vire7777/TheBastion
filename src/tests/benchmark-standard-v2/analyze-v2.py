#!/usr/bin/env python3
"""V2: summarize actually rendered narrative episodes and real career actions."""
import argparse,collections,csv,json,pathlib,sys
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent.parent/'benchmark-standard-v1'))
# V1 analyzer is an immutable counting reference; use the same counting semantics.
import importlib.util
source=pathlib.Path(__file__).resolve().parent.parent/'benchmark-standard-v1'/'analyze-results-v1.py'
spec=importlib.util.spec_from_file_location('v1_analyzer',source)
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
parser=argparse.ArgumentParser();parser.add_argument('output',type=pathlib.Path);parser.add_argument('--expected-days',type=int,default=30);parser.add_argument('--allow-partial',action='store_true')
a=parser.parse_args();files=sorted((a.output/'social').glob('*.json'));rows=[];errors=[];stories=[]
for f in files:
 try:d=json.loads(f.read_text())
 except Exception as exc:errors.append(f'{f}: {exc}');continue
 if d.get('protocol')!='SOUPIR_BENCHMARK_STANDARD_V2_2026-11-10/social-careers':errors.append(f'{f}: wrong protocol');continue
 if d['errors']:errors.append(f'{f}: {len(d["errors"])} simulator errors')
 if not a.allow_partial and d['dayReached']!=a.expected_days:errors.append(f'{f}: incomplete day {d["dayReached"]}/{a.expected_days}')
 st=m.social_stories(d['deliveredStoryRecords']);role=d['career'];acts=role['successes'];trys=role['attempts']
 rows.append(dict(world=d['world'],profile=d['profile'],days=d['dayReached'],conversations=d['conversations'],storiesStarted=sum(x['started'] for x in st),storiesContinued=sum(x['continued'] for x in st),storiesFinished=sum(x['completed'] for x in st),lateEntries=sum(x['laterEntry'] for x in st),renderedRecords=len(d['deliveredStoryRecords']),careerAttempts=sum(trys.values()),careerSuccesses=sum(acts.values()),role=role['role'],careerRevenue=role['revenue'],careerExpenses=role['expenses'],netTokens=role['netTokens'],blocked=json.dumps(role['blocked'],sort_keys=True),file=f.name))
 for record in st:stories.append(dict(world=d['world'],profile=d['profile'],**record))
if not files:errors.append('no runs')
for file,items in [('V2_RUNS.csv',rows),('V2_STORIES.csv',stories)]:
 with (a.output/file).open('w',newline='') as fd:
  if items:w=csv.DictWriter(fd,fieldnames=items[0].keys());w.writeheader();w.writerows(items)
summary={'protocol':'SOUPIR_BENCHMARK_STANDARD_V2_2026-11-10','runs':len(rows),'problems':errors,'byProfile':{p:{'runs':len(g),'storiesStarted':sum(x['storiesStarted'] for x in g),'storiesContinued':sum(x['storiesContinued'] for x in g),'careerSuccesses':sum(x['careerSuccesses'] for x in g),'averageConversations':round(sum(x['conversations'] for x in g)/len(g),1)} for p in sorted(set(x['profile'] for x in rows)) for g in [[x for x in rows if x['profile']==p]]}}
(a.output/'V2_SUMMARY.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n', encoding='utf-8')
print(json.dumps(summary,ensure_ascii=False))
sys.exit(1 if errors else 0)
