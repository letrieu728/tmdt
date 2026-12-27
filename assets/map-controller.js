/* MapController core91: single owner for WeMap layers, navigation, popup, ward identity/totals and style/tile state. addSource/addLayer/setData are gated on styleLoadedVersion===styleVersion, rechecked after every await; gated work is deferred and replayed, cameraIntent/popup kept. */
(function(){
'use strict';
var VERSION='core112-20261227';
function $(id){return document.getElementById(id)}
function esc(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fmt(n,d){return Number(n||0).toLocaleString('vi-VN',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[\u2010-\u2015]/g,'-').replace(/\s*-\s*/g,'-').replace(/\s+/g,' ').trim()}
function humanCat(v){var s=String(v==null?'':v);var M={'Tòa nhà commercial':'Tòa nhà thương mại','Tòa nhà industrial':'Tòa nhà công nghiệp','Tòa nhà office':'Tòa nhà văn phòng','Văn phòng/tổ chức: government':'Văn phòng/tổ chức: cơ quan nhà nước','Văn phòng/tổ chức: company':'Văn phòng/tổ chức: công ty','Văn phòng/tổ chức: diplomatic':'Văn phòng/tổ chức: ngoại giao','Văn phòng/tổ chức: educational_institution':'Văn phòng/tổ chức: cơ sở giáo dục','Văn phòng/tổ chức: research':'Văn phòng/tổ chức: nghiên cứu','Văn phòng/tổ chức: political_party':'Văn phòng/tổ chức: đảng chính trị','Văn phòng/tổ chức: telecommunication':'Văn phòng/tổ chức: viễn thông','Văn phòng/tổ chức: university':'Văn phòng/tổ chức: đại học','Văn phòng/tổ chức: newspaper':'Văn phòng/tổ chức: báo chí','Văn phòng/tổ chức: association':'Văn phòng/tổ chức: hiệp hội','Văn phòng/tổ chức: energy_supplier':'Văn phòng/tổ chức: nhà cung cấp năng lượng','Văn phòng/tổ chức: publisher':'Văn phòng/tổ chức: xuất bản','Văn phòng/tổ chức: employment_agency':'Văn phòng/tổ chức: việc làm','Văn phòng/tổ chức: it':'Văn phòng/tổ chức: công nghệ thông tin','Văn phòng/tổ chức: coworking':'Văn phòng/tổ chức: làm việc chung','Văn phòng/tổ chức: notary':'Văn phòng/tổ chức: công chứng','Văn phòng/tổ chức: ngo':'Văn phòng/tổ chức: tổ chức phi chính phủ','Văn phòng/tổ chức: security':'Văn phòng/tổ chức: an ninh','Văn phòng/tổ chức: Tổ_chức_phi_chính_phủ':'Văn phòng/tổ chức: tổ chức phi chính phủ','Văn phòng/tổ chức: travel_agent':'Văn phòng/tổ chức: du lịch','Văn phòng/tổ chức: lawyer':'Văn phòng/tổ chức: luật sư','Văn phòng/tổ chức: estate_agent':'Văn phòng/tổ chức: bất động sản','Văn phòng/tổ chức: union':'Văn phòng/tổ chức: công đoàn','Văn phòng/tổ chức: insurance':'Văn phòng/tổ chức: bảo hiểm','Văn phòng/tổ chức: financial':'Văn phòng/tổ chức: tài chính','Văn phòng/tổ chức: consulting':'Văn phòng/tổ chức: tư vấn','Văn phòng/tổ chức: architect':'Văn phòng/tổ chức: kiến trúc sư','Văn phòng/tổ chức: construction_company':'Văn phòng/tổ chức: xây dựng','Văn phòng/tổ chức: property_management':'Văn phòng/tổ chức: quản lý bất động sản','Văn phòng/tổ chức: geodesist':'Văn phòng/tổ chức: đo đạc','Văn phòng/tổ chức: surveyor':'Văn phòng/tổ chức: đo đạc','Văn phòng/tổ chức: water_utility':'Văn phòng/tổ chức: cấp nước','Văn phòng/tổ chức: foundation':'Văn phòng/tổ chức: quỹ','Văn phòng/tổ chức: interior_design':'Văn phòng/tổ chức: thiết kế nội thất','Văn phòng/tổ chức: delivery':'Văn phòng/tổ chức: giao hàng','Văn phòng/tổ chức: guide':'Văn phòng/tổ chức: hướng dẫn viên','Văn phòng/tổ chức: moving_company':'Văn phòng/tổ chức: chuyển nhà','Văn phòng/tổ chức: forestry':'Văn phòng/tổ chức: lâm nghiệp','Văn phòng/tổ chức: advertising_agency':'Văn phòng/tổ chức: quảng cáo','Văn phòng/tổ chức: transport':'Văn phòng/tổ chức: vận tải','Văn phòng/tổ chức: archive':'Văn phòng/tổ chức: lưu trữ','Văn phòng/tổ chức: cooperative':'Văn phòng/tổ chức: hợp tác xã','Sản xuất/thủ công: handicraft':'Sản xuất/thủ công: thủ công mỹ nghệ','Sản xuất/thủ công: electronics_repair':'Sản xuất/thủ công: sửa điện tử','Sản xuất/thủ công: caterer':'Sản xuất/thủ công: nấu ăn theo đơn','Sản xuất/thủ công: tailor':'Sản xuất/thủ công: thợ may','Sản xuất/thủ công: photographer':'Sản xuất/thủ công: nhiếp ảnh','Sản xuất/thủ công: watchmaker':'Sản xuất/thủ công: sửa đồng hồ','Sản xuất/thủ công: dressmaker':'Sản xuất/thủ công: may trang phục','Sản xuất/thủ công: electrician':'Sản xuất/thủ công: thợ điện','Sản xuất/thủ công: metal_construction':'Sản xuất/thủ công: kết cấu kim loại','Sản xuất/thủ công: shoemaker':'Sản xuất/thủ công: đóng giày','Sản xuất/thủ công: car_painter':'Sản xuất/thủ công: sơn ô tô','Sản xuất/thủ công: agricultural_engines':'Sản xuất/thủ công: máy nông nghiệp','Sản xuất/thủ công: tiler':'Sản xuất/thủ công: lát gạch','Sản xuất/thủ công: photographic_laboratory':'Sản xuất/thủ công: phòng lab ảnh','Sản xuất/thủ công: bakery':'Sản xuất/thủ công: làm bánh','Sản xuất/thủ công: builder':'Sản xuất/thủ công: xây dựng','Sản xuất/thủ công: printer':'Sản xuất/thủ công: in ấn','Sản xuất/thủ công: brewery':'Sản xuất/thủ công: nấu bia'};if(M[s])return M[s];return s.replace(/:\s*yes$/i,': chưa phân loại chi tiết').replace(/_/g,' ')}
function tr(t){try{return window.HMRCore&&HMRCore.translate?HMRCore.translate(t):t}catch(e){return t}}
var statusAt=0,mapState={phase:'idle',message:'',styleVersion:0,updatedAt:0},slowTimer=null,basemapLabelStyle=-1,tileReady=false,tileReadyVersion=-1,idleVersion=-1,styleLoadedVersion=-1,darkBasemap=false;
function clearOtherStatus(){['mapNote','layerStatus','taskLayerStatus','wemapGate'].forEach(function(id){var x=$(id);if(x&&(mapState.phase==='ready'||id!=='wemapGate')){if(id!=='wemapGate')x.textContent='';x.hidden=true}})} function tilesLoaded(){var m=map();try{return !!(m&&((m.areTilesLoaded&&m.areTilesLoaded())||(m.loaded&&m.loaded())))}catch(e){return false}} function markTileReady(){if(styleLoadedVersion!==styleVersion&&idleVersion!==styleVersion)return false;if(idleVersion!==styleVersion&&!tilesLoaded())return false;tileReady=true;tileReadyVersion=styleVersion;styleReady=true;clearTimeout(slowTimer);if(!Object.keys(failedLayers).length)showRetry(false);if(!Object.keys(failedLayers).length&&mapState.phase!=='ready')setMapState('ready','Bản đồ WeMap đã sẵn sàng. Bật/tắt từng lớp ở panel; bấm xã/phường, POI hoặc công ty để xem số liệu và nguồn.');else if(mapState.phase==='ready'){status(mapState.message||'Bản đồ WeMap đã sẵn sàng.',true)}return true} function refreshLanguage(){clearTimeout(slowTimer);if(tileReady&&tileReadyVersion===styleVersion){markTileReady()}else status(mapState.message||'Đang tải bản đồ WeMap…',true);document.querySelectorAll('optgroup[data-vi-label]').forEach(function(g){g.label=tr(g.dataset.viLabel)});if(popupState&&popupEl)showPopup(popupState.point,popupState.title,popupState.body)}
function status(t,force){var now=Date.now();if(mapState.phase==='ready'&&!force&&/đang tải|đang chờ|chưa sẵn sàng|loading|waiting/i.test(t))return;if(!force&&now-statusAt<2500&&/sẵn sàng|đã vẽ/i.test(t))return;if(t===mapState.message&&!force){clearOtherStatus();return}statusAt=now;mapState.message=t;mapState.updatedAt=now;var out=tr(t);var e=$('rlStatus');if(e){e.hidden=false;e.textContent=out}var hs=$('wemapTokenStatus');if(hs)hs.textContent=tr(mapState.phase==='ready'?'Bản đồ WeMap sẵn sàng.':mapState.phase==='slow'?'Bản đồ WeMap đang tải chậm.':mapState.phase==='error'?'Bản đồ WeMap đang lỗi.':'Đang tải bản đồ WeMap…');clearOtherStatus();var gate=$('wemapGate');if(gate)gate.hidden=mapState.phase==='ready'||!!map();var host=$('tab-map');if(host)host.dataset.mapState=mapState.phase}
function setMapState(phase,msg,force){mapState.phase=phase;mapState.styleVersion=styleVersion;showRetry(phase==='error'||phase==='slow');if(phase==='ready'){clearTimeout(slowTimer);showRetry(false);var gate=$('wemapGate');if(gate)gate.hidden=true}if(msg)status(msg,force!==false);else clearOtherStatus();var host=$('tab-map');if(host)host.dataset.mapState=phase;return mapState}
function armSlowTileTimer(){clearTimeout(slowTimer);var v=styleVersion;slowTimer=setTimeout(function(){if(v!==styleVersion||mapState.phase==='ready'||mapState.phase==='error')return;if(markTileReady())return;setMapState('slow','Nền WeMap đang tải tile chậm. Lớp dữ liệu và Đi tới xã/phường vẫn dùng được; nếu nền còn trắng, bấm Thử tải lại bản đồ.')},15000)}
function resetTileState(msg){styleVersion++;tileReady=false;tileReadyVersion=-1;styleReady=false;idleVersion=-1;styleLoadedVersion=-1;basemapLabelStyle=-1;clearTimeout(slowTimer);setMapState('loading-style',msg||'Đang đổi kiểu nền WeMap, tile chưa sẵn sàng…');armSlowTileTimer();return styleVersion}
var failedLayers={},cache={},queue=Promise.resolve(),generation=0,styleVersion=0,attached=null,selected=null,popupEl=null,popupState=null,pendingCamera=null,pendingPopup=null,styleEverLoaded=false,center=[105.8542,21.0285],lastGo=null,lastCamera=null,cameraEpoch=0,cameraIntent=null,ensureRun=null,ensureQueued=false,styleReady=false;
function captureCamera(){var m=map();if(!m||!m.getCenter)return null;try{var c=m.getCenter();return{center:[c.lng,c.lat],zoom:m.getZoom(),bearing:m.getBearing?m.getBearing():0,pitch:m.getPitch?m.getPitch():0,gen:generation,epoch:cameraEpoch}}catch(e){return null}}
function restoreCamera(cam){if(!cam||cam.gen!==generation||(cam.epoch!=null&&cam.epoch!==cameraEpoch))return false;var m=map();if(!m)return false;try{var c=m.getCenter(),drift=Math.abs(c.lng-cam.center[0])+Math.abs(c.lat-cam.center[1])+Math.abs(m.getZoom()-cam.zoom);if(drift>0.0005){m.jumpTo({center:cam.center,zoom:cam.zoom,bearing:cam.bearing,pitch:cam.pitch});scheduleLabels();return true}}catch(e){}return false}
function assertCameraIntent(){if(!cameraIntent)return false;var m=map();if(!m)return false;try{var c=m.getCenter(),drift=Math.abs(c.lng-cameraIntent.center[0])+Math.abs(c.lat-cameraIntent.center[1])+Math.abs(m.getZoom()-cameraIntent.zoom);if(drift>0.00005){cameraEpoch++;m.jumpTo({center:cameraIntent.center.slice(),zoom:cameraIntent.zoom,bearing:0,pitch:0});scheduleLabels();return true}}catch(e){}return false}
function enqueueCommand(fn){var result;queue=queue.then(function(){return fn()}).then(function(v){result=v}).catch(function(e){result=false;setMapState('error','Lỗi thao tác bản đồ: '+(e&&e.message)+'. Bấm Thử tải lại bản đồ.')}).then(function(){assertCameraIntent();if(popupState&&!popupEl)restorePopup();return result});return queue}
var lastRadius=0,radiusGeo=null,xGeo=null;var geoCache={},rows={poi:[],company:[],overture:[],companySupplement:[]},filters={poi:'',company:'',companyIndustry:'',overture:'',overtureBizCat:'',overtureConf:0.6,overtureWard:''};var COMPANY_SUPPLEMENT_FILTER='__company_supplement';
function fetchTimeout(url,ms){var c=typeof AbortController!=='undefined'?new AbortController():null,timer=c?setTimeout(function(){c.abort()},ms||15000):null;return fetch(url,c?{signal:c.signal}:undefined).then(function(r){if(timer)clearTimeout(timer);if(!r.ok)throw new Error(url+' '+r.status);return r},function(e){if(timer)clearTimeout(timer);throw e})}
function cached(url,make){if(!cache[url]){cache[url]=make();cache[url].catch(function(){delete cache[url]})}return cache[url]}
function versioned(url){return url.indexOf('data/')===0&&url.indexOf('?')<0?url+'?v='+VERSION:url}
function fetchJson(url){url=versioned(url);return cached(url,function(){return fetchTimeout(url).then(function(r){return r.json()})})}
function fetchText(url){url=versioned(url);return cached(url,function(){return fetchTimeout(url).then(function(r){return r.text()})})}
function fetchGz(url){url=versioned(url);return cached(url,function(){return fetchTimeout(url,20000).then(function(r){return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text()}).then(JSON.parse)})}
function parseCsv(t){t=t.replace(/^\ufeff/,'');var out=[],row=[],cur='',q=false;for(var i=0;i<t.length;i++){var c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){cur+='"';i++}else q=false}else cur+=c}else if(c=='"')q=true;else if(c==','){row.push(cur);cur=''}else if(c=='\n'){row.push(cur);out.push(row);row=[];cur=''}else if(c!='\r')cur+=c}if(cur||row.length){row.push(cur);out.push(row)}var h=out.shift()||[];return out.filter(function(r){return r.length>1}).map(function(r){var o={};h.forEach(function(k,i){o[k]=r[i]});return o})}
var canonicalPromise=null,canonical=[],byNorm={},canonicalTotals=null,canonicalMeta={};
function loadCanonical(){
 if(canonicalPromise)return canonicalPromise;
 canonicalPromise=fetchJson('data/processed/ward-canonical.json?v='+VERSION).then(function(d){
  canonical=d.wards||[];canonicalTotals=d.totals||null;canonicalMeta={version:d.version,source:d.source};byNorm={};canonical.forEach(function(w){byNorm[norm(w.ten)]=w;byNorm[norm(w.loai+' '+w.ten)]=w});
  syncCanonical();return canonical;
 }).catch(function(e){canonicalPromise=null;throw e});
 return canonicalPromise;
}
function loadCanonicalTimeout(ms){
 var p=loadCanonical();
 return Promise.race([p,new Promise(function(_,reject){setTimeout(function(){if(canonicalPromise===p&&!canonical.length)canonicalPromise=null;reject(new Error('canonical timeout >'+(ms||800)+'ms'))},ms||800)})]);
}
function syncCanonical(){
 if(!canonical.length)return;
 if(typeof WARDS126!=='undefined')WARDS126.forEach(function(w){var c=byNorm[norm(w.ten)];if(c)Object.assign(w,{loai:c.loai,dien_tich_km2:c.dien_tich_km2,dan_so_2025:c.dan_so_2025,mat_do:c.mat_do})});
 if(window.state&&Array.isArray(state.areas))state.areas.forEach(function(a){var c=byNorm[norm(a.name)];if(!c)return;Object.assign(a,{type:c.loai,pop:c.dan_so_2025,density:c.mat_do,area:c.dien_tich_km2,poi:c.poi,companies:c.cong_ty,businessLocations:c.dia_diem_kinh_doanh,roadMainKm:c.truc_chinh_km,streets:c.duong_pho_km,alleys:c.ngo_km,identity:c.identity||null,lat:c.center[1],lng:c.center[0],bounds:c.bounds,ubndAddress:c.ubnd_address||a.ubndAddress||'',ubndLat:c.ubnd_lat,ubndLon:c.ubnd_lon,rentMin:c.rent_min,rentMax:c.rent_max,rentCount:c.rent_count||0,rentNote:c.rent_note||'',source:'Dân số mốc hồ sơ sắp xếp, kỳ sử dụng 2026; pipeline Geofabrik/OSM',updated:'24/12/2026'})});
 if(Array.isArray(window.PIPELINE_WARD))window.PIPELINE_WARD=canonical.map(function(c){return{ten:c.ten,truc_chinh_km:c.truc_chinh_km,duong_pho_km:c.duong_pho_km,ngo_km:c.ngo_km,tong_duong_ngo_km:c.tong_duong_ngo_km,poi:c.poi,cong_ty:c.cong_ty,dia_diem_kinh_doanh:c.dia_diem_kinh_doanh}});
 if(typeof WARD_PIPE!=='undefined'&&Array.isArray(WARD_PIPE)){WARD_PIPE.length=0;canonical.forEach(function(c){WARD_PIPE.push([c.ten,c.loai,c.dien_tich_km2,c.dan_so_2025,c.truc_chinh_km+c.duong_pho_km,c.ngo_km,c.poi,c.cong_ty,c.dia_diem_kinh_doanh])})}
 window.WardStore={version:VERSION,wards:canonical,totals:canonicalTotals,meta:canonicalMeta,byName:function(n){return byNorm[norm(n)]||null},identity:function(n){var w=byNorm[norm(n)];return w?w.identity||null:null}};
 syncTotals();
 try{if(typeof renderAreas==='function')renderAreas();if(window.state&&state.selectedId&&typeof selectArea==='function')selectArea(state.selectedId,false);if(typeof renderCompare==='function')renderCompare();if(typeof renderWards==='function')renderWards();if(typeof renderSectorEvidence==='function')renderSectorEvidence()}catch(e){}
}
function syncTotals(){if(!canonicalTotals)return;var T=canonicalTotals,vals={population:fmt(T.population),poi:fmt(T.poi),companies:fmt(T.companies),businessLocations:fmt(T.businessLocations),wards:fmt(T.wards),roadsKm:fmt(T.roadsKm,1),alleysKm:fmt(T.alleysKm,1),areaKm2:fmt(T.areaKm2,2)};
 document.querySelectorAll('[data-total]').forEach(function(e){var k=e.dataset.total;if(vals[k]==null)return;var vi=(e.dataset.totalTemplate||'{value}').replace('{value}',vals[k]);e.dataset.viText=vi;e.textContent=tr(vi)});
}
function findWard(raw){
 var q=norm(raw);if(!q)return null;if(byNorm[q])return byNorm[q];
 var a=window.state&&state.areas?state.areas.filter(function(x){return x.id===raw||norm(x.name)===q})[0]:null;
 if(a)return byNorm[norm(a.name)]||null;
 return null;
}
function resolveWard(raw){
 var q=norm(raw);
 if(!q)return{ward:null,matches:[],reason:'empty'};
 var exact=findWard(raw);if(exact)return{ward:exact,matches:[exact],reason:'exact'};
 var matches=canonical.filter(function(w){return norm(w.loai+' '+w.ten).indexOf(q)>=0});
 if(matches.length===1)return{ward:matches[0],matches:matches,reason:'unique'};
 return{ward:null,matches:matches,reason:matches.length?'ambiguous':'none'};
}
function goStatus(msg){var st=$('finalWardStatus');if(st){st.hidden=false;st.textContent=tr(msg)}return msg}
function setSelectedWard(w,prefetchedFc){
 if(!w)return Promise.resolve(false);
 if(selected&&selected.ward&&selected.ward.ten===w.ten&&selected.fc)return ensureSoon(false,['selected']);
 if(radiusGeo&&(!selected||!selected.ward||selected.ward.ten!==w.ten)){radiusGeo=null;radiusSeq++;['rlRadiusResult','radiusResult','taskRadius','catchmentResult','geoCatch','geoRadiusResult'].forEach(function(id){var x=$(id);if(x)x.innerHTML=''});window.__lastRadiusDetail=null;document.querySelectorAll('.rlRadius,[data-geo-r]').forEach(function(b){b.setAttribute('aria-pressed','false');b.classList.remove('active')});var _m=map();if(_m&&srcOf(_m,'rl-radius')&&!gatedSetData(_m,srcOf(_m,'rl-radius'),{type:'FeatureCollection',features:[]}))deferEnsure(false,['radius']);else ensureSoon(false,['radius'])}selected={ward:w,bounds:w.bounds,center:w.center,fc:null};window.__pendingWard={name:w.ten,loai:w.loai,bounds:w.bounds};
 scheduleLabels();if(filters.overtureWard==='selected')refreshPoints('overture');
 if(prefetchedFc){selected.fc=prefetchedFc;window.__selectedWard=selected.fc;window.__pendingWard=null;return ensureSoon(false,['selected']).then(function(ok){return ok===true})}
 return fetchJson('data/processed/hanoi-126-boundaries.geojson').then(function(geo){
  var f=geo.features.filter(function(x){return norm(x.properties.ten)===norm(w.ten)})[0];
  if(f&&selected&&selected.ward.ten===w.ten){selected.fc={type:'FeatureCollection',features:[f]};window.__selectedWard=selected.fc;window.__pendingWard=null;return ensureSoon(false,['selected']).then(function(ok){return ok===true})}
  return false;
 }).catch(function(e){status('Chưa tải được biên '+w.loai+' '+w.ten+': '+e.message,true);return false});
}
function selectWard(raw){return loadCanonical().then(function(){var w=findWard(raw);return w?setSelectedWard(w):false}).catch(function(){return false})}
var LAYERS=[
 {key:'city',checkbox:'rlCity',source:'rl-city',layers:['rl-city-line']},
 {key:'choro',checkbox:'rlChoro',source:'rl-wards',layers:['rl-choro']},
 {key:'wards',checkbox:'rlWards',source:'rl-wards',layers:['rl-ward-line']},
 {key:'roadMain',checkbox:'rlRoadMain',source:'rl-road-main',layers:['rl-road-main-line'],minZoom:0},
 {key:'roadStreet',checkbox:'rlRoadStreet',source:'rl-road-street',layers:['rl-road-street-line'],minZoom:11},
 {key:'roadAlley',checkbox:'rlRoadAlley',source:'rl-road-alley',layers:['rl-road-alley-line'],minZoom:12},
 {key:'poi',checkbox:'rlPoi',source:'rl-poi',layers:['rl-poi-clusters','rl-poi-count','rl-poi-points']},
 {key:'company',checkbox:'rlCompany',source:'rl-company',layers:['rl-company-clusters','rl-company-count','rl-company-points']},
 {key:'ubnd',checkbox:'rlUbnd',source:'rl-ubnd',layers:['rl-ubnd-halo','rl-ubnd-points','rl-ubnd-label']},
 {key:'overture',checkbox:'rlOverture',source:'rl-overture',layers:['rl-overture-clusters','rl-overture-count','rl-overture-points']},
 {key:'selected',checkbox:null,source:'selectedWard',layers:['selectedWardFill','selectedWardLine']},
 {key:'radius',checkbox:null,source:'rl-radius',layers:['rl-radius-fill','rl-radius-line']},
  {key:'xboundaries',checkbox:null,source:'x-boundaries',layers:['x-boundaries-fill','x-boundaries-line']}
];
var layerState={city:true,choro:true,wards:true,labels:true,roadMain:true,roadStreet:true,roadAlley:true,poi:true,company:true,ubnd:true,overture:false,selected:true,radius:true,xboundaries:false};
function readPanel(){LAYERS.forEach(function(d){var e=d.checkbox&&$(d.checkbox);if(e)layerState[d.key]=!!e.checked});var lb=$('rlWardLabels');if(lb)layerState.labels=!!lb.checked;return layerState}
function map(){return window.WeMapApp&&WeMapApp.map}
function srcOf(m,id){try{return m&&m.getSource?m.getSource(id):null}catch(e){return null}}
function enqueue(fn){queue=queue.then(fn,fn);return queue}
/* Style gate: addSource/addLayer/setData run only while the loaded style is
   the current styleVersion. Work requested while a style is loading/changing
   (or after an await that spanned a style change) is deferred, merged and
   replayed on style.load/load instead of being applied to a stale style or
   dropped. Deferral never clears cameraIntent or popupState. */
