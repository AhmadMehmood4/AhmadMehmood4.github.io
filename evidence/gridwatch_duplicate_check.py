"""Run the GridWatch simulator 50 times (seeds 0 to 49, 100 ticks each) and count
duplicate (line, tick) records.  python gridwatch_duplicate_check.py <gridwatch repo>
"""
import os, sys, tempfile
sys.path.insert(0, sys.argv[1])
from sqlalchemy import text
from gridwatch.database import create_db_engine
from gridwatch.simulator import GridSimulator
dup = rows = 0
for seed in range(50):
    path = os.path.join(tempfile.mkdtemp(), "run.db")
    engine = create_db_engine("sqlite:///" + path)
    GridSimulator(engine).initialize(seed=seed, backfill_ticks=100)
    with engine.connect() as c:
        rows += c.execute(text("select count(*) from measurements")).scalar()
        dup += c.execute(text("select count(*) from (select 1 from measurements group by line_id, tick having count(*) > 1)")).scalar()
    engine.dispose()
print(f"{rows:,} records in 50 runs, {dup} duplicates")
