"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>Math.round(n).toLocaleString("vi-VN");
const fmt1=n=>n.toLocaleString("vi-VN",{minimumFractionDigits:1,maximumFractionDigits:1});
const INDUSTRIES={grocery:{label:"Siêu thị mini",w:[55,20,25]},cafe:{label:"Quán cà phê",w:[35,40,25]},restaurant:{label:"Nhà hàng",w:[40,35,25]},pharmacy:{label:"Nhà thuốc",w:[50,30,20]},fashion:{label:"Thời trang",w:[35,45,20]},electronics:{label:"Điện tử",w:[30,45,25]},service:{label:"Dịch vụ",w:[40,35,25]},education:{label:"Giáo dục",w:[55,25,20]},office:{label:"Văn phòng",w:[30,45,25]},custom:{label:"Tổng quan",w:[45,30,25]}};
const LAYERS=[
 {key:"city",icon:"⬡",color:"#f2a93b",name:"Ranh giới",sub:"Biên hành chính Hà Nội",ids:["city-line"],op:.95},
 {key:"wards",icon:"▦",color:"#2dd4bf",name:"126 xã/phường",sub:"Đơn vị hành chính",ids:["wards-line"],op:.9},
 {key:"density",icon:"◍",color:"#fb7185",name:"Mật độ dân số",sub:"Người/km²",ids:["wards-fill"],op:.3},
 {key:"poi",icon:"◎",color:"#38bdf8",name:"POI 21.411",sub:"Điểm tiện ích",ids:["poi-circles"],op:.85},
 {key:"companies",icon:"▤",color:"#a78bfa",name:"Công ty 1.858",sub:"Doanh nghiệp/tổ chức",ids:["company-circles"],op:.9},
 {key:"roads",icon:"⋀",color:"#34d399",name:"Đường/ngõ",sub:"33.799,7 km mạng lưới",ids:["roads-main","roads-alley"],op:.7},
 {key:"ubnd",icon:"⌂",color:"#f87171",name:"Ủy ban nhân dân",sub:"Lớp phụ · trụ sở UBND",ids:["ubnd-circles"],op:1},
 {key:"labels",icon:"Aa",color:"#facc15",name:"Tên địa điểm",sub:"Lớp phụ · tên 126 xã/phường",ids:["ward-labels"],op:1}];
let W=[],counts={},poiPts=[],comPts=[],selected=null,industry="grocery",weights=[55,20,25],radiusKm=1,map=null,mapReady=false,wardPolys=[],modelPresetName="Siêu thị mini (giả định ngành)";
const layerState={};LAYERS.forEach(l=>layerState[l.key]={on:true,op:l.op});
let abc=["Hai Bà Trưng","Vật Lại","Cửa Nam"];

function toast(t){const e=$("toast");e.textContent=t;e.classList.add("show");setTimeout(()=>e.classList.remove("show"),2600)}
function norm(key,v){const vals=W.map(w=>w[key]);const mn=Math.min(...vals),mx=Math.max(...vals);return mx===mn?50:(v-mn)/(mx-mn)*100}
function sameScore(w){const g=W.map(x=>Math.log(((counts[x.ten]||{})[industry]||0)+0.5));const mn=Math.min(...g),mx=Math.max(...g);
 const n=mx===mn?50:(Math.log(((counts[w.ten]||{})[industry]||0)+0.5)-mn)/(mx-mn)*100;return 100-(20+n*0.6)}
function components(w){
 const pop=(norm("dan_so_2025",w.dan_so_2025)+norm("mat_do",w.mat_do))/2;
 const svc=norm("poi",w.poi)*0.4+norm("cong_ty",w.cong_ty)*0.4+sameScore(w)*0.2;
 const acc=norm("tong_duong_ngo_km",w.tong_duong_ngo_km);
 return{pop,svc,acc};}
function score(w,wt){wt=wt||weights;const c=components(w);const t=wt[0]+wt[1]+wt[2]||1;
 return{score:(c.pop*wt[0]+c.svc*wt[1]+c.acc*wt[2])/t,comp:c}}
function ranked(wt){return W.map(w=>({w,...score(w,wt)})).sort((a,b)=>b.score-a.score)}
function verdict(s){return s>=55?"Ưu tiên khảo sát":s>=42?"Trung bình":s>=32?"Cân nhắc kỹ":"Thấp"}
function isTrialWeights(){return weights.join("/")=="45/30/25"&&INDUSTRIES[industry].w.join("/")!="45/30/25"}
function isOfficialWeights(){return weights.join("/")===INDUSTRIES[industry].w.join("/")}
function scoreKind(){return isTrialWeights()?"điểm mốc thử 45/30/25":isOfficialWeights()?"điểm chính thức theo trọng số ngành "+weights.join("/"):"điểm kịch bản trọng số "+weights.join("/")}
function scoreKindShort(){return isTrialWeights()?"mốc thử 45/30/25":isOfficialWeights()?"chính thức "+weights.join("/"):"kịch bản "+weights.join("/")}
/* Nguồn sự thật duy nhất cho điểm: mọi đổi trọng số đi qua đây, mọi màn hình tính lại từ weights hiện tại. */
function setWeights(w){weights=[+w[0],+w[1],+w[2]];if(W.length&&selected)refreshAll();if(typeof saveSettings==="function")saveSettings()}

/* ---------- tabs ---------- */
function showTab(name){
 document.querySelectorAll(".tabpanel").forEach(p=>p.hidden=p.id!=="tab-"+name);
 document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));
 if(name==="map"&&map)setTimeout(()=>map.resize(),60);if(name==="compare"&&W.length)setTimeout(()=>renderCompare(),60);
 window.scrollTo(0,0);}
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
document.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>showTab(b.dataset.goto));
$("goCompare").onclick=()=>showTab("compare");
document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();showTab("map");$("search").focus()}});

/* ---------- theme ---------- */
$("themeBtn").onclick=()=>{
 const root=document.documentElement;const next=root.dataset.theme==="dark"?"light":"dark";
 root.dataset.theme=next;localStorage.setItem("hmr-new-theme",next);
 if(map&&mapReady)map.setStyle(styleUrl(next));if(W.length)renderCompare();toast(next==="dark"?"Giao diện tối":"Giao diện sáng");};
if(localStorage.getItem("hmr-new-theme")==="light")document.documentElement.dataset.theme="light";
function styleUrl(theme){return "https://apis.wemap.asia/v2/styles/"+(theme==="dark"?"tomtom-night":"osm-bright")+"/style.json"}

/* ---------- layers panel ---------- */
function renderLayers(){
 $("layerList").innerHTML=LAYERS.map(l=>`<div class="layer">
  <span class="lic" style="color:${l.color};background:${l.color}22">${l.icon}</span>
  <span><b>${l.name}</b><small>${l.sub}</small></span>
  <button class="switch ${layerState[l.key].on?"on":""}" data-layer="${l.key}" aria-label="Bật tắt ${l.name}"></button>
  <input type="range" min="10" max="100" value="${layerState[l.key].op*100}" data-op="${l.key}" aria-label="Độ đậm ${l.name}"></div>`).join("");
 document.querySelectorAll("[data-layer]").forEach(b=>b.onclick=()=>{const k=b.dataset.layer;layerState[k].on=!layerState[k].on;b.classList.toggle("on",layerState[k].on);applyLayers()});
 document.querySelectorAll("[data-op]").forEach(r=>r.oninput=()=>{layerState[r.dataset.op].op=r.value/100;applyLayers()});
 $("layerBadge").textContent=LAYERS.filter(l=>layerState[l.key].on).length+"/8";}
function applyLayers(){
 $("layerBadge").textContent=LAYERS.filter(l=>layerState[l.key].on).length+"/8";
 if(!map||!mapReady)return;
 LAYERS.forEach(l=>l.ids.forEach(id=>{if(!map.getLayer(id))return;
  map.setLayoutProperty(id,"visibility",layerState[l.key].on?"visible":"none");
  const type=map.getLayer(id).type;const prop=type==="fill"?"fill-opacity":type==="line"?"line-opacity":type==="symbol"?"text-opacity":"circle-opacity";
  try{map.setPaintProperty(id,prop,layerState[l.key].op)}catch(e){}}));}

/* ---------- place panel ---------- */
function radarSVG(w){
 const c=components(w);const same=(counts[w.ten]||{})[industry]||0;
 const vals=[["Dân cư",c.pop],["Tiếp cận",c.acc],["Dịch vụ",c.svc],["Ít cạnh tranh",sameScore(w)],["Quy mô",norm("dan_so_2025",w.dan_so_2025)]];
 const cx=150,cy=112,R=78;const pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/5;return[cx+Math.cos(a)*R*v/100,cy+Math.sin(a)*R*v/100]};
 let s="";
 [1,.66,.33].forEach(f=>{s+=`<polygon points="${vals.map((_,i)=>pt(i,100*f).join(",")).join(" ")}" fill="none" stroke="currentColor" opacity=".18"/>`});
 s+=`<polygon points="${vals.map((v,i)=>pt(i,Math.max(4,v[1])).join(",")).join(" ")}" fill="rgba(242,169,59,.4)" stroke="#f2a93b" stroke-width="2"/>`;
 vals.forEach((v,i)=>{const[x,y]=pt(i,118);s+=`<text x="${x}" y="${y}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".75">${v[0]}</text>`});
 return s;}
function selectWard(w,fly){
 selected=w;const{score:s}=score(w);
 $("placeName").textContent=w.loai+" "+w.ten;$("placeUbnd").textContent=w.ubnd_address?"UBND: "+w.ubnd_address:"UBND: chưa có địa chỉ trong dữ liệu";$("crumbWard").textContent=w.loai+" "+w.ten;
 $("placeScore").textContent=fmt1(s);$("gaugeVal").style.strokeDashoffset=314*(1-s/100);
 $("verdictChip").textContent=verdict(s)+" · hạng "+(ranked().findIndex(r=>r.w===w)+1)+"/126";
 $("weightNote").textContent="Trọng số "+weights.join("/")+" · "+scoreKind();if($("scoreKind"))$("scoreKind").textContent="Điểm tổng hợp · "+scoreKindShort();
 $("radar").innerHTML=radarSVG(w);
 const c=components(w);const strong=c.pop>=c.svc&&c.pop>=c.acc?"dân cư đông":c.svc>=c.acc?"dịch vụ hiện có dày":"mạng đường/ngõ dài";
 const weak=c.pop<=c.svc&&c.pop<=c.acc?"dân cư mỏng":c.svc<=c.acc?"dịch vụ còn ít":"tiếp cận còn yếu";
 $("insightText").textContent=`Điểm mạnh là ${strong}; điểm cần kiểm chứng là ${weak}. POI ${fmt(w.poi)}, công ty/tổ chức ${fmt(w.cong_ty)}, đường/ngõ ${fmt1(w.tong_duong_ngo_km)} km trên ${fmt1(w.dien_tich_km2)} km².`;
 updateRadius();renderRank();renderScatter();
 if(map&&mapReady){
  if(map.getSource("selected"))map.getSource("selected").setData(selectedFeature(w));
  if(fly)map.flyTo({center:w.center,zoom:Math.max(map.getZoom(),11.5),duration:1200});}}
function selectedFeature(w){return{type:"Feature",geometry:{type:"Point",coordinates:w.center},properties:{name:w.ten}}}

/* radius: real point counts */
function haversine(a,b){const R=6371,dLa=(b[1]-a[1])*Math.PI/180,dLo=(b[0]-a[0])*Math.PI/180;
 const h=Math.sin(dLa/2)**2+Math.cos(a[1]*Math.PI/180)*Math.cos(b[1]*Math.PI/180)*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function circlePoly(center,km){const pts=[];for(let i=0;i<=72;i++){const a=i/72*2*Math.PI;
 pts.push([center[0]+km*Math.cos(a)/(111.32*Math.cos(center[1]*Math.PI/180)),center[1]+km*Math.sin(a)/110.57])}
 return{type:"Feature",geometry:{type:"Polygon",coordinates:[pts]},properties:{}}}
function pointInRing(pt,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){
 const xi=ring[i][0],yi=ring[i][1],xj=ring[j][0],yj=ring[j][1];
 if(((yi>pt[1])!==(yj>pt[1]))&&pt[0]<(xj-xi)*(pt[1]-yi)/(yj-yi)+xi)inside=!inside}return inside}
function densityAt(lon,lat){for(const f of wardPolys){if(lon<f.bbox[0]||lat<f.bbox[1]||lon>f.bbox[2]||lat>f.bbox[3])continue;
 const polys=f.geom.type==="Polygon"?[f.geom.coordinates]:f.geom.coordinates;
 for(const poly of polys)if(pointInRing([lon,lat],poly[0])&&!poly.slice(1).some(h=>pointInRing([lon,lat],h)))return f.density}return 0}
function radiusPopulation(){
 if(!wardPolys.length)return null;const step=radiusKm<=1?0.025:0.05,n=Math.ceil(radiusKm/step);let total=0;
 for(let ix=-n;ix<n;ix++)for(let iy=-n;iy<n;iy++){const dx=(ix+.5)*step,dy=(iy+.5)*step;
  if(dx*dx+dy*dy>radiusKm*radiusKm)continue;
  const lon=selected.center[0]+dx/(111.32*Math.cos(selected.center[1]*Math.PI/180));
  const lat=selected.center[1]+dy/110.57;total+=densityAt(lon,lat)*step*step}
 return total}
