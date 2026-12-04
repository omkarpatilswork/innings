# Builds src/data/gen/records.json: innings-level IPL records from Cricsheet ball-by-ball data (ODbL; https://cricsheet.org),
# via github.com/aadi-jn/indian-premier-league. Super overs are excluded.
# Usage: python3 scripts/build_records.py <repo-dir> src/data/gen/records.json
import duckdb, json, sys, collections
sys.path.insert(0, __file__.rsplit('/', 1)[0])
R = sys.argv[1] + '/data/marts/'
c = duckdb.connect()
q = lambda s: c.execute(s.replace('@', R)).fetchall()
SEASON = lambda s: {'2007/08': 2008, '2009/10': 2010, '2020/21': 2020}.get(s, None) or int(s)
TEAM = {'Chennai Super Kings': 'csk', 'Mumbai Indians': 'mi', 'Royal Challengers Bengaluru': 'rcb', 'Royal Challengers Bangalore': 'rcb',
  'Kolkata Knight Riders': 'kkr', 'Rajasthan Royals': 'rr', 'Sunrisers Hyderabad': 'srh', 'Delhi Capitals': 'dc', 'Delhi Daredevils': 'dc',
  'Punjab Kings': 'pbks', 'Kings XI Punjab': 'pbks', 'Gujarat Titans': 'gt', 'Lucknow Super Giants': 'lsg', 'Deccan Chargers': 'dch',
  'Kochi Tuskers Kerala': 'ktk', 'Pune Warriors': 'pwi', 'Pune Warriors India': 'pwi', 'Rising Pune Supergiant': 'rps', 'Rising Pune Supergiants': 'rps', 'Gujarat Lions': 'gl'}
canon = dict(q("select raw_name, canonical_name from '@dim_teams.parquet'"))
tid = lambda t: TEAM.get(canon.get(t, t)) or TEAM[t]
VEN = lambda v: (v or '').split(',')[0]

M = {}
for mid, season, date, venue, t1, t2, winner, wtype, margin, result, method, stage in q(
        "select match_id, season, match_date_str, venue, team1, team2, winner, win_type, win_margin, result, method, event_stage from '@fct_matches.parquet'"):
    M[mid] = dict(y=SEASON(season), d=date, v=VEN(venue), t1=tid(t1), t2=tid(t2), win=tid(winner) if winner else None, wt=wtype, wm=margin, res=result, dl=method, st=stage)

import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cs_common import deliveries
dl = [(r[0], r[1], r[4], r[5], r[2], r[3], r[6], r[7], r[8], r[9], r[10], r[11], r[12], r[13], r[14], r[15]) for r in deliveries(R)]

bat = {}    # (mid, inn, pid) -> dict
bowl = {}   # (mid, inn, pid) -> dict
team = {}   # (mid, inn) -> dict
parts = []  # partnerships
seq = collections.defaultdict(list)  # (mid, bowler) -> list of (credited wicket?) per legal-or-noball delivery
cur = None
NOT_BOWLER = ('run out', 'retired hurt', 'retired out', 'obstructing the field', '')
for (mid, inn, bt, bw, ov, bl, b, ns, bo, br, wd, nb, tr, wk, out, kind) in dl:
    m = M[mid]; tb, tw = tid(bt), tid(bw)
    T = team.setdefault((mid, inn), dict(t=tb, o=tw, r=0, w=0, b=0))
    T['r'] += tr
    if not wd and not nb: T['b'] += 1
    k = (mid, inn, b)
    B = bat.setdefault(k, dict(r=0, b=0, x4=0, x6=0, out=False, t=tb, o=tw, f50=None, f100=None))
    if not wd:
        B['b'] += 1
    B['r'] += br
    if br == 4: B['x4'] += 1
    if br == 6: B['x6'] += 1
    if B['f50'] is None and B['r'] >= 50: B['f50'] = B['b']
    if B['f100'] is None and B['r'] >= 100: B['f100'] = B['b']
    bat.setdefault((mid, inn, ns), dict(r=0, b=0, x4=0, x6=0, out=False, t=tb, o=tw, f50=None, f100=None))
    W = bowl.setdefault((mid, inn, bo), dict(r=0, b=0, w=0, t=tw, o=tb))
    W['r'] += br + wd + nb
    if not wd and not nb: W['b'] += 1
    credited = bool(wk and out and kind not in NOT_BOWLER)
    if credited: W['w'] += 1
    if not wd and not nb: seq[(mid, bo)].append(credited)
    if wk and out:
        T['w'] += 1
        if (mid, inn, out) in bat: bat[(mid, inn, out)]['out'] = kind not in ('retired hurt',)
    # partnerships: a stand is a pair of batters at the crease between dismissals
    pair = frozenset((b, ns))
    if cur is None or cur['key'] != (mid, inn) or cur['pair'] != pair:
        if cur and cur['r'] > 0: parts.append(cur)
        cur = dict(key=(mid, inn), pair=pair, r=0, b=0, t=tb, o=tw, wkt=T['w'] + 1 - (1 if wk and out else 0))
    cur['r'] += tr
    if not wd and not nb: cur['b'] += 1
    if wk and out:
        parts.append(cur); cur = dict(key=(mid, inn), pair=None, r=0, b=0, t=tb, o=tw, wkt=T['w'] + 1)
