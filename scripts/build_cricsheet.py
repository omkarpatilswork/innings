# Builds src/data/gen/cricsheet.json from the Cricsheet-derived IPL dataset (ODbL; https://cricsheet.org).
# Source repo: github.com/aadi-jn/indian-premier-league (Parquet marts). Usage: python3 scripts/build_cricsheet.py <repo-dir>
import duckdb, json, sys, collections
R = sys.argv[1] + '/data/marts/'
c = duckdb.connect()
q = lambda s: c.execute(s.replace('@', R)).fetchall()
SEASON = lambda s: {'2007/08': 2008, '2009/10': 2010, '2020/21': 2020}.get(s, None) or int(s)
TEAM = {'Chennai Super Kings': 'csk', 'Mumbai Indians': 'mi', 'Royal Challengers Bengaluru': 'rcb', 'Royal Challengers Bangalore': 'rcb',
  'Kolkata Knight Riders': 'kkr', 'Rajasthan Royals': 'rr', 'Sunrisers Hyderabad': 'srh', 'Delhi Capitals': 'dc', 'Delhi Daredevils': 'dc',
  'Punjab Kings': 'pbks', 'Kings XI Punjab': 'pbks', 'Gujarat Titans': 'gt', 'Lucknow Super Giants': 'lsg', 'Deccan Chargers': 'dch',
  'Kochi Tuskers Kerala': 'ktk', 'Pune Warriors': 'pwi', 'Pune Warriors India': 'pwi', 'Rising Pune Supergiant': 'rps', 'Rising Pune Supergiants': 'rps', 'Gujarat Lions': 'gl'}
canon = dict(q("select raw_name, canonical_name from '@dim_teams.parquet'"))
tid = lambda t: TEAM[canon.get(t, t)] if canon.get(t, t) in TEAM else TEAM[t]

people = {r[0]: {'n': r[1], 'ci': int(r[3]) if r[3] else None} for r in q("select player_id, name, unique_name, key_cricinfo from '@stg_people.parquet'")}
full = {}
for pid, name in q("select cricsheet_player_id, name from '@dim_squads.parquet' where cricsheet_player_id is not null"): full[pid] = name
for pid, name in q("select cricsheet_player_id, full_name from '@dim_live_name_lookup.parquet' where cricsheet_player_id is not null"): full.setdefault(pid, name)
for pid, name in q("select cricsheet_player_id, player_name from '@stg_auctioned_players.parquet' where cricsheet_player_id is not null"): full.setdefault(pid, name)
# Match-only players with names from ESPNcricinfo (scripts/build_extra_people.py)
import os
_xf = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'extra_full_names.json')
if os.path.exists(_xf):
    for pid, name in json.load(open(_xf)).items(): full.setdefault(pid, name)
# Players missing from the people register (new 2026 debutants): take the name used on match sheets.
for pid, name, ci in q("select player_id, player_name, key_cricinfo from '@dim_players.parquet'"):
    if pid not in people and name: people[pid] = {'n': name, 'ci': int(ci) if ci else None}

matches = q("select match_id, filename, season, team1, team2, player_of_match, event_stage, winner, match_date_str from '@fct_matches.parquet'")
mp = collections.defaultdict(list)  # filename -> [(team, name, id)]
for fn, team, name, pid in q("select filename, team, player_name, player_id from '@stg_match_players.parquet'"): mp[fn].append((team, name, pid))

S = collections.defaultdict(lambda: collections.Counter())  # (pid, season, team) -> stats
mid2 = {}
finals = {}
for match_id, fn, season, t1, t2, potm, stage, winner, date in matches:
    y = SEASON(season); mid2[match_id] = (fn, y)
    roster = mp.get(fn, [])
    for team, name, pid in roster: S[(pid, y, tid(team))]['m'] += 1
    if potm:
        ids = [p for t, n, p in roster if n == potm] or [p for p, v in people.items() if v['n'] == potm][:1]
        if ids:
            team = next((t for t, n, p in roster if p == ids[0]), None)
            if team: S[(ids[0], y, tid(team))]['potm'] += 1
            if stage == 'Final': finals[y] = ids[0]