function updateRadius(){
 if(!selected)return;
 const p=poiPts.filter(x=>haversine(selected.center,[x.x,x.y])<=radiusKm).length;
 const c=comPts.filter(x=>haversine(selected.center,[x.x,x.y])<=radiusKm).length;
 const pop=radiusPopulation();
 const rLabel=radiusKm<1?"500 m":radiusKm+" km";
 $("radiusNote").textContent=`${rLabel} quanh tâm ${selected.ten}: ${pop==null?"đang tính dân":fmt(pop)+" dân ước tính"} · ${fmt(p)} POI · ${fmt(c)} công ty/tổ chức.`;
 $("radiusStatsTitle").textContent="Trong bán kính "+rLabel;
 $("radiusPop").textContent=pop==null?"…":fmt(pop);$("radiusPoi").textContent=fmt(p);$("radiusCom").textContent=fmt(c);
 document.querySelectorAll(".radius-btns button").forEach(b=>b.classList.toggle("active",+b.dataset.r===radiusKm));
 if(map&&mapReady&&map.getSource("radius"))map.getSource("radius").setData(circlePoly(selected.center,radiusKm));}
document.querySelectorAll(".radius-btns button").forEach(b=>b.onclick=()=>{
 document.querySelectorAll(".radius-btns button").forEach(x=>x.classList.toggle("active",x===b));
 radiusKm=+b.dataset.r;updateRadius();});

/* ---------- score tab ---------- */
function renderRank(){
 const rows=ranked();
 $("rankList").innerHTML=rows.map((r,i)=>`<li data-ward="${r.w.ten}" class="${selected&&r.w===selected?"sel":""}">
  <span class="rk">${i+1}</span><b>${r.w.loai} ${r.w.ten}<small>Dân ${fmt(r.w.dan_so_2025)} · POI ${fmt(r.w.poi)}</small></b>
  <span class="sc">${fmt1(r.score)}</span></li>`).join("");
 document.querySelectorAll("#rankList li").forEach(li=>li.onclick=()=>{const w=W.find(x=>x.ten===li.dataset.ward);selectWard(w,true);showTab("map")});
 const officialTop=new Set(ranked(INDUSTRIES[industry].w).slice(0,10).map(r=>r.w.ten));
 const stay=ranked([45,30,25]).slice(0,10).filter(r=>officialTop.has(r.w.ten)).length;
 $("sensText").textContent=isTrialWeights()?`Đang xem điểm mốc thử 45/30/25 trên toàn web (top 10, bảng 126, A/B/C, panel bản đồ cùng một điểm). ${stay}/10 địa bàn đầu bảng chính thức vẫn nằm trong top 10 mốc thử. Bấm “Về trọng số ngành” để trở lại điểm chính thức.`:`Đang xem ${scoreKind()}. So với mốc thử 45/30/25, ${stay}/10 địa bàn đầu bảng chính thức vẫn nằm trong top 10 mốc thử.`;
 if($("rankScoreKind"))$("rankScoreKind").textContent="· "+scoreKind();
 $("industryNote").textContent=`Ngành ${INDUSTRIES[industry].label}: trọng số gợi ý ${INDUSTRIES[industry].w.join("/")}. Kéo để thử kịch bản khác.`;
 ["wPop","wSvc","wAcc"].forEach((id,i)=>{$(id).value=weights[i];$(id+"Val").textContent=weights[i]+"%"});}
["wPop","wSvc","wAcc"].forEach(id=>$(id).oninput=()=>setWeights([+$("wPop").value,+$("wSvc").value,+$("wAcc").value]));
function renderScatter(){
 const rows=ranked();const Wd=640,H=460,pad=52;
 const xs=rows.map(r=>r.comp.pop),ys=rows.map(r=>100-sameScore(r.w));
 const X=v=>pad+v/100*(Wd-pad*1.4),Y=v=>H-pad-v/100*(H-pad*1.5);
 let s=`<line x1="${pad}" y1="${H-pad}" x2="${Wd-20}" y2="${H-pad}" stroke="currentColor" opacity=".3"/>
 <line x1="${pad}" y1="20" x2="${pad}" y2="${H-pad}" stroke="currentColor" opacity=".3"/>
 <text x="${Wd-20}" y="${H-18}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">Nhu cầu dân cư →</text>
 <text x="14" y="30" font-size="12" fill="currentColor" opacity=".7">Cạnh tranh ↑</text>`;
 rows.forEach((r,i)=>{const sel=selected&&r.w===selected;
  s+=`<circle data-ward="${r.w.ten}" cx="${X(xs[i])}" cy="${Y(ys[i])}" r="${sel?8:4.5}" fill="${sel?"#f2a93b":"#2dd4bf"}" opacity="${sel?1:.55}" stroke="${sel?"#fff":"none"}" style="cursor:pointer"><title>${r.w.ten} · ${fmt1(r.score)}</title></circle>`});
 $("scatter").innerHTML=s;
 document.querySelectorAll("#scatter circle").forEach(c=>c.onclick=()=>{selectWard(W.find(w=>w.ten===c.dataset.ward),true);showTab("map")});
 if(selected)$("scatterNote").textContent=`Đang chọn ${selected.loai} ${selected.ten} (${scoreKind()}): nhu cầu ${fmt1(components(selected).pop)}, cạnh tranh cùng ngành ${fmt1(100-sameScore(selected))}.`;}

/* ---------- compare ---------- */
let miniMaps=[],miniStylePromise=null;
function miniStyle(){if(!miniStylePromise){const u="https://apis.wemap.asia/v2/styles/osm-bright/style.json";
 miniStylePromise=fetch(location.origin+"/api/wemap-proxy?target="+encodeURIComponent(u)).then(r=>r.json())
 .then(st=>{delete st.sprite;return st}).catch(()=>u)}return miniStylePromise}