if cur and cur['r'] > 0: parts.append(cur)

meta = lambda mid: dict(y=M[mid]['y'], d=M[mid]['d'], v=M[mid]['v'])
ov = lambda balls: f"{balls // 6}" + (f".{balls % 6}" if balls % 6 else '')
out = {}
inns = [dict(p=k[2], **v, **meta(k[0])) for k, v in bat.items() if v['b'] > 0 or v['r'] > 0]
out['topScores'] = [dict(p=x['p'], r=x['r'], b=x['b'], x4=x['x4'], x6=x['x6'], no=not x['out'], t=x['t'], o=x['o'], y=x['y'], d=x['d'], v=x['v'])
                    for x in sorted(inns, key=lambda x: (-x['r'], x['b']))[:30]]
out['fast50'] = [dict(p=x['p'], bf=x['f50'], r=x['r'], t=x['t'], o=x['o'], y=x['y'], d=x['d'], v=x['v']) for x in sorted([i for i in inns if i['f50']], key=lambda x: (x['f50'], -x['r']))[:20]]
out['fast100'] = [dict(p=x['p'], bf=x['f100'], r=x['r'], t=x['t'], o=x['o'], y=x['y'], d=x['d'], v=x['v']) for x in sorted([i for i in inns if i['f100']], key=lambda x: (x['f100'], -x['r']))[:20]]
out['sixesInns'] = [dict(p=x['p'], x6=x['x6'], r=x['r'], b=x['b'], t=x['t'], o=x['o'], y=x['y'], d=x['d']) for x in sorted(inns, key=lambda x: (-x['x6'], -x['r']))[:20]]
spells = [dict(p=k[2], **v, **meta(k[0])) for k, v in bowl.items()]
out['bestFigures'] = [dict(p=x['p'], w=x['w'], r=x['r'], ov=ov(x['b']), t=x['t'], o=x['o'], y=x['y'], d=x['d'], v=x['v']) for x in sorted(spells, key=lambda x: (-x['w'], x['r']))[:30]]
out['expensive'] = [dict(p=x['p'], w=x['w'], r=x['r'], ov=ov(x['b']), t=x['t'], o=x['o'], y=x['y'], d=x['d']) for x in sorted(spells, key=lambda x: (-x['r'], x['w']))[:15]]
out['economical'] = [dict(p=x['p'], w=x['w'], r=x['r'], ov=ov(x['b']), e=round(x['r'] / x['b'] * 6, 2), t=x['t'], o=x['o'], y=x['y'], d=x['d']) for x in sorted([s for s in spells if s['b'] >= 24], key=lambda x: (x['r'] / x['b'], -x['w']))[:15]]
# hat-tricks: three consecutive legal deliveries by the same bowler in a match, each a credited wicket
hat = []
for (mid, bo), s in seq.items():
    run = 0
    for i, wkt in enumerate(s):
        run = run + 1 if wkt else 0
        if run == 3:
            k = next(k for k in bowl if k[0] == mid and k[2] == bo)
            hat.append(dict(p=bo, t=bowl[k]['t'], o=bowl[k]['o'], **meta(mid)))
out['hatTricks'] = sorted(hat, key=lambda x: x['d'])
tm = [dict(**v, **meta(k[0]), inn=k[1], mid=k[0]) for k, v in team.items()]
out['highTotals'] = [dict(t=x['t'], o=x['o'], r=x['r'], w=x['w'], ov=ov(x['b']), y=x['y'], d=x['d'], v=x['v']) for x in sorted(tm, key=lambda x: -x['r'])[:20]]
out['lowTotals'] = [dict(t=x['t'], o=x['o'], r=x['r'], w=x['w'], ov=ov(x['b']), y=x['y'], d=x['d'], v=x['v']) for x in sorted([x for x in tm if x['w'] >= 10 and not M[x['mid']]['dl']], key=lambda x: x['r'])[:15]]
out['chases'] = [dict(t=x['t'], o=x['o'], r=x['r'], w=x['w'], ov=ov(x['b']), y=x['y'], d=x['d'], v=x['v']) for x in sorted([x for x in tm if x['inn'] == 2 and M[x['mid']]['win'] == x['t'] and not M[x['mid']]['dl']], key=lambda x: -x['r'])[:15]]
pp = [dict(a=sorted(x['pair'])[0], b=sorted(x['pair'])[-1], r=x['r'], bl=x['b'], wkt=x['wkt'], t=x['t'], o=x['o'], **meta(x['key'][0])) for x in parts if x.get('pair') and len(x['pair']) == 2]
out['partnerships'] = sorted(pp, key=lambda x: -x['r'])[:20]
wins = [dict(t=m['win'], o=m['t2'] if m['win'] == m['t1'] else m['t1'], wt=m['wt'], wm=m['wm'], y=m['y'], d=m['d'], v=m['v']) for m in M.values() if m['win'] and m['wm'] and not m['dl']]
out['bigWinsRuns'] = sorted([w for w in wins if w['wt'] == 'runs'], key=lambda x: -x['wm'])[:10]
out['matches'] = len(M)
out['source'] = 'Cricsheet (cricsheet.org), ODbL — via github.com/aadi-jn/indian-premier-league'
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':'))
print({k: len(v) if isinstance(v, list) else v for k, v in out.items()})
print('hat-tricks', [(h['p'], h['y']) for h in out['hatTricks']])