var styleEnsurePending=null;
function styleGateOpen(m){return !!m&&m===map()&&styleLoadedVersion===styleVersion}
function gatedAddSource(m,id,spec){if(!styleGateOpen(m))return false;try{m.addSource(id,spec);return true}catch(e){return false}}
function gatedAddLayer(m,layer){if(!styleGateOpen(m))return false;try{m.addLayer(layer);return true}catch(e){return false}}
function gatedSetData(m,source,data){if(!styleGateOpen(m)||!source||!source.setData)return false;try{source.setData(data);return true}catch(e){return false}}
function deferEnsure(force,only){if(!styleEnsurePending)styleEnsurePending={force:!!force,only:only?only.slice():null};else{styleEnsurePending.force=styleEnsurePending.force||!!force;if(styleEnsurePending.only&&only)only.forEach(function(k){if(styleEnsurePending.only.indexOf(k)<0)styleEnsurePending.only.push(k)});else if(!only)styleEnsurePending.only=null}return false}
function takeDeferredEnsure(){var p=styleEnsurePending;styleEnsurePending=null;return p}
function flushDeferredEnsure(){if(!styleGateOpen(map())||!styleEnsurePending)return null;var p=takeDeferredEnsure();return ensureSoon(p.force,p.only)}
function pointsGeo(list,kind){
 return{type:'FeatureCollection',features:list.filter(function(r){return r.lon&&r.lat}).map(function(r){
  var p=kind==='overture'?{name:r.name,group:r.category_vi||r.basic_category,basic_category:r.basic_category||'',tax:r.taxonomy_primary,ward:r.ward,lon:+r.lon,lat:+r.lat,kind:kind,source:r.source||'Overture Places',confidence:r.confidence||'',address:r.address_freeform||''}:{name:r.name,group:kind==='poi'?r.group:r.kind,ward:r.ward,lon:+r.lon,lat:+r.lat,kind:kind};
  return{type:'Feature',properties:p,geometry:{type:'Point',coordinates:[+r.lon,+r.lat]}}})};
}
function companyMatch(v,kind){kind=kind||'';if(!v)return true;if(v==='craft')return kind==='Cơ sở sản xuất'||kind.indexOf('Sản xuất/thủ công:')===0;if(v==='industrial')return kind.indexOf('KCN/')===0||kind==='Tòa nhà industrial';if(v==='office')return kind.indexOf('Văn phòng/tổ chức:')===0;if(v==='company')return kind==='Văn phòng/tổ chức: company';if(v==='commercial')return kind==='Tòa nhà office'||kind==='Tòa nhà commercial';if(v==='technology')return /: (telecommunication|it|energy_supplier)$/.test(kind);if(v==='professional')return /: (lawyer|notary|architect|consulting|surveyor|geodesist)$/.test(kind);if(v==='realestate')return /: (estate_agent|property_management)$/.test(kind);return kind===v}
function filtered(kind){
 var list=rows[kind]||[];
 if(kind==='poi'&&filters.poi)list=list.filter(function(r){return r.group===filters.poi});
 if(kind==='company'){if(filters.company)list=list.filter(function(r){return r.kind===filters.company});else if(filters.companyIndustry)list=list.filter(function(r){return companyMatch(filters.companyIndustry,r.kind)})}
 if(kind==='overture'&&filters.overture===COMPANY_SUPPLEMENT_FILTER){list=rows.companySupplement.filter(function(r){return (+r.confidence||0)>=filters.overtureConf&&(!filters.overtureBizCat||r.category_vi===filters.overtureBizCat)&&(!filters.overtureWard||norm(r.ward)===norm(filters.overtureWard==='selected'?(selected&&selected.ward?selected.ward.ten:''):filters.overtureWard))});var bc=$('rlOvertureBizCount');if(bc)bc.textContent='Đang hiện '+fmt(list.length)+' địa điểm kinh doanh theo bộ lọc.'}else if(kind==='overture'&&filters.overture)list=list.filter(function(r){return r.basic_category===filters.overture});
 return list;
}
function fillSelect(id,list,key){
 var sel=$(id);if(!sel||sel.dataset.filled)return;sel.dataset.filled='1';var counts={};list.forEach(function(r){var k=r[key];if(k)counts[k]=(counts[k]||0)+1});
 var host=sel;
 if(id==='rlCompanyKind'){host=document.createElement('optgroup');host.label=tr('Loại chi tiết (cộng đúng tổng '+fmt(list.length)+')');host.dataset.viLabel='Loại chi tiết (cộng đúng tổng '+fmt(list.length)+')';sel.appendChild(host)}
 Object.keys(counts).sort().forEach(function(k){var o=document.createElement('option');o.value=k;o.dataset.viText=humanCat(k)+' ('+fmt(counts[k])+')';o.textContent=tr(o.dataset.viText);host.appendChild(o)});
 try{document.dispatchEvent(new CustomEvent('filter-options-ready',{detail:{id:id}}))}catch(e){}
}

