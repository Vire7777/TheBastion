#!/usr/bin/env python3
"""Cross-matrix summaries using the FROZEN V1 canonical story-stage counter.

Only observed dialogue receipts count. No invented sequel inferred from a rumor.
"""
from pathlib import Path
import csv, json, sys, importlib.util, collections, statistics

HERE=Path(__file__).resolve().parent
SRC=HERE.parents[1]
V1=SRC/'tests/benchmark-standard-v1/analyze-results-v1.py'
spec=importlib.util.spec_from_file_location('soupi_v1_story_counter',V1)
ref=importlib.util.module_from_spec(spec);spec.loader.exec_module(ref)

def write_csv(path, rows):
    if not rows:return
    with path.open('w',encoding='utf-8',newline='') as stream:
        writer=csv.DictWriter(stream,fieldnames=list(rows[0]))
        writer.writeheader();writer.writerows(rows)

def summarize(rows,by):
    grouped=collections.defaultdict(list)
    for row in rows:grouped[row[by]].append(row)
    return [{by:key,'runs':len(vals),
             'daysCompleted':sum(row['completed'] for row in vals),
             'conversations':sum(row['conversations'] for row in vals),
             'storiesStarted':sum(row['storiesStarted'] for row in vals),
             'storiesContinued':sum(row['storiesContinued'] for row in vals),
             'storiesFinished':sum(row['storiesFinished'] for row in vals),
             'careerActionsSucceeded':sum(row['careerActionsSucceeded'] for row in vals),
             'careerActionsFailed':sum(row['careerActionsFailed'] for row in vals),
             'targetsFound':sum(row['targetsFound'] for row in vals),
             'targetSearchStops':sum(row['targetSearchStops'] for row in vals),
             'observedErrors':sum(row['errors'] for row in vals)}
            for key,vals in sorted(grouped.items())]

def main(root):
    coverage=json.loads((HERE.parent/'benchmark-standard-v3/COVERAGE-v3.json').read_text('utf-8'))
    covered={id:'realApi' for id in coverage['realApi']}
    covered.update({id:'partial' for id in coverage['partial']})
    covered.update({id:'notAutomated' for id in coverage['notAutomated']})
    rows=[];stories=[]
    for f in sorted(root.glob('*.json')):
        d=json.loads(f.read_text('utf-8'))
        if d.get('protocol')!='SOUPIR_BENCHMARK_STANDARD_V4_2026-11-10/matrix':continue
        threads=ref.social_stories(d.get('deliveredStoryRecords') or [])
        pro=d.get('profession') or {}
        succ=pro.get('successes') or {};failed=pro.get('blocked') or {}
        career=d['career']
        row=dict(world=d['world'],personality=d['personality'],career=career,
            automationCoverage=covered.get(career,'unknown'),days=d['dayReached'],
            requestedDays=d['daysRequested'],completed=int(not d['errors'] and d['dayReached']==d['daysRequested']),
            conversations=d['conversations'],narrativeReceipts=len(d.get('deliveredStoryRecords') or []),
            storiesEncountered=len(threads),storiesStarted=sum(x['started'] for x in threads),
            storiesContinued=sum(x['continued'] for x in threads),
            storiesFinished=sum(x['completed'] for x in threads),
            careerActionsSucceeded=sum(int(x) for x in succ.values()),
            careerActionsFailed=sum(int(x) for x in failed.values()),
            targetsFound=pro.get('foundTargets',0),targetSearchStops=len(pro.get('searches') or []),
            netTokens=(pro.get('endingTokens') or 0)-(pro.get('startTokens') or 0),
            errors=len(d.get('errors') or [])+len(d.get('socialErrors') or []),
            file=f.name)
        rows.append(row)
        for st in threads:stories.append({'world':d['world'],'career':career,'personality':d['personality'],**st})
    if not rows:raise SystemExit('No valid V4 runs in '+str(root))
    write_csv(root/'V4_RUNS.csv',rows)
    write_csv(root/'V4_THREADS.csv',stories)
    write_csv(root/'V4_CAREER_SUMMARY.csv',summarize(rows,'career'))
    write_csv(root/'V4_PERSONALITY_SUMMARY.csv',summarize(rows,'personality'))
    print(f'V4 canonical story analysis: {len(rows)} runs, {sum(r["storiesStarted"] for r in rows)} starts, {sum(r["storiesContinued"] for r in rows)} continuations')
    return 1 if any(row['errors'] or not row['completed'] for row in rows) else 0

if __name__=='__main__':sys.exit(main(Path(sys.argv[1]) if len(sys.argv)>1 else Path.cwd()))
