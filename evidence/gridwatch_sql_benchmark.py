"""Time GridWatch report queries with and without indexes on 48,000 measurements.
Run from anywhere:  python gridwatch_sql_benchmark.py <path to the gridwatch repo>
(needs that repo's requirements installed). Builds a temporary database, copies the
measurements table without indexes, checks that both versions return the same rows,
and prints median times. Results depend on the machine.
"""
import tempfile
import sys,time,statistics,json,random
sys.path.insert(0,sys.argv[1])
from sqlalchemy import text,bindparam
from gridwatch.database import create_db_engine
from gridwatch.simulator import GridSimulator
import os
db=os.path.join(tempfile.mkdtemp(),'bench.db')
if os.path.exists(db): os.remove(db)
e=create_db_engine('sqlite:///'+db); GridSimulator(e).initialize(seed=42,backfill_ticks=4000)
from gridwatch.analytics import QUERIES as Q
with e.begin() as c:
    n=c.execute(text('select count(*),min(timestamp),max(timestamp) from measurements')).fetchone(); print(n)
    c.execute(text('create table m2 as select * from measurements'))
    last=c.execute(text("select datetime(max(timestamp),'-24 hours') from measurements")).scalar()+'.000000'
ALL='1900-01-01 00:00:00'
cases=[('Latest reading per line','latest_measurements',{}),
 ('One line, last 60 samples','measurement_series',{'codes':['TL-01'],'min_tick':3940}),
 ('Twelve lines, last 60 samples','measurement_series',{'codes':['TL-%02d'%i for i in range(1,13)],'min_tick':3940}),
 ('Loading by line, last 24 h','loading_by_line',{'since':last}),
 ('Voltage deviation, last 24 h','voltage_deviation',{'since':last}),
 ('Hourly trend, last 24 h','loading_trend_hourly',{'since':last}),
 ('Loading by line, full history','loading_by_line',{}),
 ('Voltage deviation, full history','voltage_deviation',{}),
 ('Hourly trend, full history','loading_trend_hourly',{})]
res=[]
with e.connect() as c:
    for name,k,ov in cases:
        p={**Q[k].defaults,**ov}; r=[]
        rows=[]
        for tab in ('m2','measurements'):
            sql=Q[k].sql.replace('FROM measurements','FROM '+tab).replace('JOIN measurements','JOIN '+tab)
            st=text(sql)
            if 'codes' in p: st=st.bindparams(bindparam('codes',expanding=True))
            ts=[]
            for i in range(35):
                a=time.perf_counter(); x=c.execute(st,p).fetchall(); ts.append(time.perf_counter()-a)
            r.append(statistics.median(ts[5:])*1000); rows.append([tuple(z) for z in x])
        assert rows[0]==rows[1] or sorted(map(str,rows[0]))==sorted(map(str,rows[1])),name
        res.append((name,round(r[0],2),round(r[1],2),round(100*(1-r[1]/r[0]),1),len(rows[0]))); print(res[-1])