var AGG_LABELS={office:'Văn phòng / trụ sở',industrial:'KCN / nhà máy / sản xuất',craft:'Cơ sở sản xuất / thủ công',company:'Công ty / tổ chức',commercial:'Tòa nhà văn phòng / thương mại',technology:'Công nghệ',professional:'Dịch vụ chuyên môn',realestate:'Bất động sản'};
function aggregateForKind(kind){var keys=Object.keys(AGG_LABELS);for(var i=0;i<keys.length;i++){if(companyMatch(keys[i],kind))return keys[i]}return ''}
function aggregateCount(v){return rows.company.filter(function(r){return companyMatch(v,r.kind)}).length}
function addAggregateOptions(){
 var sel=$('rlCompanyKind');if(!sel||sel.querySelector('option[value^="__agg_"]'))return;
 var grp=document.createElement('optgroup');grp.label=tr('Nhóm gộp (chồng lấn, không cộng thành tổng)');grp.dataset.viLabel='Nhóm gộp (chồng lấn, không cộng thành tổng)';
 Object.keys(AGG_LABELS).forEach(function(v){var o=document.createElement('option');o.value='__agg_'+v;o.dataset.viText='Nhóm gộp: '+AGG_LABELS[v]+' ('+fmt(aggregateCount(v))+')';o.textContent=tr(o.dataset.viText);grp.appendChild(o)});
 sel.insertBefore(grp,sel.options[1]||null);
 try{document.dispatchEvent(new CustomEvent('filter-options-ready',{detail:{id:'rlCompanyKind'}}))}catch(e){}
 if(filters.company)sel.value=filters.company;else if(filters.companyIndustry)sel.value='__agg_'+filters.companyIndustry;
}
function companyScopeMessage(count){
 if(filters.company){
  var parent=aggregateForKind(filters.company);
  var msg='Phạm vi chi tiết '+humanCat(filters.company)+': '+fmt(count)+' điểm đang hiển thị trên bản đồ.';
  if(parent==='craft')msg+=' '+fmt(count)+' điểm này nằm trong nhóm gộp Cơ sở sản xuất / thủ công ('+fmt(aggregateCount('craft'))+' điểm).';
  else if(parent)msg+=' Nằm trong nhóm gộp '+AGG_LABELS[parent]+' ('+fmt(aggregateCount(parent))+' điểm).';
  return msg;
 }
 if(filters.companyIndustry==='craft'){
  var base=rows.company.filter(function(r){return r.kind==='Cơ sở sản xuất'}).length;
  var detail=rows.company.filter(function(r){return (r.kind||'').indexOf('Sản xuất/thủ công:')===0}).length;
  return 'Phạm vi gộp Cơ sở sản xuất / thủ công: '+fmt(count)+' điểm đang hiển thị trên bản đồ ('+fmt(base)+' cơ sở sản xuất + '+fmt(detail)+' sản xuất/thủ công chi tiết). Nhóm gộp chồng lấn nhau nên không cộng các nhóm thành tổng '+fmt(rows.company.length)+'.';
 }
 if(filters.companyIndustry)return 'Phạm vi gộp '+AGG_LABELS[filters.companyIndustry]+': '+fmt(count)+' điểm đang hiển thị trên bản đồ. Nhóm gộp chồng lấn nhau nên không cộng các nhóm thành tổng '+fmt(rows.company.length)+'.';
 return 'Công ty/tổ chức: '+fmt(count)+' điểm đang hiển thị trên bản đồ.';
}
function syncCompanyFilterUI(){
 var agg=$('companyIndustry'),detail=$('rlCompanyKind');
 if(agg)agg.value=filters.company?aggregateForKind(filters.company):filters.companyIndustry;
 if(detail)detail.value=filters.company?filters.company:(filters.companyIndustry?'__agg_'+filters.companyIndustry:'');
}
function normalizeCompanyRows(list){list.forEach(function(r){if(r.kind==='Văn phòng/tổ chức: Tổ_chức_phi_chính_phủ')r.kind='Văn phòng/tổ chức: ngo'});return list}
async function loadCompanyRows(){if(!rows.company.length){rows.company=normalizeCompanyRows(parseCsv(await fetchText('data/processed/companies.csv')));fillSelect('rlCompanyKind',rows.company,'kind');addAggregateOptions()}return rows.company}
async function loadCompanySupplementRows(){if(!rows.companySupplement.length){try{var resp=await fetchTimeout(versioned('data/processed/business-premises-overture-hanoi.csv.gz'),30000);var text=await new Response(resp.body.pipeThrough(new DecompressionStream('gzip'))).text();rows.companySupplement=parseCsv(text);var sel=$('rlOvertureBizCat');if(sel&&sel.options.length<2){var cats={};rows.companySupplement.forEach(function(r){cats[r.category_vi]=(cats[r.category_vi]||0)+1});Object.keys(cats).sort().forEach(function(c){var o=document.createElement('option');o.value=c;o.textContent=c+' ('+fmt(cats[c])+')';sel.appendChild(o)});try{document.dispatchEvent(new CustomEvent('filter-options-ready',{detail:{id:'rlOvertureBizCat'}}))}catch(_e){}}}catch(e){throw new Error('Không tải được 140.487 địa điểm kinh doanh Overture: '+(e&&e.message))}}return rows.companySupplement}
async function loadBusinessRows(){if(!rows.business||!rows.business.length){rows.business=parseCsv(await fetchText('data/processed/business-locations.csv'));if(!rows.business.length)throw new Error('business-locations.csv rỗng')}return rows.business}
async function loadPoiRows(){if(!rows.poi.length){rows.poi=parseCsv(await fetchText('data/processed/poi-clean.csv'));fillSelect('rlPoiGroup',rows.poi,'group')}return rows.poi}
async function dataForUncached(key){
 if(key==='city')return fetchJson('data/processed/hanoi-city-boundary.geojson');
 if(key==='choro'||key==='wards'){
  var vals=await Promise.all([fetchJson('data/processed/hanoi-126-boundaries.geojson'),loadCanonical()]);
  var g=JSON.parse(JSON.stringify(vals[0]));
  g.features.forEach(function(f){var c=byNorm[norm(f.properties.ten)]||{};f.properties={ten:c.ten||f.properties.ten,loai:c.loai||f.properties.loai||'',dan_so:c.dan_so_2025||0,dien_tich:c.dien_tich_km2||0,mat_do:c.mat_do||0,poi:c.poi||0,cong_ty:c.cong_ty||0,duong_ngo:c.tong_duong_ngo_km||0}});
  return g;
 }
 if(key==='roadMain')return fetchGz('data/processed/roads-main-lite.geojson.gz?v='+VERSION);
 if(key==='roadStreet')return fetchGz('data/processed/roads-street-lite.geojson.gz?v='+VERSION);
 if(key==='roadAlley')return fetchGz('data/processed/roads-alley-lite.geojson.gz?v='+VERSION);
 if(key==='poi'){await loadPoiRows();return pointsGeo(filtered('poi'),'poi')}
 if(key==='company'){await loadCompanyRows();return pointsGeo(filtered('company'),'company')}
 if(key==='ubnd')return{type:'FeatureCollection',features:(window.UBND_PTS||[]).map(function(p){return{type:'Feature',properties:Object.assign({kind:'ubnd'},p),geometry:{type:'Point',coordinates:[p.lon,p.lat]}}})};
 if(key==='overture'){if(filters.overture===COMPANY_SUPPLEMENT_FILTER){await loadCompanySupplementRows();return pointsGeo(filtered('overture'),'overture')}if(!rows.overture.length){rows.overture=parseCsv(await fetchText('data/processed/overture-places-sample.csv'));fillSelect('rlOvertureCat',rows.overture,'basic_category')}return pointsGeo(filtered('overture'),'overture')}
 if(key==='selected')return selected&&selected.fc?selected.fc:{type:'FeatureCollection',features:[]};
 if(key==='radius')return radiusGeo||{type:'FeatureCollection',features:[]};
  if(key==='xboundaries')return xGeo||{type:'FeatureCollection',features:[]};
 return{type:'FeatureCollection',features:[]};
}
function filterSig(key){return key+'|'+(key==='poi'?filters.poi:key==='company'?filters.company+'/'+filters.companyIndustry:key==='overture'?[filters.overture,filters.overtureBizCat,filters.overtureConf,filters.overtureWard==='selected'?(selected&&selected.ward?selected.ward.ten:''):filters.overtureWard].join('/'):'')}
async function dataFor(key){
 var sig=filterSig(key);
 if(key!=='selected'&&key!=='radius'&&key!=='xboundaries'&&geoCache[sig])return geoCache[sig];
 var data=await dataForUncached(key);
 if(filterSig(key)!==sig)return dataFor(key);
 if(key!=='selected'&&key!=='radius'&&key!=='xboundaries'){geoCache[sig]=data;var ks=Object.keys(geoCache);while(ks.length>24)delete geoCache[ks.shift()]}
 return data;
}
function addLayers(m,d){
 if(!styleGateOpen(m))return false;
 var vis=layerState[d.key]?'visible':'none';
 var _ok=true;function add(layer){if(!styleGateOpen(m)){_ok=false;return false}if(!m.getLayer(layer.id)){layer.layout=Object.assign({},layer.layout||{},{visibility:vis});if(!gatedAddLayer(m,layer))_ok=false;return _ok}return true}
 if(d.key==='city')add({id:'rl-city-line',type:'line',source:d.source,paint:{'line-color':'#7c2d12','line-width':5,'line-opacity':1}});
 if(d.key==='choro')add({id:'rl-choro',type:'fill',source:d.source,paint:{'fill-color':['step',['get','mat_do'],'#e8f3ee',2000,'#bfe3d2',5000,'#7fc7a8',10000,'#35a07c',20000,'#0f766e',40000,'#7c2d12'],'fill-opacity':0.45}});
 if(d.key==='wards')add({id:'rl-ward-line',type:'line',source:d.source,paint:{'line-color':'#14532d','line-width':2.5,'line-opacity':1}});
 if(d.key.indexOf('road')===0){
  var cfg={roadMain:['#b91c1c',1.6,9],roadStreet:['#2563eb',0.7,11],roadAlley:['#9333ea',0.6,12]}[d.key];
  add({id:d.layers[0],type:'line',source:d.source,minzoom:cfg[2],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':cfg[0],'line-width':cfg[1],'line-opacity':0.8}});
 }
 if(['poi','company','overture'].indexOf(d.key)>=0){
  var color={poi:'#e07b24',company:'#155e75',overture:'#7c3aed'}[d.key];
  add({id:d.source+'-clusters',type:'circle',source:d.source,filter:['has','point_count'],paint:{'circle-color':color,'circle-opacity':d.key==='company'?0.88:0.66,'circle-radius':['step',['get','point_count'],9,100,13,1000,16],'circle-stroke-color':'#ffffff','circle-stroke-width':1}});
  add({id:d.source+'-count',type:'symbol',source:d.source,filter:['has','point_count'],layout:{'text-field':['get','point_count_abbreviated'],'text-size':11,'text-allow-overlap':false,'text-ignore-placement':false,'text-padding':5},paint:{'text-color':'#ffffff'}});
  add({id:d.source+'-points',type:'circle',source:d.source,filter:['!has','point_count'],paint:{'circle-color':color,'circle-radius':d.key==='company'?6:4,'circle-stroke-color':'#ffffff','circle-stroke-width':d.key==='company'?1.8:1}});
 }
 if(d.key==='ubnd'){add({id:'rl-ubnd-halo',type:'circle',source:d.source,paint:{'circle-color':'#fbbf24','circle-radius':['interpolate',['linear'],['zoom'],9,13,13,16,16,19],'circle-opacity':0.5,'circle-stroke-color':'#991b1b','circle-stroke-width':2}});add({id:'rl-ubnd-points',type:'circle',source:d.source,paint:{'circle-color':'#991b1b','circle-radius':['interpolate',['linear'],['zoom'],9,8,13,9.5,16,11],'circle-stroke-color':'#ffffff','circle-stroke-width':2.5}});add({id:'rl-ubnd-label',type:'symbol',source:d.source,minzoom:11.5,layout:{'text-field':'UBND','text-size':10,'text-offset':[0,1.7],'text-anchor':'top','text-allow-overlap':true,'text-ignore-placement':true},paint:{'text-color':'#991b1b','text-halo-color':'#ffffff','text-halo-width':1.6}})}
 if(d.key==='selected'){
  add({id:'selectedWardFill',type:'fill',source:d.source,paint:{'fill-color':'#f59e0b','fill-opacity':0.32}});
  add({id:'selectedWardLine',type:'line',source:d.source,paint:{'line-color':'#9a3412','line-width':6,'line-opacity':1}});
 }
 if(d.key==='radius'){
  add({id:'rl-radius-fill',type:'fill',source:d.source,paint:{'fill-color':'#e07b24','fill-opacity':0.12}});
  add({id:'rl-radius-line',type:'line',source:d.source,paint:{'line-color':'#e07b24','line-width':2,'line-dasharray':[2,1]}});
 }
 if(d.key==='xboundaries'){
  add({id:'x-boundaries-fill',type:'fill',source:d.source,paint:{'fill-color':'#116149','fill-opacity':0.18}});
  add({id:'x-boundaries-line',type:'line',source:d.source,paint:{'line-color':'#0b3d2e','line-width':1.5}});
 }
 return _ok&&styleGateOpen(m);
}
function applyVisibility(){
 var m=map();if(!m)return;readPanel();
 if(styleGateOpen(m))LAYERS.forEach(function(d){d.layers.forEach(function(id){if(m.getLayer(id))m.setLayoutProperty(id,'visibility',layerState[d.key]?'visible':'none')})});
 syncLegacy();
}
async function ensureLayers(force,only){
 var m=map();if(!m)return deferEnsure(force,only);readPanel();
 var version=styleVersion,failed=[];
 // Prefetch in parallel so style restore is not serialized behind POI/company/road parsing.
 // Prefetch is data only: no style mutation happens while the gate is closed.
 var prefetched={};
 LAYERS.filter(function(d){return (!only||only.indexOf(d.key)>=0)&&layerState[d.key]&&!(d.minZoom&&m.getZoom&&m.getZoom()<d.minZoom&&!force)}).forEach(function(d){prefetched[d.key]=dataFor(d.key).catch(function(e){return e})});
 if(version!==styleVersion||!styleGateOpen(m))return deferEnsure(force,only);
 var ordered=LAYERS.slice().sort(function(a,b){return (a.key==='selected'?-1:b.key==='selected'?1:0)});
 for(var i=0;i<ordered.length;i++){
  var d=ordered[i];
  if(only&&only.indexOf(d.key)<0)continue;
  if(d.key==='selected'&&!selected)continue;
  if(!layerState[d.key]&&!force&&!(only&&only.indexOf(d.key)>=0))continue;
  if(d.minZoom&&m.getZoom&&m.getZoom()<d.minZoom&&!force&&!(only&&only.indexOf(d.key)>=0))continue;
  try{
   // Recheck before every mutation: a style change may have started since
   // the previous layer, and layers added to the old style are wiped by it.
   if(m!==map()||version!==styleVersion||!styleGateOpen(m))return deferEnsure(force,only);
   if(srcOf(m,d.source)&&d.layers.every(function(id){return m.getLayer(id)})){
    if(d.key==='selected'&&selected&&selected.fc&&!gatedSetData(m,srcOf(m,d.source),selected.fc))return deferEnsure(force,only);
    if(d.key==='radius'&&!gatedSetData(m,srcOf(m,d.source),radiusGeo||{type:'FeatureCollection',features:[]}))return deferEnsure(force,only);
     if(d.key==='xboundaries'&&xGeo&&!gatedSetData(m,srcOf(m,d.source),xGeo))return deferEnsure(force,only);
    if(['poi','company','overture'].indexOf(d.key)>=0&&(force||(only&&only.indexOf(d.key)>=0))){
     var sigBefore=filterSig(d.key);var fresh=prefetched[d.key]!==undefined?await prefetched[d.key]:await dataFor(d.key);if(fresh instanceof Error)throw fresh;
     if(m!==map()||version!==styleVersion||!styleGateOpen(m)||filterSig(d.key)!==sigBefore)return deferEnsure(force,only);
     if(!gatedSetData(m,srcOf(m,d.source),fresh))return deferEnsure(force,only);
    }
    continue;
   }
   var data=prefetched[d.key]!==undefined?await prefetched[d.key]:await dataFor(d.key);if(data instanceof Error)throw data;
   // Recheck after await: if the style changed while data loaded, defer the
   // whole request for replay on the new style; never add the remainder to
   // a style whose earlier layers were already wiped.
   if(m!==map()||version!==styleVersion||!styleGateOpen(m))return deferEnsure(force,only);
   if(!srcOf(m,d.source)){if(!gatedAddSource(m,d.source,['poi','company','overture'].indexOf(d.key)>=0?{type:'geojson',data:data,cluster:true,clusterMaxZoom:13,clusterRadius:58}:{type:'geojson',data:data}))return deferEnsure(force,only)}
   else if(['poi','company','overture','selected','radius','xboundaries'].indexOf(d.key)>=0){if(!gatedSetData(m,srcOf(m,d.source),data))return deferEnsure(force,only)}
   if(m!==map()||version!==styleVersion||!styleGateOpen(m))return deferEnsure(force,only);
   if(!addLayers(m,d))return deferEnsure(force,only);
  }catch(e){failed.push(d.key);if(window.console)console.warn('[MapController] layer',d.key,e&&e.message)}
 }
 if(m!==map()||version!==styleVersion||!styleGateOpen(m))return deferEnsure(force,only);
 applyVisibility();ensureBasemapLabels();['rl-overture-clusters','rl-overture-count','rl-overture-points','rl-poi-clusters','rl-poi-count','rl-poi-points','rl-company-clusters','rl-company-count','rl-company-points','rl-ubnd-halo','rl-ubnd-points','rl-ubnd-label','rl-radius-line','selectedWardLine'].forEach(function(id){if(m.getLayer(id)&&m.moveLayer)try{m.moveLayer(id)}catch(e){}});scheduleLabels();
 if(m.triggerRepaint)try{m.triggerRepaint()}catch(e){}
 failed.forEach(function(k){failedLayers[k]=1});if(!failed.length)failedLayers={};if(failed.length)setMapState('slow','Chưa vẽ được lớp: '+failed.join(', ')+'. Các lớp còn lại vẫn hoạt động; bấm Thử tải lại bản đồ để thử lại.');
 if(!only&&!failed.length)styleEnsurePending=null;
 return failed.length===0;
}
var ensureChain=Promise.resolve();
function ensureSoon(force,only){
 /* core91: requests are serialized, never merged. Each caller gets the
    result for exactly its own layer set, so a selected/radius verify can
    never pass or fail because of an unrelated layer in the same batch. */
 var onlyCopy=only?only.slice():null;
 var run=ensureChain.then(function(){return ensureLayers(force,onlyCopy)}).catch(function(e){status('Lỗi vẽ lớp dữ liệu: '+(e&&e.message)+'. Bấm Thử tải lại bản đồ.',true);return false});
 ensureChain=run.then(function(){},function(){});
 return run;
}
function detectDarkBasemap(m){try{var st=m.getStyle()||{};var hay=[st.name||'',st.sprite||'',st.glyphs||''].join(' ');Object.keys(st.sources||{}).forEach(function(k){var src=st.sources[k]||{};hay+=' '+(src.url||'')+' '+((src.tiles||[]).join(' '))});if(/tomtom-night|night|dark/i.test(hay))return true;var bg=(st.layers||[]).filter(function(l){return l.type==='background'})[0];var c=bg&&bg.paint&&bg.paint['background-color'];if(typeof c==='string'){var mm=c.match(/#([0-9a-f]{6})/i);if(mm){var v=parseInt(mm[1],16);var lum=(0.2126*(v>>16&255)+0.7152*(v>>8&255)+0.0722*(v&255))/255;return lum<0.35}}}catch(e){}return false}
function ensureBasemapLabels(){
 var m=map();if(!m||!m.getStyle)return 0;if(!styleGateOpen(m))return 0;if(basemapLabelStyle===styleVersion)return 0;var n=0;darkBasemap=detectDarkBasemap(m);var host=$('tab-map');if(host)host.dataset.basemap=darkBasemap?'dark':'light';
 try{(m.getStyle().layers||[]).forEach(function(ly){
  if(ly.type!=='symbol'||/^rl-/.test(ly.id))return;
  try{m.setLayoutProperty(ly.id,'visibility','visible');m.setLayoutProperty(ly.id,'text-allow-overlap',false);m.setLayoutProperty(ly.id,'icon-allow-overlap',false);m.setLayoutProperty(ly.id,'text-ignore-placement',false);m.setLayoutProperty(ly.id,'icon-ignore-placement',false);try{m.setLayoutProperty(ly.id,'text-padding',4)}catch(_e){}try{m.setLayoutProperty(ly.id,'icon-padding',4)}catch(_e){}n++}catch(e){}
  try{var tf=ly.layout&&ly.layout['text-field'];if(typeof tf==='string'&&tf.indexOf('name:')>=0)m.setLayoutProperty(ly.id,'text-field',['coalesce',['get','name:latin'],['get','name'],['get','name:nonlatin']]);if(tf)m.setLayoutProperty(ly.id,'text-font',['Noto Sans Regular'])}catch(e){}
  try{m.setPaintProperty(ly.id,'text-color',darkBasemap?'#f8fafc':'#334155');m.setPaintProperty(ly.id,'text-halo-color',darkBasemap?'rgba(15,23,42,0.92)':'#ffffff');m.setPaintProperty(ly.id,'text-halo-width',1.2)}catch(e){}
 });basemapLabelStyle=styleVersion}catch(e){}
 return n;
}
var labelOverlay=null,labelFrame=0;
function ensureLabelOverlay(){
 var m=map();if(!m||!m.getContainer)return null;
 var host=m.getContainer();if(labelOverlay&&labelOverlay.parentNode===host)return labelOverlay;
 labelOverlay=document.createElement('div');labelOverlay.id='hmrMapLabels';labelOverlay.setAttribute('aria-hidden','true');
 labelOverlay.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:6';
 host.appendChild(labelOverlay);return labelOverlay;
}
function drawLabels(){
 var m=map(),host=ensureLabelOverlay();if(!m||!host||!canonical.length)return 0;
 if(!layerState.wards||!layerState.labels){host.innerHTML='';return 0}
 var z=m.getZoom?m.getZoom():10,w=host.clientWidth,h=host.clientHeight;
 if(!w||!h)return 0;
 var items=canonical.slice().sort(function(a,b){
  var sa=selected&&selected.ward&&a.ten===selected.ward.ten?1e12:a.dan_so_2025;
  var sb=selected&&selected.ward&&b.ten===selected.ward.ten?1e12:b.dan_so_2025;return sb-sa});
 var max=z<9?3:z<10.5?7:z<12?16:40,rects=[],html='',shown=0;try{var clIds=['rl-company-clusters','rl-poi-clusters','rl-overture-clusters','rl-ubnd-points'].filter(function(id){return m.getLayer(id)&&m.getLayoutProperty(id,'visibility')!=='none'});if(clIds.length)m.queryRenderedFeatures({layers:clIds}).forEach(function(f){var c=f.geometry&&f.geometry.coordinates;if(!c)return;var cp=m.project(c),n=+(f.properties&&f.properties.point_count)||0,r=f.layer&&f.layer.id==='rl-ubnd-points'?18:n>=1000?20:n>=100?16:12;rects.push({x:cp.x,y:cp.y,hw:r,hh:r,cluster:true})})}catch(e){}
 for(var i=0;i<items.length&&shown<max;i++){
  var a=items[i],pt;try{pt=m.project(a.center)}catch(e){continue}
  if(pt.x<24||pt.x>w-24||pt.y<18||pt.y>h-18)continue;
  var selEarly=selected&&selected.ward&&a.ten===selected.ward.ten;
  if(!selEarly&&((pt.x<360&&pt.y<64)||(pt.x>w-190&&pt.y<150)||(pt.x>w-64&&pt.y>h-190)||(pt.y>h-34)))continue;
  var sel0=selected&&selected.ward&&a.ten===selected.ward.ten;
  var halfW=Math.max(34,a.ten.length*(sel0?4.8:4.3)),halfH=sel0?12:10;
  var hit=rects.some(function(r){return Math.abs(pt.x-r.x)<halfW+r.hw+(r.cluster?14:28)&&Math.abs(pt.y-r.y)<halfH+r.hh+(r.cluster?10:14)});
  if(hit&&!sel0)continue;
  rects.push({x:pt.x,y:pt.y,hw:halfW,hh:halfH});shown++;
  var sel=selected&&selected.ward&&a.ten===selected.ward.ten;
  html+='<span style="position:absolute;left:'+pt.x+'px;top:'+pt.y+'px;transform:translate(-50%,-50%);white-space:nowrap;font:700 '+(sel?14:z>=12?12:11)+'px/1.15 system-ui,sans-serif;color:'+(sel?'#7c2d12':'#1e3a34')+';background:rgba(255,255,255,.78);padding:1px 6px;border-radius:999px;text-shadow:0 1px 0 #fff">'+esc(a.ten)+'</span>';
 }
 host.innerHTML=html;return shown;
}
function scheduleLabels(){if(labelFrame)return;labelFrame=requestAnimationFrame(function(){labelFrame=0;drawLabels()})}
function restoreStyleNow(){
 var first=!styleEverLoaded;styleEverLoaded=true;
 var m0=map();try{if(m0&&m0.isStyleLoaded&&m0.isStyleLoaded())styleLoadedVersion=styleVersion}catch(e){}
 if(!pendingCamera)pendingCamera=captureCamera();if(popupState)pendingPopup=popupState;
 setMapState('loading-style',first?'Đang tải kiểu nền WeMap và lớp dữ liệu…':'Đang đổi kiểu nền WeMap, tile chưa sẵn sàng…');armSlowTileTimer();ensureBasemapLabels();scheduleLabels();
 return enqueueCommand(async function(){
  var deferred=takeDeferredEnsure();await ensureSoon(deferred?deferred.force:false);applyVisibility();if(!assertCameraIntent())restoreCamera(pendingCamera);
  if(markTileReady()){}
  else if(mapState.phase!=='ready')setMapState('loading-tiles',first?'Đang tải nền tile WeMap…':'Đã khôi phục lớp dữ liệu và popup sau khi đổi kiểu nền; đang chờ tile ổn định.');
  if(popupState&&!popupEl)restorePopup();
 });
}
function setLayer(key,on){layerState[key]=!!on;var d0=LAYERS.filter(function(x){return x.key===key})[0];if(d0&&d0.checkbox&&$(d0.checkbox))$(d0.checkbox).checked=!!on;syncLegacy();return enqueueCommand(function(){return setLayerNow(key,on)})}
async function setLayerNow(key,on){
 layerState[key]=!!on;scheduleLabels();
 var d=LAYERS.filter(function(x){return x.key===key})[0];if(d&&d.checkbox&&$(d.checkbox))$(d.checkbox).checked=!!on;
 applyVisibility();syncLegacy();
 if(on)return ensureSoon(false,[key]).then(function(ok){applyVisibility();if(ok!==true){status('Chưa vẽ được lớp '+key+' nên chưa báo bật thành công. Bấm Thử tải lại bản đồ.',true);return false}status('Đã bật lớp '+({city:'Địa giới Hà Nội',wards:'126 xã/phường',choro:'Dân số theo xã/phường',poi:'POI',company:'Công ty có tọa độ',roadMain:'Đường trục chính',roadStreet:'Đường phố',roadAlley:'Ngõ/lối nhỏ',ubnd:'Trụ sở UBND (lớp bổ sung)',overture:'Overture Places (lớp bổ sung)'}[key]||key)+'. Panel và bản đồ đã đồng bộ.',true);return true});
 status('Đã tắt lớp '+({city:'Địa giới Hà Nội',wards:'126 xã/phường',choro:'Dân số theo xã/phường',poi:'POI',company:'Công ty có tọa độ',roadMain:'Đường trục chính',roadStreet:'Đường phố',roadAlley:'Ngõ/lối nhỏ',ubnd:'Trụ sở UBND (lớp bổ sung)',overture:'Overture Places (lớp bổ sung)'}[key]||key)+'. Panel và bản đồ đã đồng bộ.',true);return Promise.resolve(true);
}
function closePopup(preserve){if(popupEl)popupEl.remove();popupEl=null;if(!preserve){popupState=null;pendingPopup=null}document.querySelectorAll('.mapboxgl-popup,.maplibregl-popup,.wemapgl-popup,#coreWardPopup').forEach(function(x){x.remove()})}
function restorePopup(){if(!popupState||popupEl)return false;showPopup(popupState.point,popupState.title,popupState.body);return true}
function showPopup(point,title,body){
 popupState={point:{x:point.x,y:point.y},title:title,body:body};closePopup(true);var m=map();if(!m)return;var host=m.getContainer().parentElement;host.style.position=host.style.position||'relative';
 popupEl=document.createElement('div');popupEl.id='mapPopup';popupEl.setAttribute('role','dialog');
 popupEl.style.cssText='position:absolute;z-index:45;max-width:330px;background:#fff;color:#12312a;border:2px solid #0b6b4f;border-radius:12px;padding:12px;box-shadow:0 10px 30px rgba(0,0,0,.25);left:'+Math.min(point.x+12,Math.max(8,host.clientWidth-350))+'px;top:'+Math.max(8,point.y+12)+'px';
 popupEl.innerHTML='<button type="button" aria-label="'+esc(tr('Đóng'))+'" style="float:right">×</button><strong>'+esc(tr(title))+'</strong><div>'+tr(body)+'</div>';
 popupEl.querySelector('button').onclick=function(){closePopup()};host.appendChild(popupEl);var pw=popupEl.offsetWidth||330,ph=popupEl.offsetHeight||180,px=point.x+12,py=point.y+12;if(px+pw>host.clientWidth-8)px=point.x-pw-12;if(py+ph>host.clientHeight-8)py=point.y-ph-12;popupEl.style.left=Math.max(8,Math.min(px,host.clientWidth-pw-8))+'px';popupEl.style.top=Math.max(8,Math.min(py,host.clientHeight-ph-8))+'px';popupEl.style.maxHeight=Math.max(120,host.clientHeight-16)+'px';popupEl.style.overflowY='auto';
}
function onMapClick(e){
 center=[e.lngLat.lng,e.lngLat.lat];var m=map();if(!m)return;
 function query(ids,pad){var ok=ids.filter(function(id){return m.getLayer(id)&&m.getLayoutProperty(id,'visibility')!=='none'});if(!ok.length)return[];var box=[[e.point.x-pad,e.point.y-pad],[e.point.x+pad,e.point.y+pad]];var fs=m.queryRenderedFeatures(box,{layers:ok});function dist(f){var c=f.geometry&&f.geometry.coordinates;if(!c||typeof c[0]!=='number')return 1e9;var q=m.project(c);return Math.hypot(q.x-e.point.x,q.y-e.point.y)}fs.sort(function(a,b){var da=dist(a),db=dist(b);if(Math.abs(da-db)>3)return da-db;return ids.indexOf(a.layer.id)-ids.indexOf(b.layer.id)});return fs}
 var feats=query(['rl-ubnd-label','rl-ubnd-points','rl-ubnd-halo'],18);if(!feats.length)feats=query(['rl-company-points'],14);
 if(!feats.length)feats=query(['rl-company-clusters','rl-poi-clusters','rl-overture-clusters'],28);
 if(!feats.length)feats=query(['rl-poi-points','rl-overture-points'],14);
 if(!feats.length)feats=query(['rl-choro'],2);
 if(!feats.length){closePopup();return}
 var f=feats[0],p=f.properties||{};
 if(/-clusters$/.test(f.layer.id)){var isCo=f.layer.id.indexOf('company')>=0,isOv=f.layer.id.indexOf('overture')>=0,cl=isCo?'công ty/tổ chức':isOv?'địa điểm Overture':'POI',ttl=isCo?'Cụm công ty/tổ chức':isOv?'Cụm địa điểm Overture':'Cụm POI',cnt=+p.point_count||0;showPopup(e.point,ttl,(cnt===1?'Cụm này gồm 1 điểm ('+cl+').':'Cụm này gồm '+fmt(cnt)+' '+cl+'.')+' Phóng to bản đồ để xem từng điểm.<br><small>Nguồn: '+(isOv?'Overture Places 2026-12-16.0, lớp bổ sung ngoài 6 lớp chính; địa điểm kinh doanh quan sát được, không phải sổ đăng ký doanh nghiệp.':'OpenStreetMap/Geofabrik 24/12/2026.')+'</small>');return}
 if(f.layer.id==='rl-choro'){
  var c=byNorm[norm(p.ten)]||p;
  showPopup(e.point,(c.loai||p.loai||'')+' '+(c.ten||p.ten), 'Dân số 2026: '+fmt(c.dan_so_2025||c.dan_so)+'<br>Diện tích: '+fmt(c.dien_tich_km2||c.dien_tich,2)+' km²<br>Mật độ: '+fmt(c.mat_do)+' người/km²<br>POI: '+fmt(c.poi)+'<br>Công ty/tổ chức: '+fmt(c.cong_ty)+'<br>Đường/ngõ: '+fmt(c.tong_duong_ngo_km||c.duong_ngo,1)+' km (trục chính '+fmt(c.truc_chinh_km,1)+' + đường phố '+fmt(c.duong_pho_km,1)+' + ngõ '+fmt(c.ngo_km,1)+')'+(c.identity?'<br>Chỉ số bản sắc: '+fmt(c.identity.index,1)+'/100 (chuẩn hóa trên 80%; thiếu hành vi khảo sát)':'')+'<br><small>Nguồn: dân số mốc hồ sơ sắp xếp, kỳ sử dụng 2026; pipeline Geofabrik/OSM, cập nhật 24/12/2026.</small>');
  var a=window.state&&state.areas?state.areas.filter(function(x){return norm(x.name)===norm(c.ten||p.ten)})[0]:null;
  var w=byNorm[norm(c.ten||p.ten)];if(w)setSelectedWard(w);
  if(a&&typeof selectArea==='function')selectArea(a.id,false,{fromMap:true,source:'polygon'});
  return;
 }
 if(p.kind==='ubnd'||/^rl-ubnd-/.test(f.layer.id)){var uw=byNorm[norm(p.ward)];if(uw)setSelectedWard(uw);var ua=window.state&&state.areas?state.areas.filter(function(x){return norm(x.name)===norm(p.ward)})[0]:null;if(ua&&typeof selectArea==='function')selectArea(ua.id,false,{fromMap:true,source:'ubnd'});showPopup(e.point,'Trụ sở UBND '+p.ward,'Địa chỉ: '+esc(p.address)+'<br>Tọa độ: '+Number(p.lat).toFixed(6)+', '+Number(p.lon).toFixed(6)+' (khớp tên OSM townhall)<br><small>Lớp bổ sung ngoài 6 lớp chính: địa chỉ 126/126 xã/phường; tọa độ khớp tên 74/126. Nguồn địa chỉ: Thông báo 729/TB-UBND 25/06/2025.</small>');return}
 var label=f.layer.id.indexOf('company')>=0?'Loại/ngành':f.layer.id.indexOf('overture')>=0?'Ngành Overture':'Nhóm POI';
 showPopup(e.point,p.name||'Điểm dữ liệu',label+': '+esc(tr(humanCat(p.group||'')))+(p.basic_category?'<br>Loại gốc Overture: '+esc(p.basic_category):'')+'<br>Xã/phường: '+esc(p.ward||'chưa gán')+(p.address?'<br>Địa chỉ nguồn: '+esc(p.address):'')+'<br>Tọa độ: '+Number(p.lat).toFixed(6)+', '+Number(p.lon).toFixed(6)+(p.confidence?'<br>Độ tin cậy Overture: '+fmt(+p.confidence,2):'')+'<br><small>Nguồn: '+(f.layer.id.indexOf('overture')>=0?'Overture Places 2026-12-16.0, lớp bổ sung ngoài 6 lớp chính; địa điểm kinh doanh quan sát được, không phải sổ đăng ký doanh nghiệp và không cộng vào tổng công ty OSM.':'OpenStreetMap/Geofabrik 24/12/2026.')+'</small>');
}
function showRetry(show){
 var host=$('tab-map')||document.body,btn=$('mapRetryBtn');
 if(!show){if(btn)btn.remove();return null}
 if(!btn){btn=document.createElement('button');btn.type='button';btn.id='mapRetryBtn';btn.className='btn secondary';btn.textContent=tr('Thử tải lại bản đồ');btn.style.cssText='margin:8px 0;display:block';btn.onclick=function(){btn.disabled=true;btn.textContent=tr('Đang thử tải lại…');resetTileState('Đang thử tải lại bản đồ WeMap, tile chưa sẵn sàng…');if(window.WeMapApp&&WeMapApp.retry)WeMapApp.retry()};var anchor=$('rlStatus');if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(btn,anchor.nextSibling);else host.prepend(btn)}
 btn.hidden=false;var rb=$('mapReloadBtn');if(rb&&!rb.dataset.bound){rb.dataset.bound='1';rb.onclick=function(){rb.disabled=true;rb.textContent=tr('Đang thử tải lại…');resetTileState('Đang thử tải lại bản đồ WeMap, tile chưa sẵn sàng…');if(window.WeMapApp&&WeMapApp.retry)WeMapApp.retry();setTimeout(function(){rb.disabled=false;rb.textContent=tr('Tải lại bản đồ')},3000)}}return btn;
}
(function(){var rb=$('mapReloadBtn');if(rb&&!rb.dataset.bound){rb.dataset.bound='1';rb.onclick=function(){rb.disabled=true;rb.textContent=tr('Đang thử tải lại…');resetTileState('Đang thử tải lại bản đồ WeMap, tile chưa sẵn sàng…');if(window.WeMapApp&&WeMapApp.retry)WeMapApp.retry();setTimeout(function(){rb.disabled=false;rb.textContent=tr('Tải lại bản đồ')},3000)}}})();
function waitMapObject(gen,ms){
 return new Promise(function(resolve){
  var started=Date.now();
  (function poll(){
   if(gen!==generation)return resolve(null);
   var m=map();if(m)return resolve(m);
   if(Date.now()-started>=(ms||5000))return resolve(null);
   setTimeout(poll,100);
  })();
 });
}

/* core49: ONE ward camera. The canonical ward centre sits at the exact visual
   centre of the map frame, and zoom is derived from the ward bounds plus the
   real container size so the whole boundary fits around that centre.
   (fitBounds centred the bounding box, which is up to ~2.8 km away from the
   canonical centre for asymmetric wards such as Bat Trang, and the old
   fallback forced zoom 12.5 for every ward regardless of size.) */
function mercX(lng){return (lng+180)/360}
function mercY(lat){var v=Math.sin(Math.max(-85,Math.min(85,lat))*Math.PI/180);return 0.5-Math.log((1+v)/(1-v))/(4*Math.PI)}
function wardCamera(w,m){
 var host=m&&m.getContainer?m.getContainer():null;
 var W=(host&&host.clientWidth)||0,H=(host&&host.clientHeight)||0;
 if(W<200)W=880; if(H<200)H=560;
 var padX=Math.round(Math.min(72,Math.max(30,W*0.07)));
 var padY=Math.round(Math.min(72,Math.max(30,H*0.07)));
 var b=w.bounds,c=w.center;
 var dx=Math.max(Math.abs(mercX(c[0])-mercX(b[0])),Math.abs(mercX(b[2])-mercX(c[0])));
 var dy=Math.max(Math.abs(mercY(c[1])-mercY(b[1])),Math.abs(mercY(b[3])-mercY(c[1])));
 var zx=dx>0?Math.log2(Math.max(120,W-2*padX)/(1024*dx)):15;
 var zy=dy>0?Math.log2(Math.max(120,H-2*padY)/(1024*dy)):15;
 var zoom=Math.max(10,Math.min(15,Math.min(zx,zy)));
 return {center:[c[0],c[1]],zoom:zoom,padX:padX,padY:padY,width:W,height:H,ward:w.ten};
}
function cameraDriftPx(m,cam){
 try{
  var host=m.getContainer(),pt=m.project(cam.center);
  return Math.hypot(pt.x-host.clientWidth/2,pt.y-host.clientHeight/2);
 }catch(e){return Infinity}
}
async function goToWard(raw,opts){
 var _tabAtGoStart=window.__activeTab||null;
 /* core91 transactional Go: verify canonical + boundary + camera BEFORE
    committing anything. Polygon, radius, popup-close, profile and stored
    ward change only after every verification passes; any reject/failure
    keeps the previous state untouched and offers retry. */
 pendingCamera=null;pendingPopup=null;opts=opts||{};var gen=++generation;
 function failKeep(msg){goStatus(msg);status(msg,true);if(window.toast)toast(msg);showRetry(true);return false}
 var res=resolveWard(raw);
 if(res.reason==='empty'||res.reason==='none'||res.reason==='ambiguous'){
  try{await loadCanonicalTimeout(800)}catch(e){
   if(gen!==generation)return false;
   return failKeep('Chưa tải được dữ liệu chuẩn 126 xã/phường nên chưa đi tới được; hồ sơ, biên, bán kính và popup giữ nguyên. Bấm Thử tải lại bản đồ.');
  }
  if(gen!==generation)return false;res=resolveWard(raw);
 }
 if(!res.ward){
  var msg=res.reason==='empty'?'Nhập tên xã/phường rồi bấm Đi tới.':res.reason==='ambiguous'?('Có '+res.matches.length+' xã/phường khớp "'+String(raw).trim()+'": '+res.matches.slice(0,5).map(function(x){return x.loai+' '+x.ten}).join(', ')+(res.matches.length>5?', …':'')+'. Chọn đúng tên trong danh sách gợi ý rồi bấm Đi tới.'):'Không tìm thấy xã/phường khớp: '+String(raw).trim()+'. Kiểm tra lại tên trong 126 xã/phường.';
  goStatus(msg);status(msg,true);if(window.toast)toast(msg);return false;
 }
 var w=res.ward;
 /* Canonical must be loaded and contain this ward; a reject keeps old state. */
 try{await loadCanonicalTimeout(800)}catch(e){
  if(gen!==generation)return false;
  return failKeep('Chưa tải được dữ liệu chuẩn 126 xã/phường trong 800 ms nên chưa đi tới '+w.loai+' '+w.ten+'; hồ sơ, biên, bán kính và popup giữ nguyên. Bấm Thử tải lại bản đồ.');
 }
 if(gen!==generation)return false;
 var cw=byNorm[norm(w.ten)];
 if(!cw||!cw.center||!cw.bounds)return failKeep('Dữ liệu chuẩn chưa có tâm/biên của '+w.loai+' '+w.ten+' nên chưa đi tới được; trạng thái trước giữ nguyên. Bấm Thử tải lại bản đồ.');
 w=cw;
 /* Prefetch + verify the boundary polygon before touching the map state. */
 var fc=null;
 try{
  var geo=await fetchJson('data/processed/hanoi-126-boundaries.geojson');
  var feat=(geo.features||[]).filter(function(x){return norm(x.properties&&x.properties.ten)===norm(w.ten)})[0];
  if(feat)fc={type:'FeatureCollection',features:[feat]};
 }catch(e){fc=null}
 if(gen!==generation)return false;
 if(!fc)return failKeep('Chưa tải được biên '+w.loai+' '+w.ten+' nên chưa đi tới được; hồ sơ, biên cũ, bán kính và popup giữ nguyên. Bấm Thử tải lại bản đồ.');
 var sameWard=!!(selected&&selected.ward&&norm(selected.ward.ten)===norm(w.ten));
 goStatus('Đang đi tới '+w.loai+' '+w.ten+'…');status('Đang đi tới '+w.loai+' '+w.ten+'…',true);
 if(window.WeMapApp&&!WeMapApp.map&&WeMapApp.init)try{WeMapApp.init()}catch(e){}
 var m=map()||await waitMapObject(gen,5000);
 if(gen!==generation)return false;
 if(!m){var fail='Chưa khởi tạo được bản đồ để đi tới '+w.loai+' '+w.ten+' sau 5 giây. Hồ sơ, biên, bán kính và popup giữ nguyên. Bấm Thử tải lại bản đồ.';goStatus(fail);setMapState('error',fail);if(window.toast)toast(fail);showRetry(true);return false}
 attach(m);
 try{m.resize()}catch(e){}
 var cam=wardCamera(w,m);
 function tryJump(){cameraEpoch++;try{m.jumpTo({center:cam.center,zoom:cam.zoom,bearing:0,pitch:0});return true}catch(e){try{m.easeTo({center:cam.center,zoom:cam.zoom,bearing:0,pitch:0,duration:0});return true}catch(_e){return false}}}
 function cameraOk(){try{return cameraDriftPx(m,cam)<=24&&Math.abs(m.getZoom()-cam.zoom)<=0.35}catch(e){return false}}
 var moved=tryJump();
 if(moved){
  await new Promise(function(resolve){var settled=false;function done(){if(!settled){settled=true;resolve()}}if(m.once)try{m.once('moveend',done)}catch(e){}setTimeout(done,700)});
  if(gen!==generation)return false;
  if(!cameraOk()){moved=tryJump();await new Promise(function(r){setTimeout(r,350)});if(gen!==generation)return false}
 }
 if(!moved||!cameraOk()){
  return failKeep('Bản đồ chưa di chuyển được tới '+w.loai+' '+w.ten+' nên hồ sơ, biên, bán kính và popup giữ nguyên địa bàn trước. Bấm Đi tới lần nữa hoặc Thử tải lại bản đồ.');
 }
 /* Camera verified. Polygon + radius are drawn and verified BEFORE the
    profile/storage/input commit; any failure rolls back with await and
    verifies the restored layers before reporting. */
 var _prev={selected:selected,lastGo:lastGo,lastCamera:lastCamera,cameraIntent:cameraIntent,popupState:popupState,selectedId:window.state?state.selectedId:null,stored:null,input:$('finalWardInput')?$('finalWardInput').value:null,radiusGeo:radiusGeo,lastRadius:lastRadius,stateRadius:window.state?state.radius:null,radiusHtml:{},radiusDetail:window.__lastRadiusDetail||null};
 ['rlRadiusResult','radiusResult','taskRadius','catchmentResult','geoCatch','geoRadiusResult'].forEach(function(id){var x=$(id);_prev.radiusHtml[id]=x?x.innerHTML:null});
 try{_prev.stored=localStorage.getItem('hmr-selected-ward')}catch(e){}
 async function rollback(msg){
  selected=_prev.selected;lastGo=_prev.lastGo;lastCamera=_prev.lastCamera;cameraIntent=_prev.cameraIntent;radiusGeo=_prev.radiusGeo;lastRadius=_prev.lastRadius;radiusDedupe={key:null,promise:null,at:0,ok:false};
  if(window.state)_prev.stateRadius!=null&&(state.radius=_prev.stateRadius);
  window.__selectedWard=selected&&selected.fc?selected.fc:null;window.__pendingWard=null;window.__lastRadiusDetail=_prev.radiusDetail;
  Object.keys(_prev.radiusHtml).forEach(function(id){var x=$(id);if(x&&_prev.radiusHtml[id]!=null)x.innerHTML=_prev.radiusHtml[id]});
  if(window.state&&_prev.selectedId&&typeof selectArea==='function')try{selectArea(_prev.selectedId,false,{fromMap:true,source:'go-rollback'})}catch(e){}
  try{if(_prev.stored)localStorage.setItem('hmr-selected-ward',_prev.stored);else localStorage.removeItem('hmr-selected-ward')}catch(e){}
  var _fw=$('finalWardInput');if(_fw&&_prev.input!=null)_fw.value=_prev.input;
  var _camOk=true;
  if(_prev.selected&&_prev.selected.ward){var _pc=wardCamera(_prev.selected.ward,m);cameraEpoch++;try{m.jumpTo({center:_pc.center,zoom:_pc.zoom,bearing:0,pitch:0})}catch(e){_camOk=false}
   await new Promise(function(r){setTimeout(r,120)});_camOk=_camOk&&cameraDriftPx(m,_pc)<=24&&Math.abs(m.getZoom()-_pc.zoom)<=0.35}
  var _drawOk=await Promise.race([ensureSoon(false,['selected','radius']),new Promise(function(r){setTimeout(function(){r(false)},2500)})]);
  applyVisibility();
  if(_prev.popupState)showPopup(_prev.popupState.point,_prev.popupState.title,_prev.popupState.body);
  if(_drawOk!==true||!_camOk)msg+=' Lớp biên/bán kính địa bàn trước chưa vẽ lại xong; bấm Thử tải lại bản đồ.';
  return failKeep(msg);
 }
 var geoP=setSelectedWard(w,fc);
 var geoOk=await Promise.race([geoP,new Promise(function(r){setTimeout(function(){r(false)},2500)})]);
 if(gen!==generation)return false;
 if(geoOk!==true||!selected||!selected.fc||norm(selected.ward.ten)!==norm(w.ten)){
  return rollback('Chưa tô được biên '+w.loai+' '+w.ten+' nên đã khôi phục hồ sơ, biên, bán kính và popup địa bàn trước. Bấm Đi tới lần nữa hoặc Thử tải lại bản đồ.');
 }
 applyVisibility();
 var ubndCb=$('rlUbnd');if(ubndCb&&ubndCb.checked){layerState.ubnd=true;await Promise.race([ensureSoon(false,['ubnd']),new Promise(function(r){setTimeout(r,2500)})]);if(gen!==generation)return false;applyVisibility()}
 var radiusOk=await radius(lastRadius||(window.state&&state.radius)||1000,{toast:false});
 if(gen!==generation)return false;
 if(radiusOk!==true){
  return rollback('Chưa quét được bán kính quanh '+w.loai+' '+w.ten+' nên đã khôi phục trạng thái địa bàn trước. Bấm Đi tới lần nữa hoặc Thử tải lại bản đồ.');
 }
 /* Polygon + radius verified: now commit profile, storage, input, popup. */
 closePopup();
 lastGo=w.ten;lastCamera=cam;cameraIntent={ward:w.ten,center:cam.center.slice(),zoom:cam.zoom,gen:gen};
 if(window.state&&Array.isArray(state.areas)){var _a=state.areas.filter(function(x){return norm(x.name)===norm(w.ten)})[0];if(_a&&typeof selectArea==='function'){if(selectArea(_a.id,false,{fromMap:true,source:'go'})===false)return rollback('Chưa mở được hồ sơ '+w.loai+' '+w.ten+'; đã khôi phục trạng thái địa bàn trước. Bấm Đi tới lần nữa.')}else if(_a)state.selectedId=_a.id}
 try{localStorage.setItem('hmr-selected-ward',w.ten)}catch(e){}
 var fw=$('finalWardInput');if(fw)fw.value=w.loai+' '+w.ten;
 var sec=$('tab-overview');if(sec&&sec.hidden&&window.showTab&&(!_tabAtGoStart||window.__activeTab===_tabAtGoStart))window.showTab('overview');
 assertCameraIntent();window.__pendingWard=null;if(mapState.phase==='ready'||mapState.phase==='idle')showRetry(false);
 var ok=(sameWard?'Đã căn lại khung ':'Đã căn khung và tô biên ')+w.loai+' '+w.ten+'.';
 goStatus(ok);status(ok,true);if(sameWard&&window.toast)toast(ok);
 return true;
}
function syncLegacy(){
 var pairs={roadMain:'layerRoadMain',roadStreet:'layerRoadLocal',roadAlley:'layerRoadAlley',company:'layerCompanies'};
 Object.keys(pairs).forEach(function(k){var e=$(pairs[k]);if(e)e.checked=!!layerState[k]});
 if(window.state&&state.layers){state.layers.city=!!layerState.city;state.layers.wards=!!layerState.wards;state.layers.pop=!!layerState.choro;state.layers.roads=!!(layerState.roadMain&&layerState.roadStreet&&layerState.roadAlley);state.layers.poi=!!layerState.poi;state.layers.companies=!!layerState.company;state.layers.streets=!!layerState.roadStreet;state.layers.alleys=!!layerState.roadAlley;state.layers.office=!!layerState.ubnd}
 document.querySelectorAll('#layerChips button').forEach(function(b,i){var keys=['city','wards','choro','roadMain','poi','company'];if(keys[i])b.setAttribute('aria-pressed',layerState[keys[i]]?'true':'false')});
}
function bindPanel(){
 if(document.body.dataset.mapControllerBound)return;document.body.dataset.mapControllerBound='1';
 document.addEventListener('change',function(e){
  var id=e.target&&e.target.id;
  if(id==='rlWardLabels'){layerState.labels=!!e.target.checked;scheduleLabels();status(e.target.checked?'Đã bật nhãn tên xã/phường.':'Đã tắt nhãn tên xã/phường.',true);return}
  var d=LAYERS.filter(function(x){return x.checkbox===id})[0];
  if(d){setLayer(d.key,e.target.checked);return}
  var legacy={layerRoadMain:'roadMain',layerRoadLocal:'roadStreet',layerRoadAlley:'roadAlley',layerCompanies:'company'}[id];
  if(legacy){setLayer(legacy,e.target.checked);return}
  if(id==='layerBusiness'){if(e.target.checked)setLayer('poi',true);status(e.target.checked?'Đã bật lớp POI chứa '+fmt(canonicalTotals?canonicalTotals.businessLocations:0)+' địa điểm kinh doanh.':'Đã tắt lựa chọn địa điểm kinh doanh; lớp POI vẫn theo panel bản đồ.');return}
  if(id==='rlPoiGroup'){filters.poi=e.target.value;refreshPoints('poi')}
  if(id==='rlCompanyKind'){if(e.target.value.indexOf('__agg_')===0){filters.companyIndustry=e.target.value.slice(6);filters.company=''}else{filters.company=e.target.value;filters.companyIndustry=aggregateForKind(e.target.value)}syncCompanyFilterUI();setLayer('company',true).then(function(){refreshPoints('company')})}
  if(id==='companyIndustry'){filters.companyIndustry=e.target.value;filters.company='';syncCompanyFilterUI();setLayer('company',true).then(function(){refreshPoints('company')})}
  if(id==='rlOvertureBizCat'||id==='rlOvertureConf'||id==='rlOvertureWard'){filters.overtureBizCat=($('rlOvertureBizCat')||{}).value||'';filters.overtureConf=+(($('rlOvertureConf')||{}).value||0.6);filters.overtureWard=(($('rlOvertureWard')||{}).value==='selected')?'selected':'';var oc=$('rlOvertureCat');if(oc)oc.value=COMPANY_SUPPLEMENT_FILTER;filters.overture=COMPANY_SUPPLEMENT_FILTER;var cb2=$('rlOverture');if(cb2)cb2.checked=true;setLayer('overture',true).then(function(){refreshPoints('overture')});return}
  if(id==='rlOvertureCat'){filters.overture=e.target.value;var cb=$('rlOverture');if(cb)cb.checked=true;var box=$('overtureSummary');if(box)box.hidden=false;setLayer('overture',true).then(function(){refreshPoints('overture')})}
  if(id==='rlOverture'){var ob=$('overtureSummary');if(ob)ob.hidden=!e.target.checked}
 },true);
 document.addEventListener('click',function(e){
  var go=e.target.closest&&e.target.closest('#finalWardGo');
  if(go){e.preventDefault();e.stopImmediatePropagation();goToWard($('finalWardInput')?$('finalWardInput').value:'');return}
  var chip=e.target.closest&&e.target.closest('#layerChips button');
  if(chip){var idx=Array.from(chip.parentNode.children).indexOf(chip),keys=['city','wards','choro','roadMain','poi','company'];if(keys[idx]){e.preventDefault();e.stopImmediatePropagation();var on=!layerState[keys[idx]];if(keys[idx]==='roadMain'){on=!(layerState.roadMain&&layerState.roadStreet&&layerState.roadAlley);setLayer('roadMain',on);setLayer('roadStreet',on);setLayer('roadAlley',on)}else setLayer(keys[idx],on)}return}
  var styleItem=e.target.closest&&e.target.closest('.we-style-selector-item');
  if(styleItem){if(styleItem.classList.contains('active'))return;pendingCamera=captureCamera();if(popupState)pendingPopup=popupState;resetTileState();return}
  var radiusBtn=e.target.closest&&e.target.closest('.rlRadius,#radiusSeg button');
  if(radiusBtn){e.preventDefault();radius(+(radiusBtn.dataset.r||radiusBtn.dataset.radius),{toast:true});return}
 },true);
 document.addEventListener('area-selected',function(e){var n=e.detail&&(e.detail.name||e.detail.ward);if(!n)return;var w=findWard(n);if(w){var same=selected&&selected.ward&&norm(selected.ward.ten)===norm(w.ten);if(!same){clearRadiusState();setSelectedWard(w);}radius(lastRadius||(window.state&&state.radius)||1000,{toast:false})}});
  document.addEventListener('keydown',function(e){if(e.target&&e.target.id==='finalWardInput'&&e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();goToWard(e.target.value)}},true);
}
var refreshSeq={};function refreshPoints(kind){var seq=(refreshSeq[kind]=(refreshSeq[kind]||0)+1);return enqueueCommand(function(){return refreshPointsNow(kind,seq)})}
async function refreshPointsNow(kind,seq){
 var version=styleVersion;
 if(!rows[kind].length||(kind==='overture'&&filters.overture===COMPANY_SUPPLEMENT_FILTER&&!rows.companySupplement.length)){try{await dataFor(kind)}catch(e){var em='Không tải được lớp '+(kind==='overture'?'địa điểm kinh doanh Overture':kind)+': '+(e&&e.message?e.message:e)+'. Kiểm tra kết nối rồi thử lại.';status(em,true);if(window.toast)toast(em);var bc2=$('rlOvertureBizCount');if(kind==='overture'&&bc2)bc2.textContent=em;return}}
 if(seq&&refreshSeq[kind]!==seq)return;var list=filtered(kind),m=map();
 // Recheck after await: setData only on the still-current loaded style;
 // otherwise ensureSoon defers/replays with the latest filters.
 var drawn=false;if(m&&version===styleVersion&&styleGateOpen(m)&&srcOf(m,'rl-'+kind)){drawn=gatedSetData(m,srcOf(m,'rl-'+kind),pointsGeo(list,kind))===true;if(!drawn)drawn=(await ensureSoon(false,[kind]))===true}else drawn=(await ensureSoon(false,[kind]))===true;
 var label=kind==='poi'?'POI':kind==='company'?'Công ty/tổ chức':filters.overture===COMPANY_SUPPLEMENT_FILTER?'Địa điểm kinh doanh Overture':'Overture mẫu';
 var msg=!drawn?('Đã ghi bộ lọc '+label+': '+fmt(list.length)+' điểm sẽ hiện khi bản đồ sẵn sàng.'):kind==='company'?companyScopeMessage(list.length):label+': '+fmt(list.length)+' điểm đang hiển thị trên bản đồ.';
 if(kind==='company'){syncCompanyFilterUI();status(msg);var r=$('rlCompanyKindResult');if(r)r.textContent=tr(msg);['companyIndustryResult','taskLayerStatus'].forEach(function(id){var x=$(id);if(x){x.textContent='';x.hidden=true}})}else status(msg);
}
function hav(a,b,c,d){var R=6371000,x=(c-a)*Math.PI/180,y=(d-b)*Math.PI/180,h=Math.sin(x/2)**2+Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(y/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function clearRadiusState(){radiusGeo=null;radiusSeq++;['rlRadiusResult','radiusResult','taskRadius','catchmentResult','geoCatch','geoRadiusResult'].forEach(function(id){var x=$(id);if(x)x.innerHTML=''});window.__lastRadiusDetail=null;document.querySelectorAll('.rlRadius,[data-geo-r]').forEach(function(b){b.setAttribute('aria-pressed','false');b.classList.remove('active')});var m=map();var ok=true;if(m&&srcOf(m,'rl-radius'))ok=gatedSetData(m,srcOf(m,'rl-radius'),{type:'FeatureCollection',features:[]})===true;if(!ok)deferEnsure(false,['radius']);return ensureSoon(false,['radius']).then(function(r){return ok&&r===true})}
function captureRadiusWard(){
 /* core91: một store - ward đang chọn của MapController là nguồn duy nhất; state.selectedId chỉ suy ra từ ward đó. */
 var w=selected&&selected.ward?selected.ward:null;
 var a=window.state&&state.areas?(w?state.areas.filter(function(x){return norm(x.name)===norm(w.ten)})[0]:state.areas.filter(function(x){return x.id===state.selectedId})[0]):null;
 return{selectedId:a?a.id:(window.state?state.selectedId:null),areaName:a?a.name:(w?w.ten:null),wardName:w?w.ten:(a?a.name:null),center:selected&&selected.center?selected.center.slice():(a&&a.lng!=null?[a.lng,a.lat]:center.slice())};
}
var radiusSeq=0,radiusDedupe={key:null,promise:null,at:0,ok:false};
 function radius(r,opts){opts=opts||{};var snap=captureRadiusWard();var key=(snap.wardName||'')+'|'+r;
  if(radiusDedupe.key===key&&radiusDedupe.promise)return radiusDedupe.promise;
  if(!opts.toast&&radiusDedupe.key===key&&radiusDedupe.ok&&Date.now()-radiusDedupe.at<2000)return Promise.resolve(true);
  var seq=++radiusSeq;var pr=enqueueCommand(function(){return radiusNow(r,opts,snap,seq)});
  radiusDedupe={key:key,promise:pr,at:Date.now(),ok:false};
  pr.then(function(ok){if(radiusDedupe.key===key){radiusDedupe.promise=null;radiusDedupe.at=Date.now();radiusDedupe.ok=ok===true}});
  return pr}
function syncRadiusUI(r){document.querySelectorAll('.rlRadius').forEach(function(b){var on=+b.dataset.r===r;b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('active',on)});document.querySelectorAll('#radiusSeg button').forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.radius===r?'true':'false')});document.querySelectorAll('[data-geo-r]').forEach(function(b){b.setAttribute('aria-pressed',Math.round(parseFloat(b.dataset.geoR)*1000)===r?'true':'false')})}
/* core112: dân trong vòng bán kính = nội suy diện tích giao vòng với từng xã/phường
   (lưới điểm trong vòng, mật độ trung bình của đơn vị chứa điểm). Không bao giờ
   lấy dân toàn thành phố hay dân toàn phường cho một vòng 500 m/1 km/3 km/5 km. */
function _inRing(x,y,ring){var ins=false;for(var i=0,j=ring.length-1;i<ring.length;j=i++){var xi=ring[i][0],yi=ring[i][1],xj=ring[j][0],yj=ring[j][1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)ins=!ins}return ins}
function _inGeom(x,y,g){function poly(cs){if(!_inRing(x,y,cs[0]))return false;for(var k=1;k<cs.length;k++)if(_inRing(x,y,cs[k]))return false;return true}if(!g)return false;if(g.type==='Polygon')return poly(g.coordinates);if(g.type==='MultiPolygon')return g.coordinates.some(poly);return false}
async function radiusPopulation(c,r){
 if(!c||!canonical.length)return null;
 var geo=await fetchJson('data/processed/hanoi-126-boundaries.geojson');
 var byTen={};(geo.features||[]).forEach(function(f){byTen[norm(f.properties.ten)]=f});
 var dLat=r/110540,dLng=r/111320/Math.cos(c[1]*Math.PI/180);
 var cand=canonical.filter(function(w){return w.bounds&&!(w.bounds[2]<c[0]-dLng||w.bounds[0]>c[0]+dLng||w.bounds[3]<c[1]-dLat||w.bounds[1]>c[1]+dLat)&&byTen[norm(w.ten)]});
 if(!cand.length)return null;
 var N=90,tot=0,den=0;
 for(var i=0;i<N;i++)for(var j=0;j<N;j++){var dx=(i+.5)/N*2-1,dy=(j+.5)/N*2-1;if(dx*dx+dy*dy>1)continue;tot++;var x=c[0]+dx*dLng,y=c[1]+dy*dLat;
  for(var k=0;k<cand.length;k++){if(_inGeom(x,y,byTen[norm(cand[k].ten)].geometry)){den+=cand[k].mat_do||0;break}}}
 if(!tot)return null;
 return Math.round(den/tot*Math.PI*(r/1000)*(r/1000));
}
async function radiusNow(r,opts,snap,seq){opts=opts||{};snap=snap||captureRadiusWard();seq=seq||++radiusSeq;function stale(){if(seq!==radiusSeq)return true;if(snap.wardName&&selected&&selected.ward&&norm(selected.ward.ten)!==norm(snap.wardName))return true;return false}if(stale())return false;
 lastRadius=r;if(window.state)state.radius=r;syncRadiusUI(r);
 try{await loadCanonicalTimeout(800);await loadPoiRows();await loadCompanyRows();await loadBusinessRows()}catch(e){var _em='Chưa quét được bán kính vì chưa tải được dữ liệu đếm (POI/công ty/địa điểm kinh doanh): '+(e&&e.message?e.message:e)+'. Chưa báo số đếm nào; kiểm tra kết nối rồi bấm lại mức bán kính.';status(_em,true);if(window.toast)toast(_em);return false}
 // Anchor is the ward captured when the radius button was pressed (snap),
 // not whatever happens to be selected after the queue/awaits above.
 var areas=window.state&&state.areas?state.areas:[];
 var a=areas.filter(function(x){return x.id===snap.selectedId})[0]||(snap.areaName?areas.filter(function(x){return norm(x.name)===norm(snap.areaName)})[0]:null);
 if(stale())return false;var w=snap.wardName?byNorm[norm(snap.wardName)]||null:null;
 if(w&&(!selected||!selected.ward||selected.ward.ten===w.ten))setSelectedWard(w);
 var c=w&&w.center?w.center:(a&&a.lng!=null?[a.lng,a.lat]:snap.center);
 var anchorName=w?(w.loai+' '+w.ten):(a?a.name:'tâm đang chọn');
 var np=rows.poi.filter(function(x){return hav(c[1],c[0],+x.lat,+x.lon)<=r}).length;
 var nc=rows.company.filter(function(x){return hav(c[1],c[0],+x.lat,+x.lon)<=r}).length;
 var nb=(rows.business||[]).filter(function(x){return hav(c[1],c[0],+x.lat,+x.lon)<=r}).length;
 var popEst=null;try{popEst=await radiusPopulation(c,r)}catch(e){popEst=null}if(stale())return false;
 var m=map();
 if(m){
  var pts=[];for(var i=0;i<=64;i++){var t=i/64*2*Math.PI;pts.push([c[0]+(r/111320)*Math.cos(t)/Math.cos(c[1]*Math.PI/180),c[1]+(r/110540)*Math.sin(t)])}
  if(stale())return false;radiusGeo={type:'Feature',geometry:{type:'Polygon',coordinates:[pts]},properties:{ward:anchorName,radius:r}};
  var _drawOk=await ensureSoon(false,['radius']);if(stale())return false;if(_drawOk!==true){var _de='Chưa vẽ được vòng bán kính quanh '+anchorName+' nên chưa báo kết quả đếm. Bấm lại mức bán kính hoặc Thử tải lại bản đồ.';status(_de,true);if(window.toast)toast(_de);return false}
 }
 var label=r>=1000?fmt(r/1000,0)+' km':fmt(r)+' m';
 var e=$('rlRadiusResult');if(e)e.innerHTML=tr('Bán kính <strong>'+label+'</strong> quanh tâm '+esc(anchorName)+': <strong>'+fmt(np)+' POI</strong>, <strong>'+fmt(nc)+' công ty/tổ chức</strong>, <strong>'+fmt(nb)+' địa điểm kinh doanh</strong> đếm thật theo tọa độ.'+(popEst!=null?' Dân ước tính trong vòng: <strong>'+fmt(popEst)+' người</strong> (nội suy diện tích giao vòng với từng xã/phường theo mật độ trung bình từng đơn vị; không phải dân toàn thành phố).':''));
 var prof=$('radiusResult');if(prof)prof.innerHTML='<div class="kv"><div><div class="k">'+tr('POI đếm thật trong '+label)+'</div><div class="v">'+fmt(np)+'</div></div><div><div class="k">'+tr('Công ty/tổ chức đếm thật')+'</div><div class="v">'+fmt(nc)+'</div></div><div><div class="k">'+tr('Địa điểm kinh doanh đếm thật')+'</div><div class="v">'+fmt(nb)+'</div></div>'+(popEst!=null?'<div><div class="k">'+tr('Dân ước tính trong '+label)+'</div><div class="v">'+fmt(popEst)+'</div></div>':'')+'</div><p class="note">'+tr('Cùng một bán kính, cùng tâm '+anchorName+' và cùng cách đếm với panel bản đồ. Dân trong vòng là ước tính nội suy diện tích giao vòng với từng xã/phường theo mật độ trung bình từng đơn vị, không phải dân toàn thành phố hay dân toàn phường.')+'</p>';
 var task=$('taskRadius');if(task)task.innerHTML=prof?prof.innerHTML:'';window.__lastRadiusDetail={radius:r,ward:anchorName,poi:np,companies:nc,business:nb,population:popEst};document.dispatchEvent(new CustomEvent('radius-changed',{detail:{radius:r,ward:anchorName,poi:np,companies:nc,business:nb,population:popEst}}));assertCameraIntent();if(opts.toast&&window.toast)toast('Bán kính '+label+' quanh '+anchorName+': '+fmt(np)+' POI, '+fmt(nc)+' công ty/tổ chức.');return true;
}
function attach(m){
 if(!m||attached===m)return;attached=m;resetTileState('Đang tải kiểu nền WeMap…');try{if(m.isStyleLoaded&&m.isStyleLoaded())styleLoadedVersion=styleVersion}catch(e){}if(m.setStyle&&!m.__hmrSetStyleWrapped){var _setStyle=m.setStyle.bind(m);m.__hmrSetStyleWrapped=true;m.setStyle=function(){pendingCamera=captureCamera();if(popupState)pendingPopup=popupState;resetTileState();return _setStyle.apply(null,arguments)}}
 m.on('style.load',function(){styleLoadedVersion=styleVersion;restoreStyleNow()});m.on('load',function(){if(styleLoadedVersion!==styleVersion)styleLoadedVersion=styleVersion;flushDeferredEnsure();markTileReady()});m.on('sourcedata',function(e){if(e&&e.isSourceLoaded&&!/^rl-/.test(e.sourceId||''))markTileReady()});m.on('data',function(){if(mapState.phase!=='ready')markTileReady()});
 m.on('click',onMapClick);try{var host=m.getContainer();if(window.ResizeObserver&&host&&!host.__hmrRO){host.__hmrRO=new ResizeObserver(function(){try{m.resize()}catch(e){}});host.__hmrRO.observe(host);if(host.parentElement)host.__hmrRO.observe(host.parentElement)}}catch(e){}try{m.resize()}catch(e){}
 m.on('movestart',function(e){if(e&&e.originalEvent)cameraIntent=null});m.on('zoomend',function(){ensureSoon(false);scheduleLabels()});m.on('move',scheduleLabels);m.on('resize',scheduleLabels);
 m.on('idle',function(){if(styleLoadedVersion!==styleVersion)return;flushDeferredEnsure();idleVersion=styleVersion;styleReady=true;tileReady=true;tileReadyVersion=styleVersion;if(Object.keys(failedLayers).length){setMapState('slow','Chưa vẽ được lớp: '+Object.keys(failedLayers).join(', ')+'. Bấm Thử tải lại bản đồ để thử lại.');return}clearTimeout(slowTimer);if(!assertCameraIntent())restoreCamera(pendingCamera);pendingCamera=null;if(popupState&&!popupEl)restorePopup();pendingPopup=null;setMapState('ready','Bản đồ WeMap đã sẵn sàng. Bật/tắt từng lớp ở panel; bấm xã/phường, POI hoặc công ty để xem số liệu và nguồn.')});
 m.on('error',function(e){var msg=String((e&&e.error&&e.error.message)||(e&&e.message)||'');if(mapState.phase!=='ready'&&!tilesLoaded()&&/tile|source|network|fetch|429|502|503|504/i.test(msg)){setMapState('slow','Nền WeMap đang lỗi/tải chậm ('+msg+'). Lớp dữ liệu và Đi tới xã/phường vẫn dùng được; bấm Thử tải lại bản đồ nếu nền còn trắng.')}});
 loadCanonical().then(function(){return ensureSoon(false)}).then(function(){if(markTileReady()){}else if(false)setMapState('ready','Bản đồ WeMap đã sẵn sàng. Bật/tắt từng lớp ở panel; bấm xã/phường, POI hoặc công ty để xem số liệu và nguồn.');else if(mapState.phase!=='ready')setMapState('loading-tiles','Đã vẽ lớp dữ liệu Hà Nội trên WeMap; đang chờ nền tile ổn định.')}).catch(function(e){setMapState('error','Chưa vẽ đủ lớp dữ liệu: '+e.message+'. Bấm Thử tải lại bản đồ.')});
}
function init(){
 bindPanel();loadCanonical().catch(function(e){setMapState('error','Chưa tải được dữ liệu chuẩn 126 xã/phường: '+e.message)});
 var m=map();if(m)attach(m);
 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-tab="map"],[data-goto="map"]'))setTimeout(function(){var mm=map();if(mm){attach(mm);mm.resize();ensureSoon(false)}},180)},true);
}
window.MapController={version:VERSION,attach:attach,ensureLayers:function(){return ensureSoon(false)},restoreStyleNow:restoreStyleNow,retryLastGo:function(){return lastGo?goToWard(lastGo):Promise.resolve(false)},showRetry:showRetry,diagnostics:function(){return{version:VERSION,styleVersion:styleVersion,styleReady:styleReady,tileReady:tileReady,idleVersion:idleVersion,darkBasemap:darkBasemap,styleLoadedVersion:styleLoadedVersion,styleGateOpen:styleGateOpen(map()),deferredEnsure:styleEnsurePending?{force:styleEnsurePending.force,only:styleEnsurePending.only?styleEnsurePending.only.slice():null}:null,mapState:Object.assign({},mapState),totals:canonicalTotals,basemapLabelLayers:ensureBasemapLabels(),domWardLabels:drawLabels(),generation:generation,lastGo:lastGo,lastCamera:lastCamera,cameraIntent:cameraIntent,selected:selected&&selected.ward&&selected.ward.ten,popup:popupState?popupState.title:null,pendingCamera:!!pendingCamera}},drawBoundaries:function(g){xGeo=g;layerState.xboundaries=true;return ensureSoon(false,['xboundaries'])},goToWard:goToWard,selectWard:selectWard,resolveWard:resolveWard,wardCamera:function(name){var w=findWard(name);return w?wardCamera(w,map()):null},setLayer:setLayer,setMapState:setMapState,refreshLanguage:refreshLanguage,markTileReady:markTileReady,resetTileState:resetTileState,syncRadiusUI:syncRadiusUI,mapState:function(){return Object.assign({},mapState)},syncTotals:syncTotals,applyVisibility:applyVisibility,closePopup:closePopup,radius:radius,loadCanonical:loadCanonical,layerState:layerState,registry:LAYERS};
window.__goWard=goToWard;
window.__rl={RL:{get poi(){return rows.poi},get company(){return rows.company},loaded:{}},init:function(){return ensureSoon(false)},applyAllVis:applyVisibility};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
