"""Check WRM and publish complete, validated weeks in date order."""
import ast, html, json, os, re, subprocess
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
from bundle import publish, atomic
CACHE = Path("research/incoming")
BASE = "https://data.wrm.ir"
MONTHS = "فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند".split()
FA = str.maketrans("0123456789","۰۱۲۳۴۵۶۷۸۹")
def require(ok, message):
    if not ok:
        raise ValueError(message)

def load():
    source = Path("data.js").read_text(encoding="utf8")
    rows, rest = source.split("const reports=")
    reports, places = rest.split("const regions=")
    return json.loads(rows.split("=",1)[1]), ast.literal_eval(reports.strip()), places

def get(path):
    return subprocess.check_output(["curl.exe" if os.name=="nt" else "curl","-fsS","--retry","2","--max-time","60",
        "--max-filesize","25000000",BASE+quote(path,safe="/?&=%._-")])

def links(text,kind):
    return re.findall(r'/cs/Download/'+str(kind)+r'/(\d+)[^"]*"[^>]*>([^<]+)</a>',html.unescape(text))

def datekey(label, year):
    day,month=label.split()
    require(1<=int(day)<=31,"invalid day")
    return int(year),MONTHS.index(month)+1,int(day)

def discover():
    groups=links(get("/cs/Download/41/").decode(),42)
    years=[]
    for group,title in groups:
        nums=re.findall(r'۱۴\d\d|14\d\d',title)
        if "سد" in title and "هفتگی" in title and len(nums)==2:
            years.append((min(map(int,nums)),group))
    require(years,"No weekly archives found")
    found={}
    for year,group in sorted(years,reverse=True)[:2]:
        if year<1405: continue
        page=get("/cs/Download/42/"+group).decode()
        items=links(page,43)
        require(items,"Archive format changed")
        for sid,title in items:
            if "سد" not in title: continue
            match=re.search(r'(\d{1,2})\s*('+'|'.join(MONTHS)+r')\s*(\d{4})',title)
            require(match,"Unknown report title "+sid)
            d,m,y=match.groups()
            label=(str(int(d))+" "+m).translate(FA)
            found[datekey(label,y)]=(int(sid),label,int(y))
    require(found,"No dated reports")
    return found

def download(sid):
    pdf=CACHE/f"{sid}.pdf"
    if not pdf.exists():
        landing=get(f"/SC.php?type=component_sections&id=44&sid={sid}").decode()
        match=re.search(r'href="https://data\.wrm\.ir(/uploaded_files/[^"]+?\.pdf)"',landing,re.I)
        require(match,"No WRM PDF link")
        raw=get(html.unescape(match[1]))
        require(raw.startswith(b"%PDF-"),"Invalid download")
        atomic(pdf,raw)
    return pdf

def table(words):
    # The right and left halves each have 36 dam rows. Check both name columns.
    rows=[]; names=[]
    for x in (395,113):
        perc=[w for w in words if abs(w["x0"]-x)<13 and w["top"]>140
              and re.fullmatch(r"\d+%",w["text"])]
        require(len(perc)==36,"Review table layout")
        for word in sorted(perc,key=lambda w:w["top"]):
            line=[w for w in words if abs(w["top"]-word["top"])<5]
            volume=[w["text"] for w in line if 26<w["x0"]-word["x0"]<54 and w["text"].isdigit()]
            require(len(volume)==1,"Review volume")
            name="".join(w["text"] for w in line if x+58<w["x0"]<x+124)
            names.append(re.sub(r"[^آ-ی]","",name))
            rows.append([int(volume[0]),int(word["text"][:-1])])
    return rows,names

def extract(pdf,key):
    import pdfplumber
    with pdfplumber.open(pdf) as doc:
        pages=[page.extract_words() for page in doc.pages]
    words=pages[-1]
    y,m,d=key
    heading="".join(w["text"] for w in words if 50<w["top"]<85)
    require(str(y) in heading and MONTHS[m-1][::-1] in heading and
            any(w["text"].isdigit() and int(w["text"])==d for w in words if 50<w["top"]<85),"Review date")
    rows,names=table(words)
    reference=json.loads((ROOT/"reference.json").read_text(encoding="utf8"))
    require(names==reference and all(names),"Review dam names/order")
    for page in pages:
        for w in page:
            if not (180<w["x0"]<208 and re.fullmatch(r"\d+\.\d+",w["text"])): continue
            line=[a for a in page if abs(a["top"]-w["top"])<5]
            if len([a for a in line if re.fullmatch(r"\d+\.\d+",a["text"])])!=9: continue
            change=[int(a["text"][:-1]) for a in line if 74<a["x0"]<105 and re.fullmatch(r"-?\d+%",a["text"])]
            fill=[int(a["text"].strip("%")) for a in page if 10<a["top"]-w["top"]<26
                  and 250<a["x0"]<301 and a["text"].strip("%").isdigit()]
            if len(change)==len(fill)==1:
                return dict(rows=rows,stats=[float(w["text"]),fill[0],change[0]])
    raise ValueError("Review national totals")

def validate(item):
    rows=item["rows"]
    require(len(rows)==72 and all(type(v)==type(p)==int and 0<=v<=30000 and 0<=p<=100 for v,p in rows),"Invalid dam values")
    v,p,c=item["stats"]
    require(type(v) in (float,int) and 0<v<100 and type(p)==type(c)==int and 0<=p<=100 and -100<=c<=2000,"Invalid totals")
    require(abs(v/52*100-p)<5 and 0<sum(a for a,b in rows)<v*1050,"Check units or totals")

def run():
    CACHE.mkdir(parents=True,exist_ok=True)
    rows,reports,places=load()
    last=reports[-1]
    start=datekey(last[0],last[5])
    found=discover()
    print("Latest WRM report:",max(found))
    for key,(sid,label,year) in sorted(found.items()):
        if key<=start or any(r[4]==sid for r in reports): continue
        pdf=download(sid)
        reviewed=pdf.with_suffix(".json")
        if reviewed.exists():
            item=json.loads(reviewed.read_text(encoding="utf8"))
            require(item["date"]==list(key),"Wrong review date")
        else:
            try:
                item=extract(pdf,key)
            except Exception:
                import pypdfium2 as p
                with p.PdfDocument(pdf) as doc:
                    for n,page in enumerate(doc):
                        page.render(scale=2.5).to_pil().save(CACHE/f"{sid}-{n}.png")
                print("Review required",sid,key)
                raise
        validate(item)
        rows.append(item["rows"])
        reports.append([label,*item["stats"],sid,year])
        print("Adding",sid,key)
    require(len(rows)==len(reports),"History mismatch")
    data="const historyRows="+json.dumps(rows,separators=(',',':'))+"\nconst reports="+json.dumps(reports,ensure_ascii=False)+"\nconst regions="+places
    from archive import export
    export(rows,reports,places)
    publish(data)
    print("Published through",reports[-1][4])

if __name__=="__main__":
    run()