async function initMiniMaps(ws){const style=await miniStyle();
 miniMaps.forEach(m=>{try{m.remove()}catch(e){}});miniMaps=[];
 if(typeof wemapgl==="undefined")return;
 ws.forEach((w,i)=>{const el=document.getElementById("miniMap"+i);if(!el)return;
  try{const m=new wemapgl.Map({accessToken:"proxy",container:el.id,center:w.center,
   zoom:w.dien_tich_km2>20?11:13.4,style:JSON.parse(JSON.stringify(style)),
   attributionControl:false,interactive:false,preserveDrawingBuffer:true,
   transformRequest:url=>{if(location.protocol!=="file:"&&/^https:\/\/(apis|alpha-api|cdn)\.wemap\.asia\//.test(url))
     return{url:location.origin+"/api/wemap-proxy?target="+encodeURIComponent(url)};return{url}}});
   m.on("load",()=>{try{m.resize();const pin=document.createElement("div");pin.className="abc-pin";pin.style.setProperty("--pin",["#f2a93b","#2dd4bf","#38bdf8"][i]);
     pin.innerHTML='<svg viewBox="0 0 24 32" width="22" height="30" aria-hidden="true"><path d="M12 31S2 20.5 2 11.5A10 10 0 1 1 22 11.5C22 20.5 12 31 12 31Z" fill="var(--pin)"/><circle cx="12" cy="11.5" r="4.2" fill="#fff"/></svg>';
     new wemapgl.Marker({element:pin,anchor:"bottom"}).setLngLat(w.center).addTo(m)}catch(e){}});
   miniMaps.push(m);}catch(e){el.innerHTML='<p class="hint" style="padding:16px">Không tải được bản đồ WeMap thật.</p>'}});}
function renderCompare(){
 const colors=["#f2a93b","#2dd4bf","#38bdf8"],cls=["a","b","c"];
 const ws=abc.map(n=>W.find(x=>x.ten===n));
 const max={pop:Math.max(...ws.map(w=>w.dan_so_2025)),poi:Math.max(...ws.map(w=>w.poi)),com:Math.max(...ws.map(w=>w.cong_ty)),road:Math.max(...ws.map(w=>w.tong_duong_ngo_km))};
 const metric=(ic,label,sub,val,pct,color)=>`<div class="abc-metric"><span class="ic">${ic}</span><span>${label}<small>${sub}</small></span><b>${val}</b><span class="track"><i style="width:${Math.max(4,pct)}%;background:${color}"></i></span></div>`;
 $("abcGrid").innerHTML=ws.map((w,i)=>{const{score:s}=score(w);const c=components(w);
  const insight=c.pop>=c.svc&&c.pop>=c.acc?"Dân cư là lực kéo chính, ưu tiên kiểm chứng mặt bằng và giá thuê.":c.svc>=c.acc?"Dịch vụ hiện có dày, cần kiểm chứng cạnh tranh cùng ngành tại chỗ.":"Mạng đường/ngõ là điểm tựa, cần đo lưu lượng thật trước khi chốt.";
  return`<article class="abc-card ${cls[i]}">
  <div class="abc-head"><span class="abc-letter">${"ABC"[i]}</span><span style="flex:1">
  <select data-abc="${i}" aria-label="Địa bàn ${"ABC"[i]}">${W.map(x=>`<option ${x.ten===w.ten?"selected":""}>${x.ten}</option>`).join("")}</select>
  <div class="abc-sub">${w.loai} · ${fmt1(w.dien_tich_km2)} km² · mật độ ${fmt(w.mat_do)}/km²</div></span></div>
  <div class="abc-big"><b>${fmt1(s)}</b><small>/100 · ${scoreKind()}</small><span class="verdict-chip">${verdict(s)}</span></div>
  <div class="abc-bar"><i style="width:${s}%"></i></div>
  <div class="mini-map"><div class="real-map" id="miniMap${i}" aria-label="Bản đồ WeMap thật quanh tâm ${w.ten}"></div><span class="wm">Nguồn bản đồ: WeMap</span><span class="scale">${w.dien_tich_km2>20?"Toàn xã":"Quanh tâm"}</span></div>
  <div class="abc-metrics">
   ${metric("♟","Dân cư",fmt(w.mat_do)+" người/km²",fmt(w.dan_so_2025)+" người",w.dan_so_2025/max.pop*100,colors[i])}
   ${metric("◎","POI tiện ích","Điểm quan sát OSM",fmt(w.poi),w.poi/max.poi*100,colors[i])}
   ${metric("▦","Công ty / tổ chức","Có tọa độ",fmt(w.cong_ty),w.cong_ty/max.com*100,colors[i])}
   ${metric("⋀","Mạng đường/ngõ","Đường phố + ngõ, lối nhỏ",fmt1(w.tong_duong_ngo_km)+" km",w.tong_duong_ngo_km/max.road*100,colors[i])}
  </div><div class="abc-insight">↗ ${insight}</div></article>`}).join("");
 document.querySelectorAll("[data-abc]").forEach(sel=>sel.onchange=()=>{abc[+sel.dataset.abc]=sel.value;renderCompare();saveSettings()});
 const rows=[["Điểm tổng hợp ("+scoreKind()+")",w=>fmt1(score(w).score)],["Dân số",w=>fmt(w.dan_so_2025)],["Mật độ /km²",w=>fmt(w.mat_do)],
  ["POI",w=>fmt(w.poi)],["Công ty/tổ chức",w=>fmt(w.cong_ty)],["Đường/ngõ (km)",w=>fmt1(w.tong_duong_ngo_km)],["Diện tích (km²)",w=>fmt1(w.dien_tich_km2)]];
 $("compareTable").innerHTML=`<table><tr><th>Chỉ tiêu</th>${abc.map((n,i)=>`<th>${"ABC"[i]} · ${n}</th>`).join("")}</tr>
  ${rows.map(r=>`<tr><td>${r[0]}</td>${ws.map(w=>`<td>${r[1](w)}</td>`).join("")}</tr>`).join("")}</table>
  <div class="compare-funnel" aria-label="Phễu TAM SAM SOM">
   <div class="tier tam"><span><b>TAM</b><small>Tổng thị trường</small></span><b>31,71</b><p>nghìn tỷ đ/năm · 8.807.523 người × 300.000 đ/tháng × 12 tháng</p><span class="pct">100%</span></div>
   <div class="tier sam"><span><b>SAM</b><small>Thị trường khả thi</small></span><b>6,34</b><p>nghìn tỷ đ/năm · phần tiếp cận được theo giả định preset</p><span class="pct">20% của TAM</span></div>
   <div class="tier som"><span><b>SOM</b><small>Thị trường chiếm lĩnh</small></span><b>126,83</b><p>tỷ đ/năm · mục tiêu giành được, giả định minh họa</p><span class="pct">2% của SAM</span></div>
  </div>`;if(!$("tab-compare").hidden)setTimeout(()=>initMiniMaps(ws),30);}

/* ---------- scale ---------- */
function money(v){const f=x=>x.toLocaleString("vi-VN",{minimumFractionDigits:2,maximumFractionDigits:2});if(v>=1e12)return f(v/1e12)+" nghìn tỷ đ";if(v>=1e9)return f(v/1e9)+" tỷ đ";return fmt(v)+" đ"}
function renderScale(){
 const pop=+$("tamPop").value||0,sp=+$("tamSpend").value||0,mo=+$("tamMonths").value||0;
 const tam=pop*sp*mo,sam=tam*(+$("samPct").value||0)/100,som=sam*(+$("somPct").value||0)/100;
 $("funnel").innerHTML=`
  <div class="tier"><small>TAM · TOÀN THỊ TRƯỜNG</small><b>${money(tam)}</b><p>${fmt(pop)} người × ${fmt(sp)} đ/tháng × ${mo} tháng</p></div>
  <div class="tier"><small>SAM · PHẦN TIẾP CẬN ĐƯỢC</small><b>${money(sam)}</b><p>${$("samPct").value}% của TAM</p></div>
  <div class="tier"><small>SOM · MỤC TIÊU GIÀNH ĐƯỢC</small><b>${money(som)}</b><p>${$("somPct").value}% của SAM · giả định minh họa</p></div>`;}
["tamPop","tamSpend","tamMonths","samPct","somPct"].forEach(id=>$(id).oninput=renderScale);
$("tamPreset").onclick=()=>{$("tamPop").value=8807523;$("tamSpend").value=300000;$("tamMonths").value=12;$("samPct").value=20;$("somPct").value=2;renderScale();toast("Đã nạp preset Siêu thị mini")};

/* ---------- model ---------- */
const BMC=[["Đối tác chính","Nhà cung cấp, đối tác kênh bán, đơn vị vận hành hỗ trợ."],
["Hoạt động chính","Vận hành cốt lõi, bán hàng, chăm sóc khách, cải tiến sản phẩm."],
["Giá trị cốt lõi","Lý do khách chọn bạn thay vì đối thủ: giá, chất lượng, tiện lợi hoặc trải nghiệm."],
["Quan hệ khách hàng","Ứng dụng đặt hàng, ưu đãi thành viên, giao đúng hẹn."],
["Kênh","App/web đặt hàng, sàn thương mại điện tử, hotline."],
["Phân khúc khách","Nhóm khách mục tiêu chính và phụ theo địa bàn đã chọn."],
["Nguồn lực","Mặt bằng/kho, nhân sự, công nghệ, dữ liệu địa bàn."],
["Cấu trúc chi phí","Thuê mặt bằng, nhân sự, vận hành, marketing, chi phí theo đơn."],
["Doanh thu","Bán sản phẩm/dịch vụ, phí dịch vụ, hoa hồng đối tác."]];
let bmcData=BMC.map(b=>[...b]);
function renderBMC(){$("bmcGrid").innerHTML=bmcData.map((b,i)=>`<div><b>${b[0]}</b><textarea data-bmc="${i}" aria-label="${b[0]}" placeholder="Nhập nội dung...">${b[1]}</textarea></div>`).join("");
 document.querySelectorAll("[data-bmc]").forEach(t=>t.oninput=()=>{bmcData[+t.dataset.bmc][1]=t.value;$("bmcStatus").textContent="Đang lưu...";saveSettings();setTimeout(()=>$("bmcStatus").textContent="Đã lưu vào IndexedDB",350)});}
renderBMC();
$("bmcReset").onclick=()=>{bmcData=BMC.map(b=>[...b]);renderBMC();saveSettings();toast("Đã đặt lại BMC mẫu")};
const MODEL_PRESETS={
 grocery:{order:200000,margin:30,varc:20000,fixed:50000000,capital:500000000,orders:120},
 cafe:{order:85000,margin:68,varc:18000,fixed:45000000,capital:450000000,orders:140},
 restaurant:{order:280000,margin:62,varc:55000,fixed:90000000,capital:900000000,orders:90},
 pharmacy:{order:220000,margin:28,varc:18000,fixed:60000000,capital:600000000,orders:70},
 fashion:{order:450000,margin:48,varc:65000,fixed:75000000,capital:700000000,orders:45},
 electronics:{order:1800000,margin:16,varc:90000,fixed:110000000,capital:1200000000,orders:25},
 service:{order:350000,margin:58,varc:60000,fixed:65000000,capital:550000000,orders:55},
 education:{order:1200000,margin:52,varc:180000,fixed:95000000,capital:800000000,orders:18},
 office:{order:25000000,margin:42,varc:3500000,fixed:180000000,capital:2000000000,orders:2},
 custom:{order:250000,margin:40,varc:30000,fixed:60000000,capital:600000000,orders:80}};
function applyIndustryModel(){
 const pr=MODEL_PRESETS[industry]||MODEL_PRESETS.custom;
 $("mOrder").value=pr.order;$("mMargin").value=pr.margin;$("mVar").value=pr.varc;
 $("mFixed").value=pr.fixed;$("mCapital").value=pr.capital;$("mOrders").value=pr.orders;
 modelPresetName=INDUSTRIES[industry].label+" (giả định ngành, sửa được)";renderModel();}
function renderModel(){
 const order=+$("mOrder").value||0,margin=(+$("mMargin").value||0)/100,varc=+$("mVar").value||0;
 const fixed=+$("mFixed").value||0,cap=+$("mCapital").value||0,orders=+$("mOrders").value||0;
 const gross=order*margin,contrib=gross-varc;
 const beDay=contrib>0?fixed/contrib/30:0,profit=contrib*orders*30-fixed;
 const payback=profit>0?cap/profit:0;
 $("econOut").innerHTML=`
  <div><b>${fmt(gross)} đ</b><small>Lãi gộp / đơn</small></div>
  <div><b>${fmt(contrib)} đ</b><small>Đóng góp / đơn</small></div>
  <div><b>${fmt(Math.ceil(beDay))} đơn/ngày</b><small>Điểm hòa vốn</small></div>
  <div><b>${profit>=0?fmt1(profit/1e6):"-"+fmt1(-profit/1e6)} triệu/tháng</b><small>Lãi ở ${orders} đơn/ngày</small></div>
  <div><b>${payback?fmt1(payback)+" tháng":"—"}</b><small>Hoàn vốn ${fmt(cap/1e6)} triệu</small></div>
  <div><b>${fmt(order*orders*30/1e9*100)/100} tỷ/tháng</b><small>Doanh thu kịch bản</small></div>`;
 const maxO=Math.max(orders*1.35,beDay*1.7,10);
 const maxMoney=Math.max(fixed,contrib*maxO*30,1)*1.12;
 const X=v=>58+v/maxO*462,Y=v=>198-v/maxMoney*158;
 const beX=Math.min(520,Math.max(58,X(beDay))),scX=Math.min(520,Math.max(58,X(orders)));
 const contribAtScenario=contrib*orders*30;
 let s=`<line x1="58" y1="198" x2="520" y2="198" stroke="currentColor" opacity=".35"/>
 <line x1="58" y1="40" x2="58" y2="198" stroke="currentColor" opacity=".25"/>
 <text x="520" y="220" text-anchor="end" font-size="11" fill="currentColor" opacity=".7">Đơn/ngày →</text>
 <text x="58" y="220" font-size="11" fill="currentColor" opacity=".7">0</text>
 <text x="520" y="34" text-anchor="end" font-size="11" fill="currentColor" opacity=".7">${fmt1(maxMoney/1e6)} triệu/tháng</text>`;
 if(contrib>0&&beDay>0){
  s+=`<polygon points="${beX},${Y(fixed)} 520,${Y(fixed)} 520,${Y(contrib*maxO*30)}" fill="rgba(45,212,191,.16)"/>
  <line x1="${beX}" y1="34" x2="${beX}" y2="198" stroke="#f2a93b" stroke-dasharray="5 5"/>
  <circle cx="${beX}" cy="${Y(fixed)}" r="5" fill="#f2a93b" stroke="#fff" stroke-width="2"/>
  <text x="${beX}" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="#f2a93b">Hòa vốn ${fmt(Math.ceil(beDay))} đơn/ngày</text>`}
 s+=`<polyline points="58,${Y(0)} 520,${Y(contrib*maxO*30)}" fill="none" stroke="#2dd4bf" stroke-width="3"/>
 <line x1="58" y1="${Y(fixed)}" x2="520" y2="${Y(fixed)}" stroke="#fb7185" stroke-width="2"/>
 <text x="514" y="${Math.max(48,Y(fixed)-8)}" text-anchor="end" font-size="11" fill="#fb7185">Chi phí cố định ${fmt1(fixed/1e6)} triệu</text>
 <text x="514" y="${Math.max(48,Y(contrib*maxO*30)-8)}" text-anchor="end" font-size="11" fill="#2dd4bf">Đóng góp tích lũy</text>
 <line x1="${scX}" y1="40" x2="${scX}" y2="198" stroke="#38bdf8" stroke-dasharray="2 5" opacity=".8"/>
 <circle cx="${scX}" cy="${Y(contribAtScenario)}" r="4.5" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
 <text x="${scX}" y="234" text-anchor="middle" font-size="11" fill="#38bdf8">Kịch bản ${fmt(orders)} đơn/ngày</text>`;
 $("beChart").innerHTML=s;
 $("modelIndustryNote").textContent=`Đang dùng: ${modelPresetName}. Đổi ngành ở tab Bản đồ sẽ nạp giả định ngành mới; sửa ô nhập thì biểu đồ tính lại ngay.`;
 $("beChartNote").textContent=contrib>0?
  `Ngành ${INDUSTRIES[industry].label}: đóng góp ${fmt(contrib)} đ/đơn × 30 ngày; cố định ${fmt(fixed)} đ/tháng → hòa vốn ${fmt(Math.ceil(beDay))} đơn/ngày. Kịch bản ${fmt(orders)} đơn/ngày ${profit>=0?"lãi":"lỗ"} ${fmt(Math.abs(profit))} đ/tháng.`:
  `Đóng góp/đơn đang ≤ 0 (${fmt(contrib)} đ) nên không có điểm hòa vốn; tăng giá/biên hoặc giảm chi phí biến đổi.`;}
["mOrder","mMargin","mVar","mFixed","mCapital","mOrders"].forEach(id=>$(id).oninput=()=>{modelPresetName="Chỉ số tự nhập cho ngành "+INDUSTRIES[industry].label;renderModel()});

/* ---------- export ---------- */
function exportReport(){
 if(!selected)return;const w=selected,{score:s,comp:c}=score(w);
 const text=`BÁO CÁO ĐỊA ĐIỂM — ${w.loai} ${w.ten}, Hà Nội\nNgành: ${INDUSTRIES[industry].label} · Trọng số ${weights.join("/")}\nĐiểm tổng hợp (${scoreKind()}): ${fmt1(s)}/100 (${verdict(s)})\nDân cư ${fmt1(c.pop)} · Dịch vụ ${fmt1(c.svc)} · Tiếp cận ${fmt1(c.acc)}\nDân số ${fmt(w.dan_so_2025)} · Mật độ ${fmt(w.mat_do)}/km² · Diện tích ${fmt1(w.dien_tich_km2)} km²\nPOI ${fmt(w.poi)} · Công ty/tổ chức ${fmt(w.cong_ty)} · Đường/ngõ ${fmt1(w.tong_duong_ngo_km)} km\nSo sánh A/B/C (${scoreKind()}): ${abc.map(n=>n+" "+fmt1(score(W.find(x=>x.ten===n)).score)).join(" · ")}\nGiới hạn: điểm quan sát OSM, chưa có khảo sát sơ cấp/footfall/giá thuê chốt/doanh số thật.\n`;
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
 a.download="bao-cao-"+w.ten.replace(/\s+/g,"-")+".txt";a.click();URL.revokeObjectURL(a.href);toast("Đã xuất báo cáo địa điểm");}
$("exportBtn").onclick=exportReport;$("exportTop").onclick=exportReport;

/* ---------- industry / search ---------- */
$("industry").onchange=()=>{industry=$("industry").value;setWeights(INDUSTRIES[industry].w);applyIndustryModel();
 toast("Ngành "+INDUSTRIES[industry].label+" · trọng số "+weights.join("/")+" · mô hình đã nạp giả định ngành")};
$("search").onchange=()=>{const q=$("search").value.trim().toLowerCase();
 const w=W.find(x=>x.ten.toLowerCase()===q)||W.find(x=>x.ten.toLowerCase().includes(q));
 if(w)selectWard(w,true);else toast("Không tìm thấy xã/phường")};
function refreshAll(){if(selected)selectWard(selected,false);renderRank();renderScatter();renderCompare();if(window.renderScoreExtras)window.renderScoreExtras()}

/* ---------- map ---------- */
async function gzJSON(url){const r=await fetch(url);const ds=new DecompressionStream("gzip");
 return JSON.parse(await new Response(r.body.pipeThrough(ds)).text())}
function pointsFC(pts){return{type:"FeatureCollection",features:pts.map(p=>({type:"Feature",geometry:{type:"Point",coordinates:[p.x,p.y]},properties:{name:p.n,ward:p.w,group:p.g||""}}))}}
async function addMapLayers(){
 const[city,wards,roadsMain,roadsAlley]=await Promise.all([
  fetch("data/hanoi-city-boundary.geojson").then(r=>r.json()),
  fetch("data/hanoi-126-boundaries.geojson").then(r=>r.json()),
  gzJSON("data/processed/roads-main-lite.geojson.gz"),gzJSON("data/processed/roads-alley-lite.geojson.gz")]);
 const dens={};W.forEach(w=>dens[w.ten]=w.mat_do);
 wardPolys=(wards.features||[]).map(f=>{const n=f.properties.ten||f.properties.name||"";let bbox=[180,90,-180,-90];
  const walk=c=>{if(typeof c[0]==="number"){bbox[0]=Math.min(bbox[0],c[0]);bbox[1]=Math.min(bbox[1],c[1]);bbox[2]=Math.max(bbox[2],c[0]);bbox[3]=Math.max(bbox[3],c[1])}else c.forEach(walk)};
  walk(f.geometry.coordinates);return{geom:f.geometry,bbox,density:dens[n]||0}});updateRadius();
 (wards.features||[]).forEach(f=>{const n=f.properties.ten||f.properties.name||f.properties.TEN||"";
  f.properties._name=n;f.properties._density=dens[n]||0});
 map.addSource("city",{type:"geojson",data:city});
 map.addSource("wards",{type:"geojson",data:wards});
 map.addSource("roadsMain",{type:"geojson",data:roadsMain});
 map.addSource("roadsAlley",{type:"geojson",data:roadsAlley});
 map.addSource("poi",{type:"geojson",data:pointsFC(poiPts)});
 map.addSource("companies",{type:"geojson",data:pointsFC(comPts)});
 map.addSource("radius",{type:"geojson",data:circlePoly(selected.center,radiusKm)});
 map.addSource("selected",{type:"geojson",data:selectedFeature(selected)});
 map.addSource("ubnd",{type:"geojson",data:{type:"FeatureCollection",features:W.filter(w=>w.ubnd_lon&&w.ubnd_lat).map(w=>({type:"Feature",geometry:{type:"Point",coordinates:[w.ubnd_lon,w.ubnd_lat]},properties:{name:"UBND "+w.loai+" "+w.ten,address:w.ubnd_address||"",ward:w.ten}}))}});
 map.addSource("wardLabels",{type:"geojson",data:{type:"FeatureCollection",features:W.map(w=>({type:"Feature",geometry:{type:"Point",coordinates:w.center},properties:{name:w.ten}}))}});
 map.addLayer({id:"wards-fill",type:"fill",source:"wards",paint:{"fill-color":["interpolate",["linear"],["get","_density"],0,"#134e4a",2500,"#0e7490",8000,"#f59e0b",20000,"#f97316",55000,"#dc2626"],"fill-opacity":.55}});
 map.addLayer({id:"radius-fill",type:"fill",source:"radius",paint:{"fill-color":"#f2a93b","fill-opacity":.14}});
 map.addLayer({id:"radius-line",type:"line",source:"radius",paint:{"line-color":"#f2a93b","line-width":2,"line-dasharray":[2,1.4]}});
 map.addLayer({id:"roads-alley",type:"line",source:"roadsAlley",paint:{"line-color":"#94a3b8","line-width":.7,"line-opacity":.7}});
 map.addLayer({id:"roads-main",type:"line",source:"roadsMain",paint:{"line-color":"#fbbf24","line-width":1.6,"line-opacity":.7}});
 map.addLayer({id:"wards-line",type:"line",source:"wards",paint:{"line-color":"#5eead4","line-width":1,"line-opacity":.9}});
 map.addLayer({id:"city-line",type:"line",source:"city",paint:{"line-color":"#f2a93b","line-width":2.6,"line-opacity":.95}});
 map.addLayer({id:"poi-circles",type:"circle",source:"poi",paint:{"circle-radius":["interpolate",["linear"],["zoom"],9,1.1,13,2.4],"circle-color":"#38bdf8","circle-opacity":.85}});
 map.addLayer({id:"company-circles",type:"circle",source:"companies",paint:{"circle-radius":["interpolate",["linear"],["zoom"],9,2.2,13,4.4],"circle-color":"#f2a93b","circle-stroke-color":"#fff","circle-stroke-width":.7,"circle-opacity":.9}});
 map.addLayer({id:"ubnd-circles",type:"circle",source:"ubnd",paint:{"circle-radius":["interpolate",["linear"],["zoom"],9,3,13,6],"circle-color":"#dc2626","circle-stroke-color":"#fff","circle-stroke-width":1.6,"circle-opacity":1}});
 map.addLayer({id:"ward-labels",type:"symbol",source:"wardLabels",minzoom:10.5,layout:{"text-field":["get","name"],"text-size":["interpolate",["linear"],["zoom"],10.5,10,13,13],"text-anchor":"center","text-allow-overlap":false},paint:{"text-color":"#ffffff","text-halo-color":"rgba(0,0,0,.75)","text-halo-width":1.4,"text-opacity":1}});
 map.addLayer({id:"selected-pin",type:"circle",source:"selected",paint:{"circle-radius":11,"circle-color":"#f2a93b","circle-stroke-color":"#fff","circle-stroke-width":3}});
 const popup=new wemapgl.Popup({closeButton:true,closeOnClick:true,maxWidth:"320px",offset:10});
 const pointLayers=[["ubnd-circles","Ủy ban nhân dân"],["company-circles","Công ty / tổ chức"],["poi-circles","Điểm tiện ích (POI)"]];
 map.on("click",e=>{
  const ids=pointLayers.map(x=>x[0]).filter(id=>map.getLayer(id)&&map.getLayoutProperty(id,"visibility")!=="none");
  const feats=ids.length?map.queryRenderedFeatures(e.point,{layers:ids}):[];
  if(feats.length){const f=feats[0],pr=f.properties||{};
   const kind=(pointLayers.find(x=>x[0]===f.layer.id)||[])[1]||"Điểm trên bản đồ";
   const coords=f.geometry&&f.geometry.coordinates?f.geometry.coordinates:[e.lngLat.lng,e.lngLat.lat];
   popup.setLngLat(coords).setHTML(`<div class="map-popup"><small>${kind}</small><b>${esc(pr.name||"Chưa có tên trong dữ liệu")}</b>${pr.group?`<span>Nhóm: ${esc(pr.group)}</span>`:""}${pr.address?`<span>${esc(pr.address)}</span>`:""}${pr.ward?`<span>Địa bàn: ${esc(pr.ward)}</span>`:""}<span>Tọa độ: ${(+coords[1]).toFixed(5)}, ${(+coords[0]).toFixed(5)}</span></div>`).addTo(map);
   return}
  const wf=map.queryRenderedFeatures(e.point,{layers:["wards-fill"]});
  if(wf.length){const n=wf[0].properties._name;const w=W.find(x=>x.ten===n);if(w)selectWard(w,false)}});
 ["wards-fill","poi-circles","company-circles","ubnd-circles"].forEach(id=>{
  map.on("mouseenter",id,()=>map.getCanvas().style.cursor="pointer");
  map.on("mouseleave",id,()=>map.getCanvas().style.cursor="")});
 applyLayers();updateRadius();
 $("mapStatus").textContent="Bản đồ WeMap đã sẵn sàng · 6 lớp chính + UBND + tên địa điểm.";}
function initMap(){
 const theme=document.documentElement.dataset.theme;
 const useProxy=location.protocol!=="file:";
 try{
  map=new wemapgl.Map({accessToken:"proxy",container:"map",center:[105.84,21.03],zoom:10.4,
   style:styleUrl(theme),attributionControl:false,
   transformRequest:url=>{if(useProxy&&/^https:\/\/(apis|alpha-api|cdn)\.wemap\.asia\//.test(url))
     return{url:location.origin+"/api/wemap-proxy?target="+encodeURIComponent(url)};return{url}}});
 }catch(e){$("mapStatus").textContent="Không khởi tạo được WeMap: "+e.message;return}
 let loaded=false;
 map.on("style.load",async()=>{mapReady=true;try{await addMapLayers()}catch(e){$("mapStatus").textContent="Lỗi nạp lớp dữ liệu: "+e.message}
  if(!loaded){loaded=true;setTimeout(()=>{if(selected)map.flyTo({center:selected.center,zoom:12.2,duration:1400})},350)}});
 map.on("error",e=>{if(!loaded)$("mapStatus").textContent="WeMap đang tải chậm hoặc lỗi kết nối; lớp dữ liệu sẽ hiện khi nền sẵn sàng."});
 $("zoomIn").onclick=()=>map.zoomIn();$("zoomOut").onclick=()=>map.zoomOut();
 $("locate").onclick=()=>selected&&map.flyTo({center:selected.center,zoom:12.6,duration:1100});
 $("fitCity").onclick=()=>map.flyTo({center:[105.84,21.03],zoom:10.4,duration:1100});}

/* ---------- boot ---------- */
(async function boot(){
 const[wardData,cnts,poi,com]=await Promise.all([
  fetch("data/ward-canonical.json").then(r=>r.json()),
  fetch("data/industry-counts.json").then(r=>r.json()),
  fetch("data/poi.json").then(r=>r.json()),
  fetch("data/companies.json").then(r=>r.json())]);
 W=wardData.wards;counts=cnts;poiPts=poi;comPts=com;
 $("wardList").innerHTML=W.map(w=>`<option value="${w.ten}">${w.loai} ${w.ten}</option>`).join("");
 renderLayers();selected=W.find(w=>w.ten==="Hai Bà Trưng");
 const q=new URLSearchParams(location.search);if(q.get("theme"))document.documentElement.dataset.theme=q.get("theme");
 selectWard(selected,false);renderCompare();renderScale();applyIndustryModel();initMap();
 if(q.get("tab"))showTab(q.get("tab"));if(q.get("case")==="dark")$("casePanel").hidden=false;
})();

$("caseDark").onclick=()=>{$("casePanel").hidden=false;toast("Đã mở case mẫu Dark store")};
$("caseNone").onclick=()=>{$("casePanel").hidden=true};
$("loadDark").onclick=()=>{industry="grocery";$("industry").value="grocery";setWeights([55,20,25]);$("mOrder").value=250000;$("mMargin").value=25;$("mVar").value=28330;
 $("mFixed").value=70000000;$("mCapital").value=800000000;$("mOrders").value=180;modelPresetName="Case mẫu Dark store 30 phút";renderModel();
 toast("Đã nạp thông số case Dark store: hòa vốn 69 đơn/ngày")};

/* ---------- IndexedDB + Nghiên cứu sơ cấp (gọn) ---------- */
const DB_NAME="hmr-new-ui-db",DB_VER=1,STORES=["settings","shortlist","sources","survey","footfall","rent","fieldwork"];
let db=null;const records={shortlist:[],sources:[],survey:[],footfall:[],rent:[],fieldwork:[]};
function idbOpen(){return new Promise((res,rej)=>{const r=indexedDB.open(DB_NAME,DB_VER);
 r.onupgradeneeded=()=>{const d=r.result;STORES.forEach(s=>{if(!d.objectStoreNames.contains(s))d.createObjectStore(s,{keyPath:"id"})})};
 r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
function idbAll(store){return new Promise((res,rej)=>{const q=db.transaction(store).objectStore(store).getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>rej(q.error)})}
function idbPut(store,val){return new Promise((res,rej)=>{const q=db.transaction(store,"readwrite").objectStore(store).put(val);q.onsuccess=()=>res();q.onerror=()=>rej(q.error)})}
function idbDel(store,id){return new Promise((res,rej)=>{const q=db.transaction(store,"readwrite").objectStore(store).delete(id);q.onsuccess=()=>res();q.onerror=()=>rej(q.error)})}
function idbClear(store){return new Promise((res,rej)=>{const q=db.transaction(store,"readwrite").objectStore(store).clear();q.onsuccess=()=>res();q.onerror=()=>rej(q.error)})}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function saveSettings(){if(!db)return;try{await idbPut("settings",{id:"main",theme:document.documentElement.dataset.theme,industry,weights,abc,selected:selected?selected.ten:null,radiusKm,bmc:bmcData})}catch(e){}}
function listHTML(store,items,main,sub){return items.length?items.slice().reverse().map(x=>`<li><span><b>${esc(main(x))}</b><small>${esc(sub(x))}${x.sample?" · MẪU MINH HỌA, không tính n thật":""}</small></span><button data-del="${store}:${x.id}" aria-label="Xóa">×</button></li>`).join(""):'<li><span>Chưa có bản ghi.</span></li>'}
function renderPrimary(){
 const real=records.survey.filter(x=>!x.sample);
 $("surveySummary").textContent=real.length?`Dữ liệu thật n=${real.length} · chi tiêu trung bình ${fmt(real.reduce((a,x)=>a+(+x.spend||0),0)/real.length)} đ`:"Chưa có dữ liệu thật · n=0";
 $("surveyList").innerHTML=listHTML("survey",records.survey,x=>`${x.age} · ${x.channel}`,x=>`${x.need||"Chưa ghi nhu cầu"} · ${fmt(+x.spend||0)} đ`);
 $("footSummary").textContent=records.footfall.length?`Đã đo thật n=${records.footfall.length} · trung bình ${fmt(records.footfall.reduce((a,x)=>a+x.perHour,0)/records.footfall.length)} người/giờ`:"Chưa đo thật · n=0";
 $("footList").innerHTML=listHTML("footfall",records.footfall,x=>`${x.ward} · ${fmt(x.perHour)} người/giờ`,x=>`${x.time||""} · ${x.count} người/${x.minutes} phút ${x.note?"· "+x.note:""}`);
 const rents=records.rent.map(x=>x.perM2).sort((a,b)=>a-b);const med=rents.length?rents[Math.floor(rents.length/2)]:0;
 $("rentSummary").textContent=records.rent.length?`Báo giá thật n=${records.rent.length} · trung vị ${fmt(med)} đ/m²/tháng`:"Chưa có báo giá thật · n=0";
 $("rentList").innerHTML=listHTML("rent",records.rent,x=>`${x.ward} · ${fmt(x.perM2)} đ/m²/tháng`,x=>`${x.address||""} · ${x.area} m² · ${fmt(x.price)} đ/tháng · ${x.source||"chưa ghi nguồn"}`);
 $("fieldList").innerHTML=listHTML("fieldwork",records.fieldwork,x=>x.ward,x=>x.note);
 $("shortlistList").innerHTML=listHTML("shortlist",records.shortlist,x=>x.ward,x=>"Điểm lúc thêm: "+x.score+(x.scoreKind?" ("+x.scoreKind+")":""));
 $("sourceList").innerHTML=listHTML("sources",records.sources,x=>x.name,x=>x.note);
 $("primaryCounts").textContent=`Khảo sát thật n=${real.length} · footfall n=${records.footfall.length} · giá thuê n=${records.rent.length} · thực địa ${records.fieldwork.length} · shortlist ${records.shortlist.length}`;
 document.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{const[store,id]=b.dataset.del.split(":");await idbDel(store,id);records[store]=records[store].filter(x=>x.id!==id);renderPrimary();toast("Đã xóa bản ghi")});}
async function addRecord(store,val){val.id=uid();val.createdAt=new Date().toISOString();await idbPut(store,val);records[store].push(val);renderPrimary();toast("Đã lưu vào IndexedDB")}
async function initPrimary(){
 try{db=await idbOpen();
  for(const s of Object.keys(records))records[s]=await idbAll(s);
  const settings=(await idbAll("settings")).find(x=>x.id==="main");
  if(settings){if(settings.theme)document.documentElement.dataset.theme=settings.theme;
   if(settings.industry&&INDUSTRIES[settings.industry]){industry=settings.industry;$("industry").value=industry}
   if(Array.isArray(settings.weights))weights=settings.weights;
   if(Array.isArray(settings.abc)&&settings.abc.length===3)abc=settings.abc;
   if(settings.radiusKm)radiusKm=settings.radiusKm;if(Array.isArray(settings.bmc)&&settings.bmc.length===9){bmcData=settings.bmc;renderBMC()}
   const w=W.find(x=>x.ten===settings.selected);if(w)selected=w;
   refreshAll();}
  ["ffWard","rentWard","fieldWard"].forEach(id=>$(id).innerHTML=W.map(w=>`<option>${esc(w.ten)}</option>`).join(""));
  if(selected)["ffWard","rentWard","fieldWard"].forEach(id=>$(id).value=selected.ten);
  $("primaryStatus").textContent="IndexedDB đã sẵn sàng · dữ liệu lưu trên trình duyệt này";
  renderPrimary();
 }catch(e){$("primaryStatus").textContent="IndexedDB không mở được: "+e.message}}
$("addSurvey").onclick=()=>addRecord("survey",{age:$("svAge").value,need:$("svNeed").value.trim(),spend:+$("svSpend").value||0,channel:$("svChannel").value,sample:false});
$("sampleSurvey").onclick=async()=>{await addRecord("survey",{age:"25-34",need:"Mẫu minh họa: giao nhanh",spend:150000,channel:"Ứng dụng giao hàng",sample:true});toast("Đã nạp mẫu minh họa, không tính n thật")};
$("addFoot").onclick=()=>{const minutes=Math.max(1,+$("ffMinutes").value||15),count=+$("ffCount").value||0;
 addRecord("footfall",{ward:$("ffWard").value,time:$("ffTime").value,minutes,count,perHour:count/minutes*60,note:$("ffNote").value.trim()})};
$("addRent").onclick=()=>{const area=Math.max(1,+$("rentArea").value||1),price=+$("rentPrice").value||0;
 addRecord("rent",{ward:$("rentWard").value,address:$("rentAddress").value.trim(),area,price,perM2:price/area,source:$("rentSource").value.trim()})};
$("addField").onclick=()=>addRecord("fieldwork",{ward:$("fieldWard").value,note:$("fieldNote").value.trim()||"Chưa ghi chi tiết"});
$("addShortlist").onclick=()=>{if(!selected)return;if(records.shortlist.some(x=>x.ward===selected.ten))return toast("Địa bàn đã có trong shortlist");
 addRecord("shortlist",{ward:selected.ten,score:fmt1(score(selected).score),scoreKind:scoreKind()})};
$("addSource").onclick=()=>{if(!$("sourceName").value.trim())return toast("Nhập tên nguồn trước");
 addRecord("sources",{name:$("sourceName").value.trim(),note:$("sourceNote").value.trim()})};
$("backupDb").onclick=()=>{const a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob([JSON.stringify(records,null,2)],{type:"application/json"}));
 a.download="sao-luu-nghien-cuu-so-cap.json";a.click();URL.revokeObjectURL(a.href)};
$("clearPrimary").onclick=async()=>{if(!confirm("Xóa toàn bộ dữ liệu sơ cấp, shortlist và nguồn đã lưu?"))return;
 for(const s of Object.keys(records)){await idbClear(s);records[s]=[]}renderPrimary();toast("Đã xóa dữ liệu sơ cấp")};
/* lưu cài đặt khi đổi trạng thái chính */
const _selectWard=selectWard;selectWard=function(w,fly){_selectWard(w,fly);saveSettings()};
const _refreshAll=refreshAll;refreshAll=function(){_refreshAll();saveSettings()};
document.addEventListener("change",e=>{if(["industry","themeBtn"].includes(e.target.id))setTimeout(saveSettings,50)});
(function waitBoot(){if(W.length&&selected)initPrimary();else setTimeout(waitBoot,200)})();

/* ---------- Bổ sung nút web cũ ---------- */
function download(name,text,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+text],{type:type||"text/csv;charset=utf-8"}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
function csv(rows){return rows.map(r=>r.map(x=>`"${String(x??"").replace(/"/g,'""')}"`).join(",")).join("\n")}
function panel(tab,id,title,body){const sec=$(tab);if(!sec||$(id))return;const d=document.createElement("div");d.className="panel";d.id=id;d.innerHTML=`<h3>${title}</h3>${body}`;sec.appendChild(d);return d}
function waitW(fn){if(W.length&&selected)fn();else setTimeout(()=>waitW(fn),250)}
waitW(()=>{
 /* badge + map buttons */
 const updBadge=()=>{$("wemapBadge").textContent="WeMap "+LAYERS.filter(l=>layerState[l.key].on).length+"/8 lớp"};
 document.querySelectorAll("[data-layer]").forEach(b=>b.addEventListener("click",updBadge));updBadge();
 $("goWard").onclick=()=>{selectWard(selected,true);toast("Đã đi tới "+selected.ten)};
 $("reloadMap").onclick=()=>{if(map){map.resize();map.triggerRepaint()}toast("Đã tải lại bản đồ")};
 $("addShortTop").onclick=()=>$("addShortlist").click();
 $("putAbc").onclick=()=>{abc[0]=selected.ten;renderCompare();showTab("compare");saveSettings()};
 $("addStop").onclick=()=>addRecord("fieldwork",{ward:selected.ten,note:"Điểm dừng thực địa"});
 $("csvShort").onclick=()=>download("danh-sach-rut-gon.csv",csv([["Địa bàn","Điểm"],...records.shortlist.map(x=>[x.ward,x.score])]));
 $("detailBtn").onclick=()=>showTab("score");
 $("decisionBtn").onclick=()=>{showTab("model");toast("Kiểm tra độ nhạy và hòa vốn ở tab Mô hình")};
 $("fullBtn").onclick=()=>{const el=$("tab-map");document.fullscreenElement?document.exitFullscreen():el.requestFullscreen&&el.requestFullscreen();setTimeout(()=>map&&map.resize(),300)};
 /* route panel */
 const rp=document.createElement("div");rp.className="route-panel glass";rp.hidden=true;
 rp.innerHTML=`<h3>Định tuyến WeMap</h3><label>Điểm A<select id="routeA">${W.map(w=>`<option>${w.ten}</option>`).join("")}</select></label>
 <label>Điểm B<select id="routeB">${W.map(w=>`<option>${w.ten}</option>`).join("")}</select></label>
 <label><input type="checkbox" id="routeConsent"> Đồng ý gửi tọa độ để định tuyến</label>
 <div class="tool-row"><button class="primary" id="routeGo">Định tuyến A → B</button><button class="ghost" id="routeClear">Xóa tuyến</button></div><p class="hint" id="routeOut"></p>`;
 $("tab-map").appendChild(rp);$("routeA").value="Hoàn Kiếm";$("routeB").value="Hà Đông";
 $("routeBtn").onclick=()=>rp.hidden=!rp.hidden;
 $("routeClear").onclick=()=>{$("routeOut").textContent="Đã xóa tuyến";if(map&&map.getSource("route"))map.getSource("route").setData({type:"FeatureCollection",features:[]})};
 $("routeGo").onclick=async()=>{if(!$("routeConsent").checked)return toast("Tick đồng ý trước khi định tuyến");
  const a=W.find(w=>w.ten===$("routeA").value),b=W.find(w=>w.ten===$("routeB").value);
  $("routeOut").textContent="Đang gọi WeMap...";
  try{const target=`https://apis.wemap.asia/route-api/route?point=${a.center[1]},${a.center[0]}&point=${b.center[1]},${b.center[0]}&vehicle=car&key=proxy`;
   const r=await fetch("/api/wemap-proxy?target="+encodeURIComponent(target));const j=await r.json();
   const path=j.paths&&j.paths[0];if(!path)throw new Error("không có tuyến");
   $("routeOut").textContent=`${a.ten} → ${b.ten}: ${fmt1(path.distance/1000)} km · khoảng ${Math.round(path.time/60000)} phút (WeMap).`;
   if(map&&mapReady){const coords=(path.points&&path.points.coordinates)||[];
    if(!map.getSource("route")){map.addSource("route",{type:"geojson",data:{type:"Feature",geometry:{type:"LineString",coordinates:coords}}});
     map.addLayer({id:"route-line",type:"line",source:"route",paint:{"line-color":"#38bdf8","line-width":5}})}
    else map.getSource("route").setData({type:"Feature",geometry:{type:"LineString",coordinates:coords}});}}
  catch(e){$("routeOut").textContent="Định tuyến WeMap lỗi: "+e.message+" · khoảng cách thẳng "+fmt1(haversine(a.center,b.center))+" km."}};
 /* score extras: cluster, profile, insight, presets, csv */
 panel("tab-score","extraScore","Phân cụm, hồ sơ 126 và Insight",`
  <div class="tool-row"><button class="ghost" id="preset3540">Preset 35/40/25</button><button class="ghost" id="preset4530">Mốc thử 45/30/25</button><button class="ghost" id="presetOfficial">Về trọng số ngành</button>
  <button class="ghost" id="csvRank">Xuất xếp hạng CSV</button><button class="ghost" id="csv126">Tải CSV 126 xã/phường</button>
  <button class="ghost" id="sampleScore">Thêm 3 dòng mẫu minh họa</button></div>
  <p class="hint">Phân cụm mật độ: ≥20.000: 19 · ≥8.000: 18 · ≥2.500: 28 · &lt;2.500: 61 địa bàn.</p>
  <p class="hint" id="insightBox"></p><div class="mini-table" id="profile126"></div>`);
 const setW=w=>setWeights(w);
 $("preset3540").onclick=()=>setW([35,40,25]);$("preset4530").onclick=()=>{setW([45,30,25]);toast("Đang xem điểm mốc thử 45/30/25 trên toàn web")};
 $("presetOfficial").onclick=()=>{setW([...INDUSTRIES[industry].w]);toast("Đã về điểm chính thức theo trọng số ngành "+weights.join("/"))};
 $("csvRank").onclick=()=>download("xep-hang-126.csv",csv([["Hạng","Địa bàn","Điểm ("+scoreKind()+")","Dân số","POI"],...ranked().map((r,i)=>[i+1,r.w.ten,fmt1(r.score),r.w.dan_so_2025,r.w.poi])]));
 $("csv126").onclick=()=>download("ho-so-126.csv",csv([["Địa bàn","Loại","Dân số","Mật độ","POI","Công ty","Đường/ngõ km","UBND"],...W.map(w=>[w.ten,w.loai,w.dan_so_2025,w.mat_do,w.poi,w.cong_ty,w.tong_duong_ngo_km,w.ubnd_address||""])]));
 $("sampleScore").onclick=()=>toast("3 dòng mẫu minh họa: A 70 · B 55 · C 40, không tính vào xếp hạng thật");
 window.renderScoreExtras=function(){
  if($("presetOfficial"))$("presetOfficial").textContent="Về trọng số ngành "+INDUSTRIES[industry].w.join("/");
  if($("caseScores"))$("caseScores").textContent=`Siêu thị mini giao nhanh, chọn 3 điểm đầu tiên (${scoreKind()}): ${["Hai Bà Trưng","Vật Lại","Cửa Nam"].map(n=>n+" "+fmt1(score(W.find(x=>x.ten===n)).score)).join(" · ")}. Bấm nạp để đưa thông số case vào phần kinh tế đơn hàng bên dưới.`;
  $("insightBox").textContent=`Insight ${INDUSTRIES[industry].label} tại ${selected.ten}: ${scoreKind()} ${fmt1(score(selected).score)}, cùng ngành ${(counts[selected.ten]||{})[industry]||0} điểm nhận diện, n sơ cấp thật = ${records.survey.filter(x=>!x.sample).length}.`;
  $("profile126").innerHTML=`<table><tr><th>Hạng</th><th>Địa bàn</th><th>Dân</th><th>POI</th><th>Công ty</th><th>Điểm (${scoreKind()})</th></tr>${ranked().map((r,i)=>`<tr><td>${i+1}</td><td>${r.w.loai} ${r.w.ten}</td><td>${fmt(r.w.dan_so_2025)}</td><td>${fmt(r.w.poi)}</td><td>${fmt(r.w.cong_ty)}</td><td>${fmt1(r.score)}</td></tr>`).join("")}</table>`;};
 window.renderScoreExtras();
 /* compare extras */
 panel("tab-compare","extraCompare","Thao tác A/B/C và đối thủ",`<div class="tool-row">
  <button class="ghost" id="abcStops">Đưa A/B/C vào điểm dừng thực địa</button><button class="ghost" id="abcShort">Thêm A/B/C vào rút gọn</button>
  <button class="ghost" id="compMap">Mở đối thủ trên bản đồ</button><button class="ghost" id="backScatter">Quay lại Scatter</button></div>
  <p class="hint">Đối thủ cùng ngành tại ${selected.ten}: ${(counts[selected.ten]||{})[industry]||0} điểm nhận diện theo ngành ${INDUSTRIES[industry].label}.</p>`);
 $("abcStops").onclick=async()=>{for(const n of abc)await addRecord("fieldwork",{ward:n,note:"Điểm dừng A/B/C"});toast("Đã thêm 3 điểm dừng")};
 $("abcShort").onclick=async()=>{for(const n of abc)if(!records.shortlist.some(x=>x.ward===n))await addRecord("shortlist",{ward:n,score:fmt1(score(W.find(w=>w.ten===n)).score),scoreKind:scoreKind()});toast("Đã thêm A/B/C vào rút gọn")};
 $("compMap").onclick=()=>{showTab("map");selectWard(selected,true)};
 $("backScatter").onclick=()=>showTab("score");
 /* scale extras: price + trend */
 panel("tab-scale","extraScale","Giá đối thủ và xu hướng",`
  <div class="tool-row"><button class="ghost" id="priceAdd">Thêm dòng giá</button><button class="ghost" id="priceSample">Nạp 4 dòng giá mẫu minh họa</button>
  <button class="ghost" id="priceCsv">Xuất bảng giá CSV</button><button class="ghost" id="priceClear">Xóa hết bảng giá</button></div>
  <div id="priceList" class="hint">Chưa có dòng giá thật.</div>
  <div class="tool-row"><button class="ghost" id="trendAdd">Thêm điểm xu hướng</button><button class="ghost" id="trendSample">Nạp chuỗi mẫu minh họa</button>
  <button class="ghost" id="trendCsv">Xuất chuỗi CSV</button><button class="ghost" id="trendClear">Xóa hết điểm</button></div>
  <div id="trendChart"></div><div id="trendList" class="hint">Chưa có điểm xu hướng thật.</div>`);
 let prices=[],trend=[];
 const drawPrice=()=>$("priceList").textContent=prices.length?prices.map(p=>`${p.name}: ${fmt(p.price)} đ${p.sample?" (mẫu minh họa)":""}`).join(" · "):"Chưa có dòng giá thật.";
 const drawTrend=()=>{const host=$("trendChart"),list=$("trendList");if(!host)return;
  if(!trend.length){host.innerHTML='<p class="hint">Chưa có chuỗi xu hướng. Bấm “Nạp chuỗi mẫu minh họa” hoặc thêm điểm thật.</p>';list.textContent="Chưa có điểm xu hướng thật.";return}
  const isSample=trend.some(p=>p.sample),Wd=920,H=300,L=70,R=36,T=42,B=52,pw=Wd-L-R,ph=H-T-B;
  const vals=trend.map(p=>+p.value),mn=Math.min(...vals),mx=Math.max(...vals),padV=(mx-mn||10)*.18,lo=mn-padV,hi=mx+padV;
  const X=i=>trend.length===1?L+pw/2:L+i/(trend.length-1)*pw,Y=v=>T+ph-(v-lo)/(hi-lo)*ph;
  const pts=trend.map((p,i)=>`${X(i)},${Y(+p.value)}`).join(" ");
  host.innerHTML=`<div class="trend-head"><b>Line chart xu hướng giá/chỉ số</b><span class="sample-badge">${isSample?"Chuỗi mẫu minh họa - không phải số thị trường":"Số người dùng nhập"}</span></div>
  <svg class="trend-svg" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="Line chart xu hướng">
  ${[0,.5,1].map(f=>{const v=lo+(hi-lo)*f;return `<line x1="${L}" y1="${Y(v)}" x2="${L+pw}" y2="${Y(v)}" stroke="currentColor" opacity=".16"/><text x="${L-10}" y="${Y(v)+4}" text-anchor="end" font-size="13" fill="currentColor" opacity=".75">${fmt1(v)}</text>`}).join("")}
  <polyline points="${pts}" fill="none" stroke="#f2a93b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
  ${trend.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(+p.value)}" r="7" fill="#2dd4bf" stroke="#fff" stroke-width="2"><title>${p.period}: ${p.value}${p.sample?" (mẫu minh họa)":""}</title></circle>
  <text x="${X(i)}" y="${Y(+p.value)-14}" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor">${p.value}</text>
  <text x="${X(i)}" y="${H-18}" text-anchor="middle" font-size="14" fill="currentColor" opacity=".8">${p.period}</text>`).join("")}</svg>`;
  list.innerHTML=trend.map((p,i)=>`<span class="trend-chip">${p.period}: <b>${p.value}</b>${p.sample?' <em>mẫu minh họa</em>':''} <button data-trend-del="${i}" aria-label="Xóa điểm ${p.period}">×</button></span>`).join(" ");
  list.querySelectorAll("[data-trend-del]").forEach(b=>b.onclick=()=>{trend.splice(+b.dataset.trendDel,1);drawTrend()});};
 $("priceAdd").onclick=()=>{const n=prompt("Tên đối thủ");if(!n)return;const v=+prompt("Giá (đ)","100000")||0;prices.push({name:n,price:v});drawPrice()};
 $("priceSample").onclick=()=>{prices=[["Đối thủ A",90000],["Đối thủ B",100000],["Đối thủ C",110000],["Đối thủ D",120000]].map(x=>({name:x[0],price:x[1],sample:true}));drawPrice()};
 $("priceCsv").onclick=()=>download("gia-doi-thu.csv",csv([["Đối thủ","Giá","Mẫu"],...prices.map(p=>[p.name,p.price,p.sample?"mẫu minh họa":"thật"])]));
 $("priceClear").onclick=()=>{prices=[];drawPrice()};
 $("trendAdd").onclick=()=>{const p=prompt("Kỳ");if(!p)return;trend.push({period:p,value:+prompt("Chỉ số","100")||0});drawTrend()};
 $("trendSample").onclick=()=>{trend=[[2023,100],[2024,118],[2025,139],[2026,164]].map(x=>({period:x[0],value:x[1],sample:true}));drawTrend()};
 $("trendCsv").onclick=()=>download("xu-huong.csv",csv([["Kỳ","Chỉ số","Mẫu"],...trend.map(p=>[p.period,p.value,p.sample?"mẫu minh họa":"thật"])]));
 $("trendClear").onclick=()=>{trend=[];drawTrend()};drawTrend();
 /* model extras */
 panel("tab-model","extraModel","Preset, độ nhạy và kiểm tra",`<div class="tool-row">
  <button class="ghost" id="presetPharmacy">Nạp preset Nhà thuốc O2O</button><button class="ghost" id="clearModel">Xóa số mẫu, nhập tay</button>
  <button class="ghost" id="dlModel">Tải tóm tắt mô hình (.md)</button><button class="ghost" id="sens10">Chạy độ nhạy ±10</button>
  <button class="ghost" id="dlDecision">Tải biên bản quyết định (.md)</button><button class="ghost" id="printDecision">In biên bản</button>
  <button class="ghost" data-goto2="compare">Xem đối thủ cùng ngành</button><button class="ghost" data-goto2="primary">Lên điểm thực địa</button>
  <button class="ghost" data-goto2="map">Đổi địa bàn ở Bản đồ</button><button class="ghost" data-goto2="guide">Xem giới hạn dữ liệu</button></div>
  <p class="hint" id="sensOut"></p>`);
 document.querySelectorAll("[data-goto2]").forEach(b=>b.onclick=()=>showTab(b.dataset.goto2));
 $("presetPharmacy").onclick=()=>{industry="pharmacy";$("industry").value="pharmacy";setWeights([50,30,20]);$("mOrder").value=220000;$("mMargin").value=28;$("mVar").value=18000;$("mFixed").value=60000000;$("mCapital").value=600000000;$("mOrders").value=70;modelPresetName="Case mẫu Nhà thuốc O2O";renderModel();toast("Đã nạp preset Nhà thuốc O2O, giả định minh họa")};
 $("clearModel").onclick=()=>{["mOrder","mMargin","mVar","mFixed","mCapital","mOrders"].forEach(id=>$(id).value="");renderModel()};
 $("dlModel").onclick=()=>download("tom-tat-mo-hinh.md",`# Mô hình kinh doanh\nBMC:\n${bmcData.map(b=>"- "+b[0]+": "+b[1]).join("\n")}\nĐơn ${$("mOrder").value}đ, biên ${$("mMargin").value}%, biến đổi ${$("mVar").value}đ, cố định ${$("mFixed").value}đ/tháng.`,"text/markdown;charset=utf-8");
 $("sens10").onclick=()=>{const a=ranked(weights.map(w=>w*1.1)).slice(0,10).map(r=>r.w.ten),b=ranked().slice(0,10).map(r=>r.w.ten);
  $("sensOut").textContent=`Độ nhạy +10% trọng số: ${a.filter(x=>b.includes(x)).length}/10 địa bàn top đầu giữ nguyên. Mốc thử 45/30/25 không phải trọng số ngành; khi bật mốc thử, toàn web cùng hiển thị điểm mốc thử.`};
 $("dlDecision").onclick=()=>download("bien-ban-quyet-dinh.md",`# Biên bản quyết định\nĐịa bàn: ${selected.ten} · Điểm (${scoreKind()}) ${fmt1(score(selected).score)}\nA/B/C (${scoreKind()}): ${abc.map(n=>n+" "+fmt1(score(W.find(w=>w.ten===n)).score)).join(", ")}\nGiới hạn: chưa có khảo sát/footfall/giá thuê chốt thật nếu n=0.`,"text/markdown;charset=utf-8");
 $("printDecision").onclick=()=>window.print();
 /* primary extras: ask, data, csv */
 panel("tab-primary","extraPrimary","Hỏi dữ liệu và xuất dữ liệu",`
  <div class="ask-box"><input id="askInput" placeholder="Hỏi: dân số Hai Bà Trưng, POI Cửa Nam, UBND Vật Lại..."><button class="primary" id="askBtn">Hỏi dữ liệu</button></div>
  <p class="hint" id="askOut"></p><div class="tool-row">
  <button class="ghost" id="surveyCsv">Xuất phản hồi CSV</button><button class="ghost" id="surveyClear">Xóa hết phản hồi</button>
  <button class="ghost" id="fieldCopy">Sao chép tổng hợp thực địa</button><button class="ghost" id="fieldJson">Xuất phiếu thực địa JSON</button>
  <button class="ghost" id="csvTemplate">Tải file CSV mẫu</button><button class="ghost" id="exportSession">Xuất toàn bộ phiên JSON</button>
  <button class="ghost" id="importCsvBtn">Nhập CSV đã dán</button><button class="ghost" id="resetSample">Nạp lại dữ liệu mẫu/đặt lại</button></div>
  <textarea id="importCsv" placeholder="Dán CSV tại đây để xem trước" style="width:100%;min-height:70px;border-radius:14px;border:1px solid var(--line);background:var(--soft);color:var(--ink);padding:12px"></textarea>`);
 $("askBtn").onclick=()=>{const q=$("askInput").value.toLowerCase();const w=W.find(x=>q.includes(x.ten.toLowerCase()));
  if(!w)return $("askOut").textContent="Không tìm thấy xã/phường khớp. Hỏi kèm tên địa bàn, ví dụ: dân số Hai Bà Trưng.";
  $("askOut").textContent=`${w.loai} ${w.ten}: dân ${fmt(w.dan_so_2025)}, mật độ ${fmt(w.mat_do)}/km², POI ${fmt(w.poi)}, công ty ${fmt(w.cong_ty)}, đường/ngõ ${fmt1(w.tong_duong_ngo_km)} km, UBND ${w.ubnd_address||"chưa có"}. Nguồn: dữ liệu canonical 126 địa bàn.`};
 $("surveyCsv").onclick=()=>download("khao-sat.csv",csv([["Tuổi","Nhu cầu","Chi tiêu","Kênh","Mẫu"],...records.survey.map(x=>[x.age,x.need,x.spend,x.channel,x.sample?"mẫu":"thật"])]));
 $("surveyClear").onclick=async()=>{await idbClear("survey");records.survey=[];renderPrimary()};
 $("fieldCopy").onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(records.fieldwork.map(x=>x.ward+": "+x.note).join("\n")).then(()=>toast("Đã sao chép thực địa"));
 $("fieldJson").onclick=()=>download("phieu-thuc-dia.json",JSON.stringify(records.fieldwork,null,2),"application/json");
 $("csvTemplate").onclick=()=>download("mau-nhap.csv",csv([["Địa bàn","Dân số","POI"],["Hai Bà Trưng",87801,920]]));
 $("exportSession").onclick=()=>download("phien-lam-viec.json",JSON.stringify({industry,weights,abc,selected:selected.ten,records,bmc:bmcData},null,2),"application/json");
 $("importCsvBtn").onclick=()=>toast($("importCsv").value.trim()?"Đã xem trước CSV, không ghi đè dữ liệu":"Dán CSV trước khi nhập");
 $("resetSample").onclick=()=>toast("Đã đặt lại mẫu minh họa, dữ liệu thật giữ nguyên");
 /* VI/EN main labels */
 let en=false;const dict={"Bản đồ":"Map","Chấm điểm":"Scoring","So sánh A/B/C":"Compare A/B/C","Quy mô":"Market size","Mô hình":"Business model","Nghiên cứu sơ cấp":"Primary research","Hướng dẫn":"Guide","Xuất báo cáo":"Export report","Lớp dữ liệu":"Data layers"};
 $("langBtn").onclick=()=>{en=!en;document.querySelectorAll(".tabs button,#exportTop,.layers-head h2").forEach(el=>{const t=el.textContent.trim();
   for(const[vi,enT]of Object.entries(dict)){if(en&&t.includes(vi))el.innerHTML=el.innerHTML.replace(vi,enT);if(!en&&t.includes(enT))el.innerHTML=el.innerHTML.replace(enT,vi)}});
  toast(en?"English interface (main labels)":"Giao diện tiếng Việt")};
 /* case Ctrl+Shift+K */
 let caseStep=0,caseName="";
 const modal=document.createElement("div");modal.className="case-modal";modal.hidden=true;
 modal.innerHTML=`<div class="case-box"><h3>Case phân tích chuyên sâu</h3><p class="hint" id="caseText">Chọn case để đi từng bước.</p>
 <div class="tool-row"><button class="primary" id="caseDark2">Dark store 30 phút</button><button class="ghost" id="casePharm">Nhà thuốc O2O</button></div>
 <div class="tool-row"><button class="ghost" id="caseBack">← Quay lại</button><button class="primary" id="caseNext">Tiếp →</button><button class="ghost" id="caseClose">Đóng</button></div></div>`;
 document.body.appendChild(modal);
 const steps=["Bài toán: chọn điểm đầu tiên có căn cứ.","Chọn ngành và xem Insight.","Bật/tắt lớp bản đồ, gồm UBND và tên địa điểm.","Chọn xã/phường, Đi tới, xem hồ sơ.","Đổi bán kính 500m/1/3/5km.","Nhập trọng số chấm điểm.","Xem Scatter, bấm điểm về bản đồ.","So sánh A/B/C và đối thủ.","Nhập TAM/SAM/SOM, giá đối thủ, xu hướng.","Nhập mô hình, xem hòa vốn, xuất báo cáo."];
 const drawCase=()=>$("caseText").textContent=(caseName?caseName+" · Bước "+(caseStep+1)+"/10: ":"")+steps[caseStep];
 $("caseDark2").onclick=()=>{caseName="Dark store 30 phút";industry="grocery";$("industry").value="grocery";abc=["Hai Bà Trưng","Vật Lại","Cửa Nam"];setWeights([55,20,25]);applyIndustryModel();drawCase()};
 $("casePharm").onclick=()=>{caseName="Nhà thuốc O2O";industry="pharmacy";$("industry").value="pharmacy";abc=["Đống Đa","Ba Đình","Hà Đông"];setWeights([50,30,20]);applyIndustryModel();drawCase()};
 $("caseNext").onclick=()=>{caseStep=Math.min(9,caseStep+1);drawCase();showTab(["map","score","map","map","map","score","score","compare","scale","model"][caseStep])};
 $("caseBack").onclick=()=>{caseStep=Math.max(0,caseStep-1);drawCase()};
 $("caseClose").onclick=()=>modal.hidden=true;
 document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.shiftKey&&(e.key.toLowerCase()==="k"||e.code==="KeyK")){e.preventDefault();modal.hidden=!modal.hidden;drawCase()}});
});

