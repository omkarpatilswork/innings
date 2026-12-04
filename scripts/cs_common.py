# Shared loader: the Parquet mart fans out a delivery when two people share a name (e.g. two "Harmeet Singh"s),
# so each (match, innings, over, ball) is reduced to the one row whose player ids are in that match's playing XI.
import duckdb, collections
COLS = 'match_id, innings, over, ball, batting_team, bowling_team, batter_id, non_striker_id, bowler_id, batter_runs, wides, noballs, total_runs, is_wicket, player_out_id, dismissal_kind, fielder'

def deliveries(R):
    c = duckdb.connect()
    roster = collections.defaultdict(set)
    fn = dict(c.execute(f"select match_id, filename from '{R}fct_matches.parquet'").fetchall())
    for f, pid in c.execute(f"select filename, player_id from '{R}stg_match_players.parquet'").fetchall(): roster[f].add(pid)
    rows = c.execute(f"select {COLS} from '{R}fct_deliveries.parquet' where innings <= 2 order by match_id, innings, over, ball").fetchall()
    best = {}
    order = []
    for r in rows:
        k = r[:4]
        ids = roster.get(fn.get(r[0]), set())
        score = sum(1 for x in (r[6], r[7], r[8], r[14]) if x and x in ids)
        if k not in best: order.append(k); best[k] = (score, r)
        elif score > best[k][0]: best[k] = (score, r)
    return [best[k][1] for k in order]
