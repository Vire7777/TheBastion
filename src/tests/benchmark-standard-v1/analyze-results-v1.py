#!/usr/bin/env python3
"""Frozen SOUPIR Standard V1 counter: canonical chapters actually rendered.
Reads the social-only JSONs and/or survival JSONs in <OUT>/social and <OUT>/survival.
Never infers knowledge from world truth. No third-party dependencies.
"""
import argparse,csv,json,collections,pathlib,sys

FAMILIES=('youth','private','biographical','material','adultBond','intergen','authored')
def canonical(kind,first):
    return {'youth':['begin','outcome'],'private':['opening','response','ending'],
            'biographical':['response','followup'],'material':['response','aftermath','decision'],
            'intergen':['first','later'],
            'adultBond':['first','later','final'] if first.get('type')=='adultBondAfterSelection' else ['first','later']}.get(kind,[])
def stage(record):
    if record['episodeType']=='youth':
        last=str(record['id']).split(':')[-1]
        return last if last in ('begin','outcome','absence','aftershock','reflection') else 'other'
    return str(record.get('phase') or 'other')
def social_stories(records):
    by_id={}
    for rec in records:
        if rec.get('id'):by_id.setdefault(rec['id'],rec)
    grouped=collections.defaultdict(list)
    for rec in by_id.values():
        if rec.get('episodeType') in FAMILIES and rec.get('threadId'):
            grouped[(rec['episodeType'],rec['threadId'])].append(rec)
    result=[]
    for (family,thread),events in sorted(grouped.items()):
        expected=canonical(family,events[0]);positions={s:i for i,s in enumerate(expected)}
        phases={}
        for event in events:phases.setdefault(stage(event),event)
        chronological=sorted(phases.items(),key=lambda e:(int(e[1].get('learnedDay') or 0),events.index(e[1])))
        first=bool(expected and chronological and chronological[0][0]==expected[0])
        visited=[expected[0]] if first else []
        highest=0
        if first:
            for name,record in chronological[1:]:
                ix=positions.get(name)
                if ix is not None and ix>highest:
                    visited.append(name);highest=ix
        complete=bool(first and all(x in phases for x in expected))
        if complete:
            dates=[int(phases[x].get('learnedDay') or 0) for x in expected]
            complete=all(a<=b for a,b in zip(dates,dates[1:]))
        result.append({'family':family,'threadId':thread,'started':int(first),
            'continued':int(len(visited)>1),'completed':int(complete),
            'laterEntry':int(not first),'chapters':len(phases),
            'knownStages':'+'.join(visited),'evidenceIds':';'.join(x['id'] for x in events),
            'firstKnownDay':chronological[0][1].get('learnedDay') if chronological else None,
            'lastKnownDay':chronological[-1][1].get('learnedDay') if chronological else None})
    return result

def authored_stories(scenes):
    by=collections.defaultdict(list)
    for e in scenes:
        if e.get('storyId'):by[e['storyId']].append(e)
    result=[]
    for name,events in sorted(by.items()):
        events.sort(key=lambda x:int(x['day']))
        stages=[]
        for e in events:
            if e['stageId'] not in stages:stages.append(e['stageId'])
        # Every canonical authored story in this release starts at 'opening'.
        # Do not infer ending from count: only a real terminal choice counts.
        first=bool(stages and stages[0]=='opening')
        result.append({'family':'authored','threadId':name,'started':int(first),
            'continued':int(first and len(stages)>1),
            'completed':int(first and any(e.get('closed') for e in events)),
            'laterEntry':int(not first),'chapters':len(stages),
            'knownStages':'+'.join(stages),'evidenceIds':';'.join(f"{x['storyId']}:{x['stageId']}:{x.get('choice')}" for x in events),
            'firstKnownDay':events[0]['day'],'lastKnownDay':events[-1]['day']})
    return result

def write_csv(path,data):
    if not data:return
    with path.open('w',encoding='utf-8',newline='') as fh:
        w=csv.DictWriter(fh,fieldnames=list(data[0]));w.writeheader();w.writerows(data)