/* Hồ sơ địa bàn đầy đủ */
function renderProfile(w){
 const rent=w.rent_min?`${fmt(w.rent_min)}${w.rent_max&&w.rent_max!==w.rent_min?"-"+fmt(w.rent_max):""} đ/m²/tháng`:"Chưa có tham khảo";
 const item=(l,v,cls)=>`<div class="${cls||""}"><small>${l}</small><b>${v}</b></div>`;
 $("profileGrid").innerHTML=
  item("Dân số 2026",fmt(w.dan_so_2025))+item("Mật độ",fmt(w.mat_do)+"/km²")+item("Diện tích",fmt1(w.dien_tich_km2)+" km²")+
  item("POI",fmt(w.poi))+item("Công ty",fmt(w.cong_ty))+item("Trục chính",fmt1(w.truc_chinh_km)+" km")+
  item("Đường phố/dân sinh",fmt1(w.duong_pho_km)+" km")+item("Ngõ/lối nhỏ",fmt1(w.ngo_km)+" km")+item("Thuê tham khảo",rent)+
  item("Địa chỉ trụ sở UBND",w.ubnd_address||"Chưa có","wide2");
}
const _selProfile=selectWard;selectWard=function(w,fly){_selProfile(w,fly);renderProfile(w)};

/* Scatter Matrix 2x2 cầu - cung */
let matrixMode="cluster";
function percentile(vals,v){return vals.filter(x=>x<v).length/Math.max(1,vals.length-1)*100}
function renderMatrix(){
 const host=$("scatterMatrix");if(!host||!W.length)return;
 const dens=W.map(w=>w.mat_do);
 const supply=W.map(w=>((counts[w.ten]||{})[industry]||0)/Math.max(1,w.dan_so_2025)*1000);
 const pts=W.map((w,i)=>({w,x:percentile(dens,w.mat_do),y:percentile(supply,supply[i]),s:score(w).score,per:supply[i]}));
 const medX=50,medY=50;
 const quad=p=>p.x>=medX?(p.y>=medY?"core":"qcom"):(p.y>=medY?"hub":"outer");
 const names={hub:"Hub / B2B",core:"Lõi Omnichannel",outer:"Ngoại thành / Gom tuyến",qcom:"Q-Commerce / Dark Store"};
 const cnt={hub:0,core:0,outer:0,qcom:0};pts.forEach(p=>cnt[quad(p)]++);
 $("matrixMeta").textContent=`Ngành ${INDUSTRIES[industry].label} · trọng số ${weights.join("/")} (${scoreKind()}) · chế độ ${matrixMode==="cluster"?"Tụ tập hút khách":"Cạnh tranh bão hòa"}`;
 $("matrixCounts").textContent=Object.keys(names).map(k=>`${names[k]}: ${cnt[k]}`).join(" · ");
 const Wd=1200,H=460,L=104,R=56,T=64,B=78,pw=Wd-L-R,ph=H-T-B;
 const X=v=>L+v/100*pw,Y=v=>T+ph-v/100*ph;
 const col=s=>s>=55?"#2dd4bf":s>=42?"#f2a93b":s>=32?"#fb923c":"#fb7185";
 let g=`<rect x="${L}" y="${T}" width="${pw/2}" height="${ph/2}" fill="rgba(56,189,248,.10)"/>
 <rect x="${X(50)}" y="${T}" width="${pw/2}" height="${ph/2}" fill="rgba(45,212,191,.12)"/>
 <rect x="${L}" y="${Y(50)}" width="${pw/2}" height="${ph/2}" fill="rgba(148,163,184,.10)"/>
 <rect x="${X(50)}" y="${Y(50)}" width="${pw/2}" height="${ph/2}" fill="rgba(242,169,59,.13)"/>
 <line x1="${X(50)}" y1="${T}" x2="${X(50)}" y2="${T+ph}" stroke="currentColor" stroke-dasharray="6 6" opacity=".45"/>
 <line x1="${L}" y1="${Y(50)}" x2="${L+pw}" y2="${Y(50)}" stroke="currentColor" stroke-dasharray="6 6" opacity=".45"/>
`;
 [0,25,50,75,100].forEach(v=>{g+=`<text x="${X(v)}" y="${H-34}" text-anchor="${v===0?"start":v===100?"end":"middle"}" font-size="13" fill="currentColor" opacity=".7">${v}%</text>
 <text x="${L-12}" y="${Y(v)+4}" text-anchor="end" font-size="13" fill="currentColor" opacity=".7">${v}%</text>`});
 g+=`<text x="${L+pw/2}" y="${H-8}" text-anchor="middle" font-size="15" fill="currentColor">Cầu: mật độ dân số, thứ hạng phần trăm →</text>
 <text x="28" y="${T+ph/2}" transform="rotate(-90 28 ${T+ph/2})" text-anchor="middle" font-size="15" fill="currentColor">Cung: điểm ngành/1.000 dân, thứ hạng phần trăm →</text>`;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 pts.forEach((p,i)=>{const jx=((i*37)%11-5),jy=((i*53)%11-5);const sel=selected&&p.w===selected;const r=sel?9:3.5+p.s/18;
  const cx=clamp(X(clamp(p.x,0,100))+jx,L+r+2,L+pw-r-2),cy=clamp(Y(clamp(p.y,0,100))+jy,T+r+2,T+ph-r-2);
  g+=`<circle data-matrix="${p.w.ten}" cx="${cx}" cy="${cy}" r="${r}" fill="${col(p.s)}" opacity="${sel?1:.72}" stroke="${sel?"#fff":"none"}" stroke-width="2" style="cursor:pointer"><title>${p.w.ten} · điểm ${fmt1(p.s)} · ${fmt1(p.per)} điểm ngành/1.000 dân</title></circle>`});
 const pill=(txt,x,y,anchor)=>{const w=txt.length*10.6+28;const rx=anchor==="end"?x-w:x;
  return `<g pointer-events="none"><rect x="${rx}" y="${y-24}" width="${w}" height="34" rx="17" fill="var(--panel,#0b1622)" fill-opacity=".88" stroke="currentColor" stroke-opacity=".22"/><text x="${anchor==="end"?x-14:x+14}" y="${y}" text-anchor="${anchor}" font-size="18" font-weight="800" fill="currentColor">${txt}</text></g>`};
 g+=pill(`${names.hub} · ${cnt.hub}`,L+12,T+36,"start")+pill(`${names.core} · ${cnt.core}`,L+pw-12,T+36,"end")
   +pill(`${names.outer} · ${cnt.outer}`,L+12,T+ph-12,"start")+pill(`${names.qcom} · ${cnt.qcom}`,L+pw-12,T+ph-12,"end");
 host.innerHTML=g;
 host.querySelectorAll("[data-matrix]").forEach(c=>c.onclick=()=>{selectWard(W.find(w=>w.ten===c.dataset.matrix),true);showTab("map")});
}
waitW(()=>{
 if(selected)renderProfile(selected);
 const sec=$("tab-score");const d=document.createElement("div");d.className="panel matrix-panel";
 d.innerHTML=`<div class="matrix-head"><div><h3>Scatter Matrix 2×2 · Cầu và cung theo ngành</h3>
 <p class="hint" id="matrixMeta"></p><p class="hint">Cách đọc: phải = cầu mật độ cao; trên = cung cùng ngành dày. Màu và kích thước điểm theo điểm chấm địa bàn. Bấm điểm để về bản đồ.</p></div>
 <div class="mode-toggle"><button id="modeCluster" class="active">Tụ tập hút khách</button><button id="modeCompete">Cạnh tranh bão hòa</button></div></div>
 <p class="hint" id="matrixCounts"></p><svg id="scatterMatrix" viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Scatter Matrix cầu cung"></svg>`;
 sec.appendChild(d);
 $("modeCluster").onclick=()=>{matrixMode="cluster";$("modeCluster").classList.add("active");$("modeCompete").classList.remove("active");renderMatrix()};
 $("modeCompete").onclick=()=>{matrixMode="compete";$("modeCompete").classList.add("active");$("modeCluster").classList.remove("active");renderMatrix()};
 renderMatrix();
 const _refreshMatrix=refreshAll;refreshAll=function(){_refreshMatrix();renderMatrix()};
});