import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cs_common import deliveries
dl = [(r[0], r[1], r[4], r[5], r[6], r[8], r[9], r[10], r[11], 0, 0, r[12], r[13], r[14], r[15], r[16]) for r in deliveries(R)]
inn_bat = collections.Counter(); inn_out = {}; inn_bowl = collections.defaultdict(lambda: [0, 0])  # (mid, inn, pid)
team_of = {}
for (mid, inn, bt, bw, bat, bowl, br, wd, nb, by, lb, tr, wk, out, kind, fielder) in dl:
    fn, y = mid2[mid]; tb, tw = tid(bt), tid(bw)
    k = (mid, inn, bat); team_of[(mid, bat)] = tb; team_of[(mid, bowl)] = tw
    inn_bat[k] += br
    st = S[(bat, y, tb)]
    if not wd: st['b'] += 1
    if br == 4: st['x4'] += 1
    if br == 6: st['x6'] += 1
    st['r'] += br
    inn_out.setdefault(k, False)
    sb = S[(bowl, y, tw)]
    if not wd and not nb: sb['bb'] += 1
    sb['rc'] += br + wd + nb
    ib = inn_bowl[(mid, inn, bowl)]; ib[1] += br + wd + nb
    if wk and out:
        inn_out[(mid, inn, out)] = True
        if kind not in ('run out', 'retired hurt', 'retired out', 'obstructing the field', ''):
            sb['w'] += 1; ib[0] += 1
        f = None
        if kind == 'caught and bowled': f = bowl
        elif kind in ('caught', 'stumped') and fielder:
            cands = [p for t, n, p in mp.get(fn, []) if n == fielder and tid(t) == tw]
            f = cands[0] if cands else None
        if f: S[(f, y, tw)]['st' if kind == 'stumped' else 'ct'] += 1
# innings-level batting milestones
for (mid, inn, pid), runs in inn_bat.items():
    fn, y = mid2[mid]; st = S[(pid, y, team_of[(mid, pid)])]
    st['i'] += 1
    if not inn_out.get((mid, inn, pid)): st['no'] += 1
    if runs >= 100: st['h'] += 1
    elif runs >= 50: st['f'] += 1
    if runs == 0 and inn_out.get((mid, inn, pid)): st['d0'] += 1
    hs = st.get('hs', 0) * 2 + st.get('hsno', 0)
    cand = runs * 2 + (0 if inn_out.get((mid, inn, pid)) else 1)
    if cand > hs: st['hs'] = runs; st['hsno'] = cand % 2
# non-striker dismissals (run outs) count as innings too
for (mid, inn, pid), outd in inn_out.items():
    if (mid, inn, pid) not in inn_bat and outd:
        fn, y = mid2[mid]; t = team_of.get((mid, pid))
        if t: S[(pid, y, t)]['i'] += 1; S[(pid, y, t)]['d0'] += 0
for (mid, inn, pid), (w, r) in inn_bowl.items():
    fn, y = mid2[mid]; st = S[(pid, y, team_of[(mid, pid)])]
    st['ib'] += 1
    if w >= 5: st['w5'] += 1
    elif w >= 4: st['w4'] += 1
    elif w >= 3: st['w3'] += 1
    if (w, -r) > (st.get('bw', -1), -st.get('br', 999)): st['bw'] = w; st['br'] = r

out = {}
for (pid, y, t), st in S.items():
    p = out.setdefault(pid, {'n': people.get(pid, {}).get('n', pid), 'ci': people.get(pid, {}).get('ci'), **({'full': full[pid]} if pid in full else {}), 's': {}})
    p['s'].setdefault(str(y), []).append({'t': t, **{k: v for k, v in st.items() if v}})
json.dump({'source': 'Cricsheet (cricsheet.org), ODbL — via github.com/aadi-jn/indian-premier-league', 'seasons': sorted({y for _, y in mid2.values()}),
           'finalPotm': {str(k): v for k, v in finals.items()}, 'players': out}, open(sys.argv[2], 'w'), separators=(',', ':'))
print(len(out), 'players')
