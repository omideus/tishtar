const $=s=>document.querySelector(s)
const num=n=>n.toLocaleString('fa-IR'), pct=n=>num(n)+'٪'
const paths={
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17',
 book:'M4 20V5q0-2 2-2h13v15H6q-4 0-1 4h14 M8 8h7 M8 12h5',
 moon:'M21 13A9 9 0 1111 3a8 8 0 0010 10Z',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M3 10h18 M8 3v4 M16 3v4 M8 15h2',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',play:'M7 4v16l13-8z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
 search:'M18 10a8 8 0 11-16 0 8 8 0 1116 0 M16 16l6 6',
 filter:'M3 5h18l-7 8v6l-4 2v-8z',sort:'M7 3v18l-4-4M7 21l4-4M17 21V3l4 4M17 3l-4 4',
 pin:'M20 10q0 5-8 12-8-7-8-12a8 8 0 1116 0M15 10a3 3 0 11-6 0 3 3 0 116 0',
 up:'M3 18l7-7 4 4 7-9 M14 6h7v7',down:'M3 6l7 7 4-4 7 9M14 18h7v-7'
}
function icon(k,s=19){return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${['play','pause'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`}
document.querySelectorAll('i').forEach(el=>el.innerHTML=icon(el.dataset.i))
const last=reports.length-1
function setupNameTip(){
 const aboutName=$('#aboutName'), meaning=$('.meaning'), nameTip=$('#nameTip')
 if(!aboutName || !meaning || !nameTip)return
 meaning.onpointerenter=e=>{if(e.pointerType==='mouse')nameTip.hidden=false}
 meaning.onpointerleave=e=>{if(e.pointerType==='mouse')nameTip.hidden=true}
 aboutName.onfocus=()=>{if(aboutName.matches(':focus-visible'))nameTip.hidden=false}
 aboutName.onblur=()=>nameTip.hidden=true
 aboutName.onclick=e=>{nameTip.hidden=e.pointerType==='touch'?!nameTip.hidden:false}
 document.addEventListener('pointerdown',e=>{if(!meaning.contains(e.target))nameTip.hidden=true})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')nameTip.hidden=true})
}
const fullDate=i=>reports[i][0]+' '+num(reports[i][5]).replaceAll('٬','')
$('#time').max=last
let t=last,timer,mapped=false,region=-1
const groups=[0,10,15,29,47,50,51,58,72,73,74,75,76,77,78,79,81]
const dams=regions.flatMap(([place,x,y,names],r)=>names.split('|').map(name=>({place,r,name}))).map((d,id)=>({...d,id,title:(groups.includes(id)?'':'سد ')+d.name}))
for(const [r,name] of [[1,'مجموع ۵ سد تهران'],[5,'مجموع ۱۰ سد خوزستان'],[23,'چاه‌نیمه ۱ و ۲'],[23,'چاه‌نیمه ۳'],[23,'چاه‌نیمه ۴'],[23,'چاه‌نیمه ۳ و ۴'],[22,'گاوشان و سلیمانشاه'],[8,'ارس و خداآفرین'],[21,'تنگاب'],[1,'لتیان و ماملو']]){
 dams.push({r,id:dams.length,place:regions[r][0],name,title:name==='تنگاب'?'سد '+name:name})
}
const faYear=y=>String(y).replace(/\d/g,c=>num(+c))
$('#year').innerHTML=[...new Set(reports.map(r=>r[5]))].map(y=>`<option value="${y}">${faYear(y)}</option>`).join('')
$('#year').onchange=e=>go(reports.findIndex(r=>r[5]===Number(e.target.value)))
$('#date').onchange=e=>go(Number(e.target.value))
const featured=[1,12,6,11,67,3,10,36]
const order=[...new Set([...featured,...dams.map(d=>d.id)])]
const normal=s=>s.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s‌]/g,'')
const level=p=>p<20?0:p<50?1:p<75?2:3
const colors=['#e95a37','#db9212','#137ce0','#009d86']
function gauge(p,id){
 const y=110-p, c=['#ff7048','#f4ac28','#1383ef','#00ab99'][level(p)]
 return `<svg class="gauge" viewBox="0 0 120 120" aria-label="${pct(p)} پر"><defs>
 <clipPath id="a${id}"><circle cx="60" cy="60" r="50"/></clipPath>
 <linearGradient id="b${id}" x2="0" y2="1"><stop stop-color="#50d5ff"/><stop offset="1" stop-color="#1179ee"/></linearGradient></defs>
 <circle cx="60" cy="60" r="56" fill="none" stroke="var(--line)" stroke-width="4"/>
 <circle transform="rotate(-90 60 60)" cx="60" cy="60" r="56" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${3.5186*p} 352"/>
 <g clip-path="url(#a${id})"><rect width="120" height="120" fill="#eaf5ff"/>
 <path fill="#92dfff" d="M0 ${y}q30 -14 60 -3t60 -1v110H0Z"/>
 <path fill="url(#b${id})" d="M0 ${y}q29 12 60 0t60 1v115H0Z"/>
 <g fill="#fff" opacity=".48"><circle cx="38" cy="95" r="2"/><circle cx="85" cy="87" r="3"/><circle cx="78" cy="94" r="1.5"/></g></g>
 <text x="60" y="69" text-anchor="middle" font-weight="850" font-size="26" fill="${p>=66?'white':'#102e59'}">${pct(p)}</text></svg>`
}
function card(d){
 const [v,p]=historyRows[t][d.id],prior=historyRows[t-1]?.[d.id],diff=prior?v-prior[0]:null,k=diff>0?'up':diff<0?'down':''
 return `<button class="card" data-id="${d.id}"><span class="body"><span><span class="name">${d.title}</span><span class="loc">${icon('pin',14)}${d.place}</span><span class="amount">${num(v)}</span><span class="unit">میلیون متر مکعب</span></span>${gauge(p,d.id)}</span>
 <span class="bottom">${t?'تغییر از گزارش قبل':'آغاز دوره'}<b class="${k}">${!t?fullDate(0):!prior?'بدون دادهٔ قبلی':!diff?'بدون تغییر':icon(k,17)+'<bdi dir="ltr">'+(diff>0?'+':'−')+num(Math.abs(diff))+'</bdi> میلیون'}</b></span></button>`
}
function mapView(rows){
 const xy=([x,y])=>[(x-43)*32,(40.5-y)*38]
 const land=borders.map(r=>'M'+r.map(a=>xy(a).map(Math.round).join(',')).join('L')+'Z').join('')
 $('#map').innerHTML=`عدد هر نشانگر تعداد موارد و رنگ آن میانگین سادهٔ پرشدگی است.
 <div class="legend">${['زیر ۲۰٪','۲۰ تا زیر ۵۰٪','۵۰ تا زیر ۷۵٪','۷۵٪ و بیشتر'].map((s,i)=>`<span style="--tone:${colors[i]}">${s}</span>`).join('')}</div>
 <div class="focus">موقعیت‌ها تقریبی‌اند. یک منطقه را انتخاب کنید.</div>
 ${region>=0?'<button id="reset">نمایش همه مناطق</button>':''}
 <svg viewBox="0 0 680 620"><path fill="var(--light)" stroke="#82ace1" stroke-width="2" d="${land}"/>
 ${regions.map(([name,x,y],r)=>{
 const subset=rows.filter(d=>d.r===r),n=subset.length
 if(!n)return ''
 const mean=subset.reduce((sum,d)=>sum+historyRows[t][d.id][1],0)/n
 const label=name+' · میانگین پرشدگی '+pct(Math.round(mean*10)/10)
 return `<g role="button" aria-label="${label}" tabindex="0" data-r="${r}" transform="translate(${xy([x,y])})"><title>${label}</title><circle r="16" stroke="${region===r?'#122552':'white'}" stroke-width="${region===r?5:2}" fill="${colors[level(mean)]}"/><text fill="white" text-anchor="middle" y="6" font-size="17">${num(n)}</text></g>`
 }).join('')}</svg>
 `
 const focus=$('#map .focus'),current=$('[data-r="'+region+'"]')?.ariaLabel||focus.textContent
 focus.textContent=current
 document.querySelectorAll('[data-r]').forEach(g=>{
  g.onmouseenter=g.onfocus=()=>focus.textContent=g.ariaLabel
  g.onmouseleave=g.onblur=()=>focus.textContent=current
 })
 if($('#reset'))$('#reset').onclick=()=>selectRegion(-1)
}
function selectRegion(r){region=region===r?-1:r;render();$('#grid').scrollTop=0}
function render(){
 let [date,water,fill,change]=reports[t]
 $('#year').value=reports[t][5]
 if($('#date').dataset.year!==$('#year').value){
  $('#date').dataset.year=$('#year').value
  $('#date').innerHTML=reports.map(([s,,,,,y],i)=>y===reports[t][5]?`<option value="${i}">${s}</option>`:'').join('')
 }
 $('#date').value=t
 $('#fill').textContent=pct(fill)
 $('#vol').innerHTML=num(water)+' <small>میلیارد متر مکعب</small>'
 $('#change').innerHTML=pct(change)+' '+icon(change<0?'down':'up',25)
 $('#time').value=t
 $('#time').style.setProperty('--progress',t/last*100+'%')
 $('#time').setAttribute('aria-valuetext',fullDate(t))
 $('#prev').disabled=!t;$('#next').disabled=t===last
 const step=Math.ceil(last/(innerWidth<650?3:6))
 $('#ticks').innerHTML=reports.map(([s,,,,,y],i)=>i!==last&&(i%step||last-i<step*.7)?'':`<button class="${i===t?'on':''}" style="position:absolute;left:${100*i/last}%" data-t="${i}">${last>25?s.split(' ')[1]+' '+faYear(y):s}</button>`).join('')
 const q=normal($('#query').value),f=$('#filter').value,s=$('#sort').value
 let rows=order.map(i=>dams[i]).filter(d=>historyRows[t][d.id]&&normal(d.title+d.place).includes(q)&&(!f||level(historyRows[t][d.id][1])===+f))
 $('#map').hidden=!mapped
 $('#layout').classList.toggle('mapped',mapped)
 $('#cards').classList.toggle('active',!mapped)
 $('#geo').classList.toggle('active',mapped)
 if(mapped){mapView(rows);if(region!==-1)rows=rows.filter(d=>d.r===region)}
 if(s)rows.sort((a,b)=>(s==='low'?1:-1)*(historyRows[t][a.id][+(s!=='v')]-historyRows[t][b.id][+(s!=='v')]))
 $('#heading').textContent=mapped?'نقشه سدها':'وضعیت مخازن'
 $('#count').textContent=num(rows.length)+' مورد'
 $('#grid').innerHTML=rows.map(card).join('')||'<p class="empty">در این گزارش مخزنی با این مشخصات ثبت نشده است.</p>'
}
function stop(){clearInterval(timer);timer=null;$('#play').innerHTML=icon('play');$('#play').ariaLabel='پخش'}
function go(i){stop();t=i;render()}
$('#play').onclick=()=>{
 if(timer)return stop()
 if(t===last)go(0)
 $('#play').innerHTML=icon('pause');$('#play').ariaLabel='توقف'
 timer=setInterval(()=>{t++;render();if(t===last)stop()},1600)
}
$('#prev').onclick=()=>go(t-1)
$('#next').onclick=()=>go(t+1)
$('#time').oninput=e=>go(+e.target.value)
$('#ticks').onclick=e=>{if(e.target.dataset.t)go(+e.target.dataset.t)}
$('#theme').onclick=()=>document.body.classList.toggle('dark')
$('#cards').onclick=()=>{mapped=false;selectRegion(-1)}
$('#geo').onclick=()=>{mapped=true;selectRegion(-1)}
$('#map').onclick=e=>{let g=e.target.closest('[data-r]');if(g)selectRegion(+g.dataset.r)}
$('#map').onkeydown=e=>{if(['Enter',' '].includes(e.key)&&e.target.hasAttribute('data-r')){e.preventDefault();selectRegion(+e.target.dataset.r)}}
for(let s of ['#query','#filter','#sort'])$(s).oninput=()=>selectRegion(-1)
function modal(html){stop();$('article').innerHTML=html;$('dialog').showModal()}
$('#close').onclick=()=>$('dialog').close()
const link=()=>`<a target="_blank" rel="noopener" href="https://data.wrm.ir/cs/Download/44/${reports[t][4]}">گزارش ${fullDate(t)}</a>`
$('#source').onclick=()=>modal(`<h2>منبع داده‌ها</h2><p>گزارش‌های هفتگی دفتر اطلاعات و داده‌های آب کشور، از ${fullDate(0)} تا ${fullDate(last)}. ${$("#checked").textContent}</p>${link()} · <a target="_blank" href="https://data.wrm.ir/cs/Download/41/">آرشیو گزارش‌ها</a><p>آمار ملی از جدول کل کشور و کارت‌ها از جدول سدهای منتخب استخراج شده‌اند. برخی ردیف‌ها چند مخزن را با هم گزارش می‌کنند. هر تاریخ فقط ردیف‌های همان گزارش را نشان می‌دهد. تغییر حجم نسبت به گزارش قبل محاسبه می‌شود. در برخی فایل‌ها درصد چاپ‌شده با حجم سازگار نیست. مقادیر گزارش را بدون تخمین نمایش می‌دهیم. تاریخ‌ها از فهرست آرشیو گرفته شده‌اند و برای گزارش ۱۲ مهر ۱۴۰۵ تاریخ داخل فایل مبناست.</p><p>رنگ حلقه بر اساس درصد پرشدگی است. مرزهای ۲۰، ۵۰ و ۷۵ درصد برای نمایش انتخاب شده‌اند. نشانگرها ناحیهٔ گزارش را مشخص می‌کنند.</p><a href="https://github.com/datasets/geo-countries" target="_blank">مرز ایران از Natural Earth</a>`)
$('#grid').onclick=e=>{
 const b=e.target.closest('.card');if(!b)return
 const i=+b.dataset.id,d=dams[i]
 const values=historyRows.map(r=>r[i]?.[0])
 const valid=values.flatMap((v,j)=>v===undefined?[]:[j])
 const series=valid.map(j=>values[j]),lo=Math.min(...series),hi=Math.max(...series)
 const start=valid[0],end=valid.at(-1),x=j=>24+332*(j-start)/(end-start||1)
 const y=j=>120-88*(values[j]-lo)/(hi-lo||1)
 const line=valid.map(j=>(values[j-1]===undefined?'M':'L')+x(j)+','+y(j)).join(' ')
 modal(`<h2>${d.title}</h2>${d.place} ${groups.includes(i)?' · گزارش تجمیعی':''}<p>${num(valid.length)} گزارش · ${fullDate(start)} تا ${fullDate(end)}</p><h3>حجم آب به میلیون متر مکعب</h3>
 <svg id="trend" direction="ltr" viewBox="0 0 380 155">
 <path d="M24 32H356 M24 120H356" stroke="var(--line)"/>
 <g fill="var(--sub)" font-size="12"><text x="24" y="24">${num(hi)}</text><text x="24" y="141">${num(lo)}</text></g>
 <path d="${line}" stroke="var(--blue)" fill="none" stroke-width="2"/>
 ${valid.map(j=>`<circle cx="${x(j)}" cy="${y(j)}" r="1.6" fill="var(--blue)"><title>${fullDate(j)} · ${num(values[j])}</title></circle>`).join('')}
 <circle id="point" r="5" fill="#ef8628"/></svg>
 <input id="inspect" dir="ltr" aria-label="بررسی تاریخچه" type="range" min="${start}" max="${end}" value="${t}">
 <p id="reading"></p><button id="openDate">نمایش این تاریخ در داشبورد</button>`)
 const inspect=$('#inspect')
 function inspectDate(){
  const j=+inspect.value,record=historyRows[j][i]
  $('#point').style.display=record?'':'none'
  if(record){$('#point').setAttribute('cx',x(j));$('#point').setAttribute('cy',y(j))}
  $('#reading').textContent=fullDate(j)+' · '+(record?num(record[0])+' میلیون متر مکعب · '+pct(record[1])+' پر':'در این گزارش ثبت نشده')
 }
 inspect.oninput=inspectDate
 inspectDate()
 $('#openDate').onclick=()=>{$('dialog').close();go(+inspect.value)}
}

function checked(){
 $('#checked').textContent=window.sadbinChecked?'آخرین بررسی موفق سایت در '+new Date(window.sadbinChecked).toLocaleString('fa-IR',{dateStyle:'medium',timeStyle:'short'}):'آرشیو گزارش‌های هفتگی'
}
render()
$('#startup')?.remove()
checked()
setupNameTip()
window.addEventListener('resize',()=>render())
function checkLocalUpdate(){
 if(document.hidden)return
 const script=document.createElement('script')
 script.src='status.js?check='+Date.now()
 script.onload=()=>{
   script.remove()
   if(window.latestReport>reports[last][4])location.reload()
   else checked()
 }
 script.onerror=()=>script.remove()
 document.head.append(script)
}
setInterval(checkLocalUpdate,300000)
document.addEventListener('visibilitychange',checkLocalUpdate)