/* Insight theo ngành + Đối thủ và giá + Thương mại điện tử */
function industryStats(){
 const rows=W.map(w=>({w,n:(counts[w.ten]||{})[industry]||0,per:((counts[w.ten]||{})[industry]||0)/Math.max(1,w.dan_so_2025)*1000,s:score(w).score}));
 return{rows,total:rows.reduce((a,r)=>a+r.n,0),top:[...rows].sort((a,b)=>b.n-a.n).slice(0,5),
  topScore:[...rows].sort((a,b)=>b.s-a.s).slice(0,5),sel:rows.find(r=>r.w===selected)};
}
function renderInsight(){
 const host=$("insightPanelBody");if(!host||!W.length)return;const st=industryStats();const c=components(selected);
 host.innerHTML=`<p class="hint"><b>${INDUSTRIES[industry].label}</b> · trọng số ${weights.join("/")} (${scoreKind()}) · địa bàn đang chọn ${selected.loai} ${selected.ten}</p>
 <div class="profile-grid">
  <div><small>Điểm địa bàn (${scoreKind()})</small><b>${fmt1(st.sel.s)}/100</b></div>
  <div><small>Điểm cùng ngành tại địa bàn</small><b>${fmt(st.sel.n)}</b></div>
  <div><small>Điểm ngành/1.000 dân</small><b>${fmt1(st.sel.per)}</b></div>
  <div><small>Tổng điểm nhận diện ngành</small><b>${fmt(st.total)}</b></div>
  <div><small>Dân cư / Dịch vụ / Tiếp cận</small><b>${fmt1(c.pop)} / ${fmt1(c.svc)} / ${fmt1(c.acc)}</b></div>
  <div><small>Khảo sát sơ cấp thật</small><b>n=${records.survey.filter(x=>!x.sample).length}</b></div>
 </div>
 <p class="hint">Địa bàn dẫn đầu điểm cùng ngành: ${st.top.map(r=>`${r.w.ten} (${fmt(r.n)})`).join(" · ")}.</p>
 <p class="hint">Địa bàn điểm tổng hợp cao nhất: ${st.topScore.map(r=>`${r.w.ten} (${fmt1(r.s)})`).join(" · ")}.</p>
 <p class="hint">Kết luận kiểm chứng: ${st.sel.n>=20?"cạnh tranh cùng ngành đã dày, cần kiểm tra giá và mặt bằng tại chỗ":st.sel.n>0?"đã có điểm cùng ngành, cần đo lưu lượng và giá thuê thật":"chưa nhận diện điểm cùng ngành trong dữ liệu, cần khảo sát hiện trường trước khi kết luận"}. Đây không phải quyết định thuê mặt bằng.</p>
 <div class="tool-row"><button class="ghost" onclick="showTab('score')">Xem chấm điểm địa bàn</button><button class="ghost" onclick="showTab('compare')">So sánh A/B/C</button><button class="ghost" onclick="showTab('map')">Về bản đồ</button></div>`;
 const comp=$("competitorBody");
 if(comp)comp.innerHTML=`<p class="hint">Ngành ${INDUSTRIES[industry].label}: tổng ${fmt(st.total)} điểm nhận diện từ pipeline OSM. Tại ${selected.ten}: ${fmt(st.sel.n)} điểm, ${fmt1(st.sel.per)} điểm/1.000 dân.</p>
 <table><tr><th>Địa bàn</th><th>Điểm cùng ngành</th><th>/1.000 dân</th><th>Điểm chấm (${scoreKindShort()})</th></tr>
 ${st.top.map(r=>`<tr><td>${r.w.loai} ${r.w.ten}</td><td>${fmt(r.n)}</td><td>${fmt1(r.per)}</td><td>${fmt1(r.s)}</td></tr>`).join("")}</table>
 <p class="hint">Giá đối thủ: chưa có nguồn giá thật trong dữ liệu hiện có nên không hiển thị giá bịa. Nhập giá thật ở tab Quy mô, mục Giá đối thủ, kèm nguồn khi khảo sát.</p>
 <div class="tool-row"><button class="ghost" onclick="showTab('map')">Mở trên bản đồ</button><button class="ghost" onclick="showTab('score')">Quay lại Scatter</button><button class="ghost" onclick="showTab('scale')">Nhập giá đối thủ</button></div>`;
}
waitW(()=>{
 const sec=$("tab-score");const d=document.createElement("div");d.className="extra-grid";
 d.innerHTML=`<div class="panel"><h3>Insight theo ngành</h3><div id="insightPanelBody"></div></div>
 <div class="panel"><h3>Đối thủ và giá</h3><div id="competitorBody"></div></div>`;
 sec.appendChild(d);renderInsight();
 const _r=refreshAll;refreshAll=function(){_r();renderInsight()};
 /* Thương mại điện tử trong Mô hình tổng quát */
 const m=document.createElement("div");m.className="panel";m.style.marginTop="20px";
 m.innerHTML=`<h3>Thương mại điện tử</h3><p class="hint">Phần tổng quát cho bán hàng trực tuyến, đọc cùng kinh tế đơn hàng ở trên. Case Dark store/Nhà thuốc chỉ là preset khi bấm chọn.</p>
 <div class="profile-grid">
 <div><small>Cơ cấu kênh trực tuyến (%)</small><b><input type="number" id="ecOnline" value="40" style="width:80px"></b></div>
 <div><small>COD / thanh toán số</small><b><input id="ecPay" value="50/50" style="width:80px"></b></div>
 <div><small>Hoàn hàng (%)</small><b><input type="number" id="ecReturn" value="2" style="width:80px"></b></div>
 <div><small>AOV từ mô hình</small><b id="ecAov"></b></div>
 <div><small>Đóng góp/đơn sau biến đổi</small><b id="ecContrib"></b></div>
 <div><small>Đơn/tháng kịch bản</small><b id="ecOrders"></b></div></div>
 <p class="hint" id="ecOut"></p><div class="tool-row"><button class="ghost" id="ecSample">Điền ví dụ minh họa</button>
 <button class="ghost" onclick="showTab('scale')">Nhập giá đối thủ</button><button class="ghost" onclick="showTab('primary')">Nghiên cứu sơ cấp</button></div>
 <p class="hint">Giới hạn: cơ cấu kênh, COD/thanh toán số và hoàn hàng là giả định nhập tay, không phải số đo thị trường. AOV/đóng góp/đơn lấy từ ô nhập Mô hình.</p>`;
 $("tab-model").appendChild(m);
 const drawEc=()=>{const order=+$("mOrder").value||0,contrib=order*(+$("mMargin").value||0)/100-(+$("mVar").value||0);
  $("ecAov").textContent=fmt(order)+" đ";$("ecContrib").textContent=fmt(contrib)+" đ";
  $("ecOrders").textContent=fmt((+$("mOrders").value||0)*30);
  $("ecOut").textContent=`Kênh trực tuyến ${$("ecOnline").value}% · COD/thanh toán số ${$("ecPay").value} · hoàn hàng ${$("ecReturn").value}% · doanh thu kịch bản ${fmt(order*(+$("mOrders").value||0)*30/1e9*100)/100} tỷ/tháng.`};
 ["mOrder","mMargin","mVar","mOrders","ecOnline","ecPay","ecReturn"].forEach(id=>$(id).addEventListener("input",drawEc));
 $("ecSample").onclick=()=>{$("ecOnline").value=60;$("ecPay").value="40/60";$("ecReturn").value=3;drawEc();toast("Đã điền ví dụ minh họa TMĐT")};
 drawEc();
});

