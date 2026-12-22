"""Build the static site from the dated, versioned reports."""
import ast
import json
import shutil
import sys
from pathlib import Path
from bundle import atomic, build, read

DATA = Path("data")

def encode(value):
    return json.dumps(value, ensure_ascii=False, allow_nan=False, separators=(",", ":")).replace("<", "\\u003c")

def save(path, value):
    content = (encode(value)+"\n").encode()
    if not path.exists() or path.read_bytes() != content:
        atomic(path, content)

def export(rows, reports, places):
    from update import datekey, require
    require(len(rows)==len(reports)>0, "Inconsistent history")
    (DATA/"weekly").mkdir(parents=True, exist_ok=True)
    index=[]
    for values, report in zip(rows,reports):
        y,m,d=datekey(report[0],report[5])
        date=f"{y:04}-{m:02}-{d:02}"
        require(not index or index[-1]["date"]<date, "Date order")
        record=dict(date=date, sid=report[4], label=report[0], stats=report[1:4])
        save(DATA/"weekly"/(date+".json"), dict(date=date,sid=report[4],rows=values))
        index.append(record)
    save(DATA/"dams.json", ast.literal_eval(places.strip()))
    save(DATA/"reports.json", index)

def restore():
    from update import require, datekey, validate
    rows, reports=[], []
    seen=set()
    last=""
    for record in json.loads(read(DATA/"reports.json")):
        date=record["date"]
        sid=record["sid"]
        year=int(date[:4])
        y,m,d=datekey(record["label"],year)
        require(date==f"{y:04}-{m:02}-{d:02}" and date>last and sid not in seen, "Invalid index")
        week=json.loads(read(DATA/"weekly"/(date+".json")))
        require(week["sid"]==sid and week["date"]==date, "Mismatched report")
        require(len(week["rows"]) in (72,82), "Invalid row count")
        if date >= "1405-09-14":
            validate(dict(rows=week["rows"],stats=record["stats"]))
        seen.add(sid)
        last=date
        rows.append(week["rows"])
        reports.append([record["label"],*record["stats"],sid,year])
    places=json.loads(read(DATA/"dams.json"))
    require(sum(len(r[3].split("|")) for r in places)==72,"Dam list changed")
    status=read("status.js")
    require(f"window.latestReport={reports[-1][4]};" in status, "Stale status")
    data="const historyRows="+encode(rows)+"\nconst reports="+encode(reports)+"\nconst regions="+encode(places)+"\n"
    atomic("data.js",data.encode())
    atomic("Sadbin.html",build(data,status))
    print(len(rows),"reports through",last)

if __name__=="__main__":
    restore()
    if "--site" in sys.argv:
        site=Path("_site")
        site.mkdir(exist_ok=True)
        for name in "index.html style.css landscape.svg vazir.woff2 OFL.txt app.js border.js status.js data.js Sadbin.html".split():
            shutil.copyfile(name,site/name)
        shutil.copytree(DATA,site/"data",dirs_exist_ok=True)