def main():
    p=argparse.ArgumentParser();p.add_argument('results',type=pathlib.Path);p.add_argument('--allow-partial',action='store_true');args=p.parse_args()
    root=args.results
    runs=[];details=[];problems=[]
    for lane in ('social','survival'):
        for file in sorted((root/lane).glob('*.json')):
            try:raw=json.loads(file.read_text('utf-8'))
            except Exception as exc:problems.append(f'{file}: invalid JSON {exc}');continue
            if lane=='social':
                if '/social-only' not in raw.get('protocol',''):problems.append(f'{file}: incompatible protocol');continue
                days=int(raw.get('dayReached',0));expected=100
                records=raw['deliveredStoryRecords'];extras=[]
                profile=raw['profile'];world=raw['world'];difficulty='n/a';version=raw.get('version')
                conv=raw['conversations'];errors=raw.get('errors') or []
                dead=expelled=0;social=raw.get('socialChoices') or {}
            else:
                results=raw.get('results') or []
                if len(results)!=1:problems.append(f'{file}: expected exactly one run');continue
                item=results[0];state=item['benchmark300'];narrative=state['narrative']
                records=narrative['deliveredStoryRecords'];extras=authored_stories(state.get('authoredScenes') or [])
                profile=state['socialStyle'];world=state['cohort'];difficulty=item['difficulty'];version=raw.get('gameVersion')
                days=float(state.get('daysSurvived',0));expected=int(item.get('days') or 0)
                conv=narrative['conversations'];errors=(narrative.get('dialogueErrors') or [])+(state['contextual'].get('errors') or [])
                dead=int(state.get('died') or 0);expelled=int(state.get('expelled') or 0)
                social={'offered':narrative.get('socialActionsOffered',0),'attempted':narrative.get('socialActionsAttempted',0),'rendered':narrative.get('socialActionsRendered',0)}
                if state.get('pendingCollapse'):problems.append(f'{file}: pending collapse unresolved')
            if errors:problems.append(f'{file}: {len(errors)} runtime error(s)')
            if lane=='social' and days!=expected and not args.allow_partial:problems.append(f'{file}: incomplete social run day {days}')
            if lane=='survival' and days<expected-0.01 and not (dead or expelled) and not args.allow_partial:problems.append(f'{file}: unexplained early end {days}/{expected}')
            stories=social_stories(records)+extras
            row={'lane':lane,'version':version,'world':world,'personality':profile,'difficulty':difficulty,
               'days':days,'targetDays':expected,'dead':dead,'expelled':expelled,'conversations':conv,
               'narrativeRecords':len(records),'storiesEncountered':len(stories),
               'storiesStarted':sum(x['started'] for x in stories),
               'storiesContinued':sum(x['continued'] for x in stories),
               'storiesFinished':sum(x['completed'] for x in stories),
               'authoredClosedAtOpening':sum(x['family']=='authored' and x['completed'] and x['chapters']==1 for x in stories),
               'finishedAfterSuite':sum(x['completed'] and x['continued'] for x in stories),
               'lateEntries':sum(x['laterEntry'] for x in stories),
               'socialOffered':social.get('offered',0),'socialAttempted':social.get('attempted',0),
               'socialRendered':social.get('rendered',0),'file':file.name}
            runs.append(row)
            for st in stories:details.append({'lane':lane,'version':version,'world':world,'personality':profile,'difficulty':difficulty,**st})
    write_csv(root/'V1_RUNS.csv',runs);write_csv(root/'V1_THREADS.csv',details)
    summary={'protocol':'SOUPIR_BENCHMARK_STANDARD_V1_2026-11-04','runs':len(runs),'problems':problems,
      'totals':{k:sum(r[k] for r in runs) for k in ('days','conversations','storiesStarted','storiesContinued','storiesFinished','finishedAfterSuite','lateEntries')},
      'familyTotals':{family:{k:sum(int(x[k]) for x in details if x['family']==family)
                      for k in ('started','continued','completed')} for family in FAMILIES}}
    (root/'V1_SUMMARY.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    print(json.dumps(summary,ensure_ascii=False))
    return 1 if problems else 0
if __name__=='__main__':sys.exit(main())