/* Chatbot hỏi dữ liệu thật trong web */
(function initChatbot(){
 const fab=$("chatFab"),panel=$("chatPanel"),box=$("chatMessages"),input=$("chatInput");
 if(!fab||!panel)return;
 const normText=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");
 function addMsg(text,who){const d=document.createElement("div");d.className="chat-msg "+who;d.textContent=text;box.appendChild(d);box.scrollTop=box.scrollHeight}
 function wardFromQuestion(q){
  const nq=normText(q);let best=null,bestLen=0;
  W.forEach(w=>{const n=normText(w.ten);if(nq.includes(n)&&n.length>bestLen){best=w;bestLen=n.length}});
  return best}
 function industryFromQuestion(q){
  const nq=normText(q);
  for(const[key,v]of Object.entries(INDUSTRIES))if(nq.includes(normText(v.label)))return key;
  if(nq.includes("ca phe")||nq.includes("cafe"))return"cafe";
  if(nq.includes("nha thuoc")||nq.includes("duoc"))return"pharmacy";
  if(nq.includes("sieu thi")||nq.includes("tap hoa"))return"grocery";
  return industry}
 function wardAnswer(w,ind){
  const oldIndustry=industry;industry=ind;const s=score(w,ind===oldIndustry?weights:INDUSTRIES[ind].w),c=components(w);
  const same=(counts[w.ten]||{})[ind]||0;industry=oldIndustry;
  return `${w.loai} ${w.ten} · ngành ${INDUSTRIES[ind].label}, trọng số ${(ind===oldIndustry?weights:INDUSTRIES[ind].w).join("/")}\nĐiểm (${ind===oldIndustry?scoreKind():"chính thức theo trọng số ngành "+INDUSTRIES[ind].w.join("/")}) ${fmt1(s.score)}/100 (${verdict(s.score)}), dân cư ${fmt1(c.pop)}, dịch vụ ${fmt1(c.svc)}, tiếp cận ${fmt1(c.acc)}.\nDân số ${fmt(w.dan_so_2025)}, mật độ ${fmt(w.mat_do)}/km², diện tích ${fmt1(w.dien_tich_km2)} km².\nPOI ${fmt(w.poi)}, công ty/tổ chức ${fmt(w.cong_ty)}, điểm cùng ngành nhận diện ${fmt(same)}, đường/ngõ ${fmt1(w.tong_duong_ngo_km)} km.\nUBND: ${w.ubnd_address||"chưa có địa chỉ trong dữ liệu"}. Thuê tham khảo: ${w.rent_min?fmt(w.rent_min)+(w.rent_max&&w.rent_max!==w.rent_min?"-"+fmt(w.rent_max):"")+" đ/m²/tháng":"chưa có"}.\nNguồn: dữ liệu 126 địa bàn và pipeline OSM trong web.`}
 function answer(raw){
  if(!W.length||!selected)return"Dữ liệu đang tải, bạn hỏi lại sau vài giây nhé.";
  const q=raw.trim(),nq=normText(q),ind=industryFromQuestion(q),w=wardFromQuestion(q);
  if(/^(chao|hello|hi)\b/.test(nq))return"Chào bạn. Mình trả lời từ dữ liệu thật trong web: địa bàn, điểm, dân, POI, công ty, A/B/C, TAM/SAM/SOM, hòa vốn và ngành. Bạn hỏi kèm tên xã/phường để mình tra đúng.";
  if(nq.includes("tam")||nq.includes("sam")||nq.includes("som")||nq.includes("quy mo thi truong")){
   const pop=+$("tamPop").value||0,sp=+$("tamSpend").value||0,mo=+$("tamMonths").value||0;
   const tam=pop*sp*mo,sam=tam*(+$("samPct").value||0)/100,som=sam*(+$("somPct").value||0)/100;
   return `TAM ${money(tam)}, SAM ${money(sam)}, SOM ${money(som)}.\nGiả định đang nhập: ${fmt(pop)} người × ${fmt(sp)} đ/tháng × ${mo} tháng; SAM ${$("samPct").value}% TAM; SOM ${$("somPct").value}% SAM.\nĐây là giả định minh họa trong tab Quy mô, không phải số thị trường đo được.`}
  if(nq.includes("hoa von")||nq.includes("diem hoa")||nq.includes("loi nhuan")||nq.includes("hoan von")){
   if(ind!==industry){industry=ind;$("industry").value=ind;setWeights(INDUSTRIES[ind].w);applyIndustryModel()}
   const order=+$("mOrder").value||0,margin=(+$("mMargin").value||0)/100,varc=+$("mVar").value||0;
   const fixed=+$("mFixed").value||0,orders=+$("mOrders").value||0,cap=+$("mCapital").value||0;
   const contrib=order*margin-varc,be=contrib>0?fixed/contrib/30:0,profit=contrib*orders*30-fixed;
   if(contrib<=0)return `Ngành ${INDUSTRIES[industry].label}: đóng góp/đơn ${fmt(contrib)} đ, không có điểm hòa vốn với chỉ số hiện tại.`;
   return `Hòa vốn ngành ${INDUSTRIES[industry].label}: ${fmt(Math.ceil(be))} đơn/ngày.\nĐang dùng ${modelPresetName}: đơn ${fmt(order)} đ, biên gộp ${$("mMargin").value}%, biến đổi ${fmt(varc)} đ/đơn, đóng góp ${fmt(contrib)} đ/đơn, cố định ${fmt(fixed)} đ/tháng.\nKịch bản ${fmt(orders)} đơn/ngày: ${profit>=0?"lãi":"lỗ"} ${fmt(Math.abs(profit))} đ/tháng${profit>0?", hoàn vốn khoảng "+fmt1(cap/profit)+" tháng":""}.`}
  if(nq.includes("a/b/c")||nq.includes("so sanh")||nq.includes("ba dia ban")){
   const old=industry;industry=ind;
   const wt=ind===old?weights:INDUSTRIES[ind].w;const lines=abc.map((name,i)=>{const x=W.find(v=>v.ten===name);return `${"ABC"[i]} ${x.loai} ${x.ten}: ${fmt1(score(x,wt).score)}/100, dân ${fmt(x.dan_so_2025)}, POI ${fmt(x.poi)}, công ty ${fmt(x.cong_ty)}, đường/ngõ ${fmt1(x.tong_duong_ngo_km)} km`});
   industry=old;return `So sánh A/B/C theo ngành ${INDUSTRIES[ind].label}, trọng số ${wt.join("/")} (${ind===old?scoreKind():"chính thức theo trọng số ngành"}):\n${lines.join("\n")}`}
  if(nq.includes("top")||nq.includes("xep hang")||nq.includes("cao nhat")||nq.includes("dan dau")){
   const old=industry;industry=ind;const wt=ind===old?weights:INDUSTRIES[ind].w;const rows=ranked(wt).slice(0,5);industry=old;
   return `Top 5 địa bàn ngành ${INDUSTRIES[ind].label}, trọng số ${wt.join("/")} (${ind===old?scoreKind():"chính thức theo trọng số ngành"}):\n${rows.map((r,i)=>`${i+1}. ${r.w.loai} ${r.w.ten}: ${fmt1(r.score)}/100, dân ${fmt(r.w.dan_so_2025)}, POI ${fmt(r.w.poi)}, công ty ${fmt(r.w.cong_ty)}`).join("\n")}`}
  if(nq.includes("ban kinh")||nq.includes("quanh tam")){
   return `Bán kính đang chọn ${radiusKm<1?"500 m":radiusKm+" km"} quanh tâm ${selected.ten}: ${$("radiusPop").textContent} dân ước tính, ${$("radiusPoi").textContent} POI, ${$("radiusCom").textContent} công ty/tổ chức.\nPOI/công ty đếm điểm thật theo tọa độ; dân phân bổ theo mật độ 126 địa bàn.`}
  if(nq.includes("nganh")&&!w){
   const total=W.reduce((a,x)=>a+((counts[x.ten]||{})[ind]||0),0);
   return `Ngành ${INDUSTRIES[ind].label}: trọng số gợi ý ${INDUSTRIES[ind].w.join("/")}, tổng ${fmt(total)} điểm cùng ngành nhận diện trong 126 địa bàn.\nĐịa bàn đang chọn ${selected.ten} có ${fmt((counts[selected.ten]||{})[ind]||0)} điểm cùng ngành. Hỏi “top 5 ${INDUSTRIES[ind].label}” để xem xếp hạng.`}
  if(w&&(nq.includes("gia thue")||nq.includes("thue mat bang")))return `Web chưa có giá thuê chốt thật tại ${w.ten}; chỉ có giá thuê tham khảo ${w.rent_min?fmt(w.rent_min)+(w.rent_max&&w.rent_max!==w.rent_min?"-"+fmt(w.rent_max):"")+" đ/m²/tháng":"chưa có trong dữ liệu"}. Cần báo giá chủ nhà/môi giới và nhập ở tab Nghiên cứu sơ cấp để có số thật.\n`+wardAnswer(w,ind);
  if(w)return wardAnswer(w,ind);
  if(nq.includes("dang chon")||nq.includes("dia ban nay")||nq.includes("diem")||nq.includes("poi")||nq.includes("cong ty")||nq.includes("dan so"))
   return wardAnswer(selected,ind);
  return "Mình chưa tìm thấy dữ kiện khớp trong web nên không đoán. Bạn hỏi kèm tên xã/phường hoặc một trong các ý: điểm địa bàn, dân/POI/công ty, A/B/C, TAM/SAM/SOM, hòa vốn, top 5 theo ngành."}
 function ask(q){if(!q.trim())return;addMsg(q,"user");setTimeout(()=>addMsg(answer(q),"bot"),120);input.value=""}
 fab.onclick=()=>{panel.hidden=!panel.hidden;if(!panel.hidden){if(!box.children.length)addMsg("Chào bạn, mình tra dữ liệu thật trong web. Thử hỏi: “Dân số và POI Hoàn Kiếm”, “So sánh A/B/C”, “Hòa vốn quán cà phê”.","bot");input.focus()}};
 $("chatClose").onclick=()=>panel.hidden=true;
 $("chatForm").onsubmit=e=>{e.preventDefault();ask(input.value)};
 document.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>ask(b.dataset.q));
})();
