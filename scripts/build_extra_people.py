# Profiles for players who appeared in an IPL match but have no contract record in Innings.
# Names, country, birth year, role and styles from ESPNcricinfo player pages (read 22 Nov 2026), keyed by the
# Cricinfo id carried in Cricsheet. Usage: python3 scripts/build_extra_people.py
import json, glob
ci_rows = {}
for f in sorted(glob.glob('scripts/data/cricinfo_players_*.json')):
    for r in json.load(open(f)):
        if r[1]: ci_rows[r[0]] = r
cs = json.load(open('src/data/gen/cricsheet.json'))['players']
missing = json.load(open('scripts/data/no_profile.json'))  # [csid, short, ci]
CC = {'India': 'IND', 'Australia': 'AUS', 'New Zealand': 'NZ', 'South Africa': 'SA', 'Sri Lanka': 'SL', 'England': 'ENG', 'West Indies': 'WI',
      'Pakistan': 'PAK', 'Bangladesh': 'BAN', 'Zimbabwe': 'ZIM', 'Afghanistan': 'AFG', 'Netherlands': 'NED', 'United States of America': 'USA',
      'Ireland': 'IRE', 'Namibia': 'NAM', 'Nepal': 'NEP', 'Scotland': 'SCO', 'Canada': 'CAN'}
def role_of(r, csid):
    x = (r or [None] * 7)[4] or ''
    if 'allrounder' in x: return 'AR'
    if 'wicketkeeper' in x: return 'WK'
    if 'bowler' in x: return 'BOWL'
    if 'batter' in x: return 'BAT'
    lines = [l for ls in cs[csid]['s'].values() for l in ls]
    st = sum(l.get('st', 0) for l in lines); bb = sum(l.get('bb', 0) for l in lines); rn = sum(l.get('r', 0) for l in lines); w = sum(l.get('w', 0) for l in lines)
    if st: return 'WK'
    if bb >= 60 and rn >= 150: return 'AR'
    if bb >= 30 or w >= 2: return 'BOWL'
    return 'BAT'
def bowl_of(s):
    if not s: return None
    s = s.lower()
    m = [('slow left-arm orthodox', 'SLA'), ('left-arm wrist', 'LWS'), ('legbreak', 'LB'), ('offbreak', 'OB'), ('right-arm fast-medium', 'RFM'), ('right-arm medium-fast', 'RFM'),
         ('right-arm fast', 'RF'), ('right-arm medium', 'RM'), ('left-arm fast-medium', 'LFM'), ('left-arm medium-fast', 'LFM'), ('left-arm fast', 'LF'), ('left-arm medium', 'LM')]
    for k, v in m:
        if k in s: return v
    return None
people, full = [], {}
for csid, short, ci in missing:
    r = ci_rows.get(ci)
    name = ' '.join(r[1].split()) if r else short
    full[csid] = name
    people.append({'name': name, 'country': CC.get(r[2], '—') if r else '—', 'role': role_of(r, csid),
                   'bat': ('LHB' if r and r[5] and 'left' in r[5] else 'RHB' if r and r[5] else None), 'bowl': bowl_of(r[6]) if r else None,
                   'born': r[3] if r else None, 'aliases': [short] if r and short != name else []})
json.dump(people, open('src/data/gen/extraPeople.json', 'w'), ensure_ascii=False, indent=0)
json.dump(full, open('scripts/data/extra_full_names.json', 'w'), ensure_ascii=False, indent=0)
print(len(people), 'profiles,', len(full), 'with Cricinfo names')