# ── Per-season summaries: standings, playoffs, season stats ──────────────────
import collections as _c
fnmap = dict(q("select match_id, filename from '@fct_matches.parquet'"))
roster = _c.defaultdict(list)
for f, nm, pid in q("select filename, player_name, player_id from '@stg_match_players.parquet'"): roster[f].append((nm, pid))
potm = {mid: name for mid, name in q("select match_id, player_of_match from '@fct_matches.parquet'")}
def potm_id(mid):
    n = potm.get(mid)
    if not n: return None
    ids = [p for nm, p in roster.get(fnmap.get(mid), []) if nm == n]
    return ids[0] if ids else None
S = {}
st_rows = q("select season, team, final_rank, league_position, points, nrr, wins, losses, no_results, total_games from '@mart_team_final_standings.parquet'")
pt = q("select season, team, match_number, last_5 from '@mart_points_table.parquet'")
last5 = {}
for season, t, mn, l5 in pt:
    k = (SEASON(season), tid(t))
    if k not in last5 or mn > last5[k][0]: last5[k] = (mn, l5)
for season, t, fr, lp, pts, nrr, w, l, nr, g in st_rows:
    y = SEASON(season)
    S.setdefault(y, {'table': [], 'playoffs': []})['table'].append(dict(t=tid(t), rank=fr, pos=lp, pts=pts, nrr=round(nrr or 0, 3), w=w, l=l, nr=nr, p=g, form=(last5.get((y, tid(t))) or (0, ''))[1] or ''))
for y in S: S[y]['table'].sort(key=lambda r: r['pos'] or 99)
ORDER = {'Qualifier 1': 1, 'Semi Final': 1, 'Eliminator': 2, 'Elimination Final': 2, 'Qualifier 2': 3, '3rd Place Play-Off': 4, 'Final': 5}
for mid, m in M.items():
    if not m['st']: continue
    inns = {k[1]: v for k, v in team.items() if k[0] == mid}
    a, b = inns.get(1), inns.get(2)
    sc = lambda x: dict(t=x['t'], r=x['r'], w=x['w'], ov=ov(x['b'])) if x else None
    S.setdefault(m['y'], {'table': [], 'playoffs': []})['playoffs'].append(dict(stage=m['st'], o=ORDER.get(m['st'], 9), d=m['d'], v=m['v'], a=sc(a), b=sc(b), win=m['win'],
        margin=(f"{m['wm']} {m['wt'][:-1] if m['wm'] == 1 else m['wt']}" if m['wm'] else (m['res'] or '')), dl=bool(m['dl']), potm=potm_id(mid)))
for y in S: S[y]['playoffs'].sort(key=lambda x: (x['o'], x['d']))
# season stats
for y in S:
    mids = [mid for mid, m in M.items() if m['y'] == y]
    ms = set(mids)
    bi = [dict(p=k[2], **v) for k, v in bat.items() if k[0] in ms and (v['b'] or v['r'])]
    bo = [dict(p=k[2], **v) for k, v in bowl.items() if k[0] in ms]
    tt = [dict(**v) for k, v in team.items() if k[0] in ms]
    hs = max(bi, key=lambda x: (x['r'], -x['b'])); bb = max(bo, key=lambda x: (x['w'], -x['r'])); ht = max(tt, key=lambda x: x['r'])
    f50 = min([x for x in bi if x['f50']], key=lambda x: x['f50'], default=None)
    S[y]['stats'] = dict(m=len(mids), runs=sum(x['r'] for x in tt), x6=sum(x['x6'] for x in bi), x4=sum(x['x4'] for x in bi), h=sum(1 for x in bi if x['r'] >= 100),
        f=sum(1 for x in bi if 50 <= x['r'] < 100), w=sum(x['w'] for x in bo), hs=dict(p=hs['p'], r=hs['r'], b=hs['b'], no=not hs['out'], t=hs['t']),
        bb=dict(p=bb['p'], w=bb['w'], r=bb['r'], t=bb['t']), ht=dict(t=ht['t'], r=ht['r'], w=ht['w'], o=ht['o']),
        f50=dict(p=f50['p'], bf=f50['f50'], t=f50['t']) if f50 else None)
out['seasons'] = {str(k): v for k, v in sorted(S.items())}
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':'))
print('seasons', {k: (len(v['table']), len(v['playoffs'])) for k, v in out['seasons'].items()})
